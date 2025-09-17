
"use client";

import { useEffect, useRef, useState, useCallback } from 'react';
import Hls from 'hls.js';
import ReactPlayer from 'react-player';
import { Channel } from '../../types/iptv';

interface RecommendedPlayerProps {
  channel: Channel | null;
  isOpen?: boolean;
  onClose: () => void;
  autoPlay?: boolean;
}

interface QualityLevel {
  height: number;
  bitrate: number;
  name: string;
  index: number;
}

interface PlayerStats {
  currentBitrate: number;
  droppedFrames: number;
  loadTime: number;
  bufferHealth: number;
}

export default function RecommendedPlayer({
  channel,
  isOpen = true,
  onClose,
  autoPlay = false,
}: RecommendedPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [qualityLevels, setQualityLevels] = useState<QualityLevel[]>([]);
  const [currentQuality, setCurrentQuality] = useState<number>(-1);
  const [retryCount, setRetryCount] = useState(0);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'buffering' | 'failed'>('connecting');
  const [useReactPlayer, setUseReactPlayer] = useState(false);
  const [playerType, setPlayerType] = useState<'hls.js' | 'video.js' | 'reactplayer' | 'html5-native'>('hls.js');
  const [playerStats, setPlayerStats] = useState<PlayerStats>({
    currentBitrate: 0,
    droppedFrames: 0,
    loadTime: 0,
    bufferHealth: 0
  });
  const [showDebugInfo, setShowDebugInfo] = useState(false);
  const controlsTimeoutRef = useRef<NodeJS.Timeout>();

  // URLs de demonstração com alta qualidade HLS
  const getDemoStreams = useCallback(() => {
    return [
      'https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8',
      'https://bitdash-a.akamaihd.net/content/sintel/hls/playlist.m3u8',
      'https://multiplatform-f.akamaihd.net/i/multi/april11/sintel/sintel-hd_,512x288_450_b,640x360_700_b,768x432_1000_b,1024x576_1400_m,.mp4.csmil/master.m3u8',
      'https://devstreaming-cdn.apple.com/videos/streaming/examples/img_bipbop_adv_example_fmp4/master.m3u8',
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
    ];
  }, []);

  const resetControlsTimeout = useCallback(() => {
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    setShowControls(true);
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying && !error) {
        setShowControls(false);
      }
    }, 4000);
  }, [isPlaying, error]);

  // Estratégias inteligentes para otimizar URLs
  const optimizeStreamUrl = useCallback((originalUrl: string): string[] => {
    const strategies = [];

    // URL inválida -> usar demonstração
    if (!originalUrl || 
        originalUrl.includes('example.com') || 
        originalUrl.includes('stream.m3u8') ||
        originalUrl.includes('test.m3u8') ||
        originalUrl === '' ||
        originalUrl === '#' ||
        originalUrl.includes('localhost')) {
      console.log('🎯 URL inválida detectada - usando streams de demonstração HLS');
      return getDemoStreams();
    }

    // Estratégias para URLs válidas
    strategies.push(originalUrl); // URL original

    // Conversão HTTP para HTTPS
    if (originalUrl.startsWith('http://')) {
      strategies.push(originalUrl.replace('http://', 'https://'));
    }

    // Proxy via Supabase Edge Function
    const supabaseUrl = import.meta.env.VITE_PUBLIC_SUPABASE_URL;
    if (supabaseUrl) {
      strategies.push(`${supabaseUrl}/functions/v1/proxy-stream?url=${encodeURIComponent(originalUrl)}`);
    }

    // Parâmetros de cache-busting
    const separator = originalUrl.includes('?') ? '&' : '?';
    strategies.push(`${originalUrl}${separator}t=${Date.now()}`);

    // Streams de backup de alta qualidade
    strategies.push(...getDemoStreams().slice(0, 2));

    return strategies;
  }, [getDemoStreams]);

  const detectBestPlayer = (url: string) => {
    // ReactPlayer para plataformas externas
    if (ReactPlayer.canPlay(url)) {
      return { player: 'reactplayer', priority: 1 };
    }

    // HLS.js para streams .m3u8
    if (url.includes('.m3u8') || url.includes('playlist')) {
      if (Hls.isSupported()) {
        return { player: 'hls.js', priority: 2 };
      } else {
        // Safari nativo
        return { player: 'html5-native', priority: 3 };
      }
    }

    // HTML5 para arquivos de vídeo
    if (url.includes('.mp4') || url.includes('.webm') || url.includes('.ogg')) {
      return { player: 'html5-native', priority: 4 };
    }

    return { player: 'reactplayer', priority: 5 };
  };

  const initializeHLSPlayer = useCallback(async (streamUrl: string) => {
    const video = videoRef.current;
    if (!video) return;

    console.log('🎬 Inicializando HLS.js Player Recomendado');
    console.log(`📺 Stream: ${streamUrl.substring(0, 60)}...`);

    // Limpar instância anterior
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    // Safari - suporte nativo HLS
    if (video.canPlayType('application/vnd.apple.mpegurl') && !Hls.isSupported()) {
      console.log('🍎 Usando suporte nativo Safari para HLS');
      video.src = streamUrl;
      setPlayerType('html5-native');
      setConnectionStatus('connected');
      setIsLoading(false);
      
      if (autoPlay) {
        setTimeout(() => video.play().catch(handlePlayError), 500);
      }
      return;
    }

    // HLS.js - configuração otimizada
    if (Hls.isSupported()) {
      const startTime = performance.now();
      
      const hls = new Hls({
        debug: false,
        enableWorker: true,
        lowLatencyMode: true,
        backBufferLength: 30,
        maxBufferLength: 15,
        maxMaxBufferLength: 30,
        maxBufferSize: 60 * 1000 * 1000, // 60MB
        maxBufferHole: 0.5,
        highBufferWatchdogPeriod: 2,
        nudgeOffset: 0.1,
        nudgeMaxRetry: 3,
        maxSeekHole: 2,
        seekHoleNudgeDuration: 0.01,
        stallSkip: 0.05,
        manifestLoadingTimeOut: 10000,
        manifestLoadingMaxRetry: 2,
        manifestLoadingRetryDelay: 1000,
        levelLoadingTimeOut: 8000,
        levelLoadingMaxRetry: 2,
        levelLoadingRetryDelay: 1000,
        fragLoadingTimeOut: 12000,
        fragLoadingMaxRetry: 3,
        fragLoadingRetryDelay: 1000,
        startLevel: -1, // Qualidade automática
        capLevelToPlayerSize: true,
        capLevelOnFPSDrop: true,
        xhrSetup: (xhr: XMLHttpRequest) => {
          xhr.withCredentials = false;
          xhr.setRequestHeader('User-Agent', 'Mozilla/5.0 (compatible; RecommendedPlayer/2.0)');
          xhr.setRequestHeader('Accept', '*/*');
          xhr.setRequestHeader('Accept-Encoding', 'gzip, deflate');
          xhr.timeout = 10000;
        }
      });

      hlsRef.current = hls;
      setPlayerType('hls.js');

      // Event listeners otimizados
      hls.on(Hls.Events.MEDIA_ATTACHED, () => {
        console.log('✅ Mídia anexada ao HLS.js');
        hls.loadSource(streamUrl);
      });

      hls.on(Hls.Events.MANIFEST_PARSED, (_, data) => {
        const loadTime = performance.now() - startTime;
        console.log(`✅ Manifest HLS carregado em ${loadTime.toFixed(0)}ms`);
        console.log(`📊 ${data.levels.length} níveis de qualidade disponíveis`);
        
        setConnectionStatus('connected');
        setIsLoading(false);
        setError(null);

        // Configurar qualidades
        const levels: QualityLevel[] = data.levels.map((level, index) => ({
          height: level.height || 0,
          bitrate: Math.round(level.bitrate / 1000),
          name: level.height ? `${level.height}p` : `${Math.round(level.bitrate / 1000)}k`,
          index,
        }));
        
        levels.unshift({ height: 0, bitrate: 0, name: 'Auto (Recomendado)', index: -1 });
        setQualityLevels(levels);
        setCurrentQuality(-1);

        // Atualizar stats
        setPlayerStats(prev => ({
          ...prev,
          loadTime,
          currentBitrate: data.levels[0]?.bitrate || 0
        }));

        // Auto-play
        if (autoPlay) {
          setTimeout(() => {
            video.play().catch(handlePlayError);
          }, 300);
        }
      });

      hls.on(Hls.Events.LEVEL_SWITCHED, (_, data) => {
        setCurrentQuality(data.level);
        const currentLevel = hls.levels[data.level];
        if (currentLevel) {
          setPlayerStats(prev => ({
            ...prev,
            currentBitrate: Math.round(currentLevel.bitrate / 1000)
          }));
          console.log(`📊 Qualidade alterada: ${currentLevel.height}p - ${Math.round(currentLevel.bitrate / 1000)}k`);
        }
      });

      hls.on(Hls.Events.FRAG_LOADED, (_, data) => {
        setConnectionStatus('connected');
        setError(null);
        
        // Atualizar saúde do buffer
        const bufferEnd = video.buffered.length > 0 ? video.buffered.end(0) : 0;
        const bufferHealth = Math.max(0, bufferEnd - video.currentTime);
        setPlayerStats(prev => ({
          ...prev,
          bufferHealth: Math.round(bufferHealth * 100) / 100
        }));
      });

      hls.on(Hls.Events.FRAG_PARSING_DATA, () => {
        setConnectionStatus('connected');
      });

      hls.on(Hls.Events.BUFFER_APPENDED, () => {
        setConnectionStatus('connected');
      });

      hls.on(Hls.Events.FRAG_BUFFERED, () => {
        if (connectionStatus === 'buffering') {
          setConnectionStatus('connected');
        }
      });

      // Tratamento de erros robusto
      hls.on(Hls.Events.ERROR, async (_, data) => {
        console.error(`❌ Erro HLS.js: ${data.type} - ${data.details}`, data);
        
        if (data.fatal) {
          setConnectionStatus('failed');
          
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              console.log('🔄 Erro de rede - tentando recuperar...');
              if (retryCount < 3) {
                setRetryCount(prev => prev + 1);
                setTimeout(() => {
                  hls.startLoad();
                }, 2000 * (retryCount + 1));
              } else {
                console.log('🚨 Limite de tentativas excedido - fallback ReactPlayer');
                await fallbackToReactPlayer();
              }
              break;
              
            case Hls.ErrorTypes.MEDIA_ERROR:
              console.log('🔄 Erro de mídia - tentando recuperar...');
              try {
                hls.recoverMediaError();
              } catch (recoverError) {
                console.log('❌ Falha na recuperação - usando ReactPlayer');
                await fallbackToReactPlayer();
              }
              break;
              
            default:
              console.log('❌ Erro fatal não recuperável - usando ReactPlayer');
              await fallbackToReactPlayer();
              break;
          }
        } else {
          // Erros não fatais
          console.warn(`⚠️ Aviso HLS.js: ${data.details}`);
        }
      });

      // Anexar mídia e iniciar
      hls.attachMedia(video);
      
    } else {
      console.log('❌ HLS.js não suportado - usando ReactPlayer');
      await fallbackToReactPlayer();
    }
  }, [autoPlay, retryCount, connectionStatus]);

  const fallbackToReactPlayer = async () => {
    console.log('🎮 Ativando ReactPlayer como fallback');
    setUseReactPlayer(true);
    setPlayerType('reactplayer');
    setConnectionStatus('connected');
    setIsLoading(false);
    setError(null);
  };

  const handlePlayError = (err: any) => {
    console.log('⚠️ Erro de reprodução:', err.message);
    if (err.name === 'NotAllowedError') {
      setError('Clique no botão play para iniciar a reprodução');
    } else {
      setError('Erro de reprodução. Tentando player alternativo...');
      setTimeout(fallbackToReactPlayer, 1000);
    }
  };

  const setupPlayer = useCallback(async () => {
    if (!channel || !isOpen) return;

    setIsLoading(true);
    setError(null);
    setRetryCount(0);
    setConnectionStatus('connecting');

    try {
      console.log(`🚀 Configurando Player Recomendado para: ${channel.name}`);

      const urlStrategies = optimizeStreamUrl(channel.url);
      console.log(`📋 ${urlStrategies.length} estratégias de URL geradas`);

      const firstUrl = urlStrategies[0];
      const bestPlayer = detectBestPlayer(firstUrl);
      
      console.log(`🎯 Player recomendado: ${bestPlayer.player} (prioridade: ${bestPlayer.priority})`);

      if (bestPlayer.player === 'reactplayer') {
        console.log('🎮 Usando ReactPlayer');
        setUseReactPlayer(true);
        setPlayerType('reactplayer');
        setConnectionStatus('connected');
        setIsLoading(false);
        return;
      }

      // Usar HLS.js ou nativo
      setUseReactPlayer(false);
      await initializeHLSPlayer(firstUrl);

    } catch (err) {
      console.error('❌ Erro na configuração do player:', err);
      await fallbackToReactPlayer();
    }
  }, [channel, isOpen, optimizeStreamUrl, initializeHLSPlayer]);

  // Event listeners do vídeo
  useEffect(() => {
    const video = videoRef.current;
    if (!video || useReactPlayer) return;

    const handleLoadStart = () => {
      setIsLoading(true);
      setConnectionStatus('connecting');
    };
    
    const handleCanPlay = () => {
      setIsLoading(false);
      setConnectionStatus('connected');
      setError(null);
    };
    
    const handlePlaying = () => {
      setIsPlaying(true);
      setIsLoading(false);
      setConnectionStatus('connected');
      resetControlsTimeout();
    };
    
    const handlePause = () => setIsPlaying(false);
    
    const handleTimeUpdate = () => {
      setCurrentTime(video.currentTime);
      
      // Atualizar saúde do buffer
      if (video.buffered.length > 0) {
        const bufferEnd = video.buffered.end(0);
        const bufferHealth = Math.max(0, bufferEnd - video.currentTime);
        setPlayerStats(prev => ({
          ...prev,
          bufferHealth: Math.round(bufferHealth * 100) / 100
        }));
      }
    };
    
    const handleDurationChange = () => setDuration(video.duration);
    
    const handleVolumeChange = () => {
      setVolume(video.volume);
      setIsMuted(video.muted);
    };
    
    const handleWaiting = () => {
      setConnectionStatus('buffering');
    };
    
    const handleError = () => {
      setConnectionStatus('failed');
      setError('Erro no vídeo. Tentando player alternativo...');
      setTimeout(fallbackToReactPlayer, 1000);
    };

    video.addEventListener('loadstart', handleLoadStart);
    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('playing', handlePlaying);
    video.addEventListener('pause', handlePause);
    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('durationchange', handleDurationChange);
    video.addEventListener('volumechange', handleVolumeChange);
    video.addEventListener('waiting', handleWaiting);
    video.addEventListener('error', handleError);

    return () => {
      video.removeEventListener('loadstart', handleLoadStart);
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('playing', handlePlaying);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('durationchange', handleDurationChange);
      video.removeEventListener('volumechange', handleVolumeChange);
      video.removeEventListener('waiting', handleWaiting);
      video.removeEventListener('error', handleError);
    };
  }, [resetControlsTimeout, useReactPlayer]);

  // Setup inicial
  useEffect(() => {
    if (isOpen && channel) {
      setupPlayer();
    }
  }, [isOpen, channel, setupPlayer]);

  // Controles de teclado
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (!isOpen) return;

      switch (e.code) {
        case 'Space':
        case 'KeyK':
          e.preventDefault();
          togglePlayPause();
          break;
        case 'KeyF':
          e.preventDefault();
          toggleFullscreen();
          break;
        case 'KeyM':
          e.preventDefault();
          toggleMute();
          break;
        case 'Escape':
          e.preventDefault();
          handleClose();
          break;
        case 'KeyR':
          e.preventDefault();
          handleRetry();
          break;
        case 'KeyD':
          e.preventDefault();
          setShowDebugInfo(prev => !prev);
          break;
      }
    };

    document.addEventListener('keydown', handleKeyPress);
    return () => document.removeEventListener('keydown', handleKeyPress);
  }, [isOpen]);

  // Fullscreen events
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Cleanup
  useEffect(() => {
    if (!isOpen) {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
      if (videoRef.current) {
        videoRef.current.pause();
        videoRef.current.src = '';
        videoRef.current.load();
      }
      setIsPlaying(false);
      setUseReactPlayer(false);
      if (document.fullscreenElement) {
        document.exitFullscreen();
      }
    }
  }, [isOpen]);

  // Funções de controle
  const togglePlayPause = () => {
    if (!videoRef.current || useReactPlayer) return;
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play().catch(handlePlayError);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current || useReactPlayer) return;
    videoRef.current.muted = !isMuted;
  };

  const toggleFullscreen = async () => {
    if (!videoRef.current) return;
    try {
      if (isFullscreen) {
        await document.exitFullscreen();
      } else {
        await videoRef.current.requestFullscreen();
      }
    } catch (e) {
      console.error('Erro fullscreen:', e);
    }
  };

  const handleQualityChange = (qualityIndex: number) => {
    if (!hlsRef.current) return;
    setCurrentQuality(qualityIndex);
    hlsRef.current.currentLevel = qualityIndex;
    console.log(`🎯 Qualidade alterada para: ${qualityIndex === -1 ? 'Auto' : qualityLevels.find(q => q.index === qualityIndex)?.name}`);
  };

  const handleClose = () => {
    onClose();
  };

  const handleRetry = () => {
    setError(null);
    setRetryCount(0);
    setConnectionStatus('connecting');
    setUseReactPlayer(false);
    setupPlayer();
  };

  const formatTime = (time: number) => {
    if (!isFinite(time)) return '🔴 AO VIVO';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const getConnectionStatusInfo = () => {
    switch (connectionStatus) {
      case 'connecting': return { color: 'bg-yellow-500', text: '🔄 Conectando...', icon: 'ri-loader-line animate-spin' };
      case 'connected': return { color: 'bg-green-500', text: '✅ Conectado', icon: 'ri-signal-wifi-line' };
      case 'buffering': return { color: 'bg-blue-500', text: '⏳ Carregando...', icon: 'ri-loader-2-line animate-spin' };
      case 'failed': return { color: 'bg-red-500', text: '❌ Reconectando...', icon: 'ri-signal-wifi-off-line' };
      default: return { color: 'bg-gray-500', text: '⚪ Inicializando...', icon: 'ri-question-line' };
    }
  };

  if (!isOpen || !channel) return null;

  const statusInfo = getConnectionStatusInfo();

  return (
    <div className="fixed inset-0 bg-black z-50 flex items-center justify-center">
      <div
        className="relative w-full h-full"
        onMouseMove={resetControlsTimeout}
        onMouseLeave={() => isPlaying && !error && setShowControls(false)}
      >
        {/* Status e Informações do Player */}
        <div className="absolute top-4 left-4 flex items-center space-x-3 z-20">
          <div className={`flex items-center ${statusInfo.color}/80 px-3 py-1 rounded-full`}>
            <i className={`${statusInfo.icon} text-white mr-2`}></i>
            <span className="text-white text-sm">{statusInfo.text}</span>
          </div>
          
          <div className={`px-3 py-1 rounded-full text-xs font-medium ${
            playerType === 'hls.js' ? 'bg-blue-500/80 text-white' :
            playerType === 'reactplayer' ? 'bg-green-500/80 text-white' :
            playerType === 'html5-native' ? 'bg-purple-500/80 text-white' :
            'bg-gray-500/80 text-white'
          }`}>
            🎯 {playerType.toUpperCase()}
          </div>

          {playerStats.currentBitrate > 0 && (
            <div className="bg-black/70 text-white px-3 py-1 rounded-full text-xs">
              📊 {playerStats.currentBitrate}k • Buffer: {playerStats.bufferHealth}s
            </div>
          )}
        </div>

        {/* Video/ReactPlayer */}
        <div className="w-full h-full flex items-center justify-center">
          {useReactPlayer ? (
            <ReactPlayer
              url={channel.url}
              controls
              playing={autoPlay}
              width="100%"
              height="100%"
              onReady={() => {
                setConnectionStatus('connected');
                setIsLoading(false);
                setError(null);
                console.log('✅ ReactPlayer pronto');
              }}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onError={() => {
                setError('Erro ReactPlayer. Stream pode estar offline.');
                setConnectionStatus('failed');
              }}
              onBuffer={() => {
                setIsLoading(true);
                setConnectionStatus('buffering');
              }}
              onBufferEnd={() => {
                setIsLoading(false);
                setConnectionStatus('connected');
              }}
              config={{
                file: {
                  attributes: {
                    crossOrigin: 'anonymous',
                    playsInline: true
                  }
                }
              }}
            />
          ) : (
            <video
              ref={videoRef}
              className="w-full h-full object-contain"
              playsInline
              preload="metadata"
              onClick={togglePlayPause}
              crossOrigin="anonymous"
            />
          )}
        </div>

        {/* Loading */}
        {isLoading && !error && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-white text-xl font-medium">{channel.name}</p>
              <p className="text-gray-300 text-sm mt-2">
                Configurando {playerType.toUpperCase()}...
              </p>
              {playerStats.loadTime > 0 && (
                <p className="text-gray-400 text-xs mt-1">
                  Tempo de carregamento: {playerStats.loadTime.toFixed(0)}ms
                </p>
              )}
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="absolute inset-0 bg-black/90 flex items-center justify-center">
            <div className="text-center max-w-md px-6">
              <i className="ri-error-warning-line text-6xl text-red-400 mb-4"></i>
              <h3 className="text-white text-xl mb-4">Player Recomendado</h3>
              <p className="text-gray-300 mb-6">{error}</p>
              <div className="space-y-3">
                <div className="flex space-x-3 justify-center">
                  <button
                    onClick={handleRetry}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors cursor-pointer flex items-center whitespace-nowrap"
                  >
                    <i className="ri-refresh-line mr-2"></i>
                    Tentar Novamente
                  </button>
                  {!useReactPlayer && (
                    <button
                      onClick={fallbackToReactPlayer}
                      className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg transition-colors cursor-pointer flex items-center whitespace-nowrap"
                    >
                      <i className="ri-play-circle-line mr-2"></i>
                      ReactPlayer
                    </button>
                  )}
                  <button
                    onClick={handleClose}
                    className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-2 rounded-lg transition-colors cursor-pointer flex items-center whitespace-nowrap"
                  >
                    <i className="ri-close-line mr-2"></i>
                    Fechar
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Controls */}
        {!useReactPlayer && (
          <div className={`absolute inset-0 transition-opacity duration-300 ${showControls ? 'opacity-100' : 'opacity-0'}`}>
            {/* Top Bar */}
            <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/90 to-transparent p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <img
                    src={channel.logo}
                    alt={channel.name}
                    className="w-14 h-14 rounded-lg object-cover shadow-lg"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(channel.name)}&background=dc2626&color=fff&size=56`;
                    }}
                  />
                  <div>
                    <h3 className="text-white text-xl font-bold">{channel.name}</h3>
                    <p className="text-gray-300 text-sm">{channel.category}</p>
                    <p className="text-blue-300 text-xs">🎯 Player Recomendado • {playerType.toUpperCase()}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  {/* Quality Selector */}
                  {qualityLevels.length > 1 && (
                    <div className="relative group">
                      <button className="text-white hover:text-gray-300 cursor-pointer flex items-center whitespace-nowrap bg-black/30 px-3 py-2 rounded-lg">
                        <i className="ri-hd-line text-xl mr-2"></i>
                        <span className="text-sm font-medium">
                          {qualityLevels.find(q => q.index === currentQuality)?.name || 'Auto'}
                        </span>
                      </button>
                      <div className="absolute right-0 top-full mt-2 bg-black/95 rounded-lg min-w-48 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none group-hover:pointer-events-auto shadow-xl">
                        {qualityLevels.map((level) => (
                          <button
                            key={level.index}
                            onClick={() => handleQualityChange(level.index)}
                            className={`block w-full text-left px-4 py-3 text-sm transition-colors cursor-pointer first:rounded-t-lg last:rounded-b-lg whitespace-nowrap ${
                              currentQuality === level.index
                                ? 'bg-blue-600 text-white'
                                : 'text-gray-300 hover:bg-gray-700'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span>{level.name}</span>
                              {level.bitrate > 0 && (
                                <span className="text-xs opacity-75">{level.bitrate}k</span>
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <button
                    onClick={() => setShowDebugInfo(!showDebugInfo)}
                    className="text-white hover:text-blue-300 cursor-pointer p-2"
                    title="Debug Info (D)"
                  >
                    <i className="ri-information-line text-xl"></i>
                  </button>

                  <button
                    onClick={handleClose}
                    className="text-white hover:text-red-300 cursor-pointer p-2"
                    title="Fechar (Esc)"
                  >
                    <i className="ri-close-line text-2xl"></i>
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom Controls */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-6">
              {/* Live indicator */}
              <div className="mb-4 flex items-center justify-center">
                <div className="flex items-center bg-red-600/90 px-4 py-2 rounded-full shadow-lg">
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse mr-2"></div>
                  <span className="text-white text-sm font-bold">🔴 AO VIVO</span>
                </div>
              </div>

              {/* Control Buttons */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-6">
                  <button
                    onClick={togglePlayPause}
                    className="text-white hover:text-gray-300 cursor-pointer bg-black/30 p-3 rounded-full"
                  >
                    <i className={`${isPlaying ? 'ri-pause-fill' : 'ri-play-fill'} text-3xl`}></i>
                  </button>

                  <div className="flex items-center space-x-3">
                    <button
                      onClick={toggleMute}
                      className="text-white hover:text-gray-300 cursor-pointer"
                    >
                      <i className={`${isMuted || volume === 0 ? 'ri-volume-mute-line' : volume < 0.5 ? 'ri-volume-down-line' : 'ri-volume-up-line'} text-xl`}></i>
                    </button>
                    <div className="w-24 bg-gray-600 rounded-full h-1">
                      <div
                        className="bg-white h-1 rounded-full transition-all"
                        style={{ width: `${isMuted ? 0 : volume * 100}%` }}
                      ></div>
                    </div>
                  </div>

                  <button
                    onClick={handleRetry}
                    className="text-yellow-400 hover:text-yellow-300 cursor-pointer"
                    title="Reconectar (R)"
                  >
                    <i className="ri-refresh-line text-xl"></i>
                  </button>
                </div>

                <div className="flex items-center space-x-4">
                  <button
                    onClick={toggleFullscreen}
                    className="text-white hover:text-gray-300 cursor-pointer"
                  >
                    <i className={`${isFullscreen ? 'ri-fullscreen-exit-line' : 'ri-fullscreen-line'} text-xl`}></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Debug Info */}
        {showDebugInfo && (
          <div className="absolute top-20 right-6 bg-black/90 rounded-lg p-4 max-w-sm z-30">
            <h4 className="text-white font-semibold mb-3 flex items-center">
              <i className="ri-code-line mr-2"></i>
              Informações Técnicas
            </h4>
            <div className="space-y-2 text-sm">
              <div className="text-gray-300">
                <strong>Player:</strong> {playerType}
              </div>
              <div className="text-gray-300">
                <strong>Status:</strong> {statusInfo.text}
              </div>
              <div className="text-gray-300">
                <strong>Qualidade:</strong> {qualityLevels.find(q => q.index === currentQuality)?.name || 'N/A'}
              </div>
              <div className="text-gray-300">
                <strong>Bitrate:</strong> {playerStats.currentBitrate}k
              </div>
              <div className="text-gray-300">
                <strong>Buffer:</strong> {playerStats.bufferHealth}s
              </div>
              <div className="text-gray-300">
                <strong>Load Time:</strong> {playerStats.loadTime.toFixed(0)}ms
              </div>
              <div className="text-gray-300">
                <strong>HLS.js:</strong> {Hls.isSupported() ? '✅ Suportado' : '❌ Não suportado'}
              </div>
            </div>
          </div>
        )}

        {/* Keyboard shortcuts */}
        <div className="absolute bottom-20 right-6 bg-black/60 rounded-lg p-3 opacity-0 hover:opacity-100 transition-opacity">
          <p className="text-white text-xs font-semibold mb-2">🎯 Player Recomendado - Atalhos:</p>
          <div className="space-y-1 text-xs text-gray-300">
            <div>Espaço/K - Play/Pause</div>
            <div>F - Tela Cheia</div>
            <div>M - Mute</div>
            <div>R - Reconectar</div>
            <div>D - Debug Info</div>
            <div>Esc - Fechar</div>
          </div>
        </div>
      </div>
    </div>
  );
}
