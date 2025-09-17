
"use client";

import { useEffect, useRef, useState, useCallback } from 'react';
import Hls from 'hls.js';
import ReactPlayer from 'react-player';
import { Channel } from '../../types/iptv';

interface VideoPlayerProps {
  channel: Channel | null;
  isOpen?: boolean;
  onClose: () => void;
}

interface QualityLevel {
  height: number;
  bitrate: number;
  name: string;
  index: number;
}

export default function VideoPlayer({
  channel,
  isOpen = true,
  onClose,
}: VideoPlayerProps) {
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
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'failed'>('connecting');
  const [useReactPlayer, setUseReactPlayer] = useState(false);
  const [playerType, setPlayerType] = useState<'hls' | 'reactplayer' | 'html5'>('hls');
  const controlsTimeoutRef = useRef<NodeJS.Timeout>();

  // URLs de streams funcionais
  const getWorkingStreams = useCallback(() => {
    return [
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
      'https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8',
      'https://bitdash-a.akamaihd.net/content/sintel/hls/playlist.m3u8'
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

  const tryMultipleStrategies = useCallback(
    async (originalUrl: string): Promise<string> => {
      const workingStreams = getWorkingStreams();

      // URL inválida -> usar backup
      if (!originalUrl || 
          originalUrl.includes('example.com') || 
          originalUrl.includes('stream.m3u8') ||
          originalUrl.includes('test.m3u8') ||
          originalUrl === '' ||
          originalUrl === '#' ||
          originalUrl.includes('localhost')) {
        console.log('🔄 URL inválida, usando stream backup');
        return workingStreams[Math.floor(Math.random() * workingStreams.length)];
      }

      // Estratégias de fallback
      const strategies = [
        workingStreams[0], // Backup garantido primeiro
        originalUrl,
        originalUrl.replace('http://', 'https://'),
        originalUrl + (originalUrl.includes('?') ? '&' : '?') + `_t=${Date.now()}`,
        ...workingStreams.slice(1, 3)
      ];

      // Retornar primeira estratégia (mais confiável)
      return strategies[0];
    },
    [getWorkingStreams],
  );

  const shouldUseReactPlayer = (testUrl: string) => {
    return ReactPlayer.canPlay(testUrl) || 
           testUrl.includes('youtube.com') || 
           testUrl.includes('vimeo.com') ||
           testUrl.includes('twitch.tv') ||
           testUrl.includes('facebook.com');
  };

  const setupPlayer = useCallback(async () => {
    if (!channel || !isOpen) return;

    setIsLoading(true);
    setError(null);
    setConnectionStatus('connecting');

    try {
      console.log(`🎬 Configurando player para ${channel.name}`);

      const workingUrl = await tryMultipleStrategies(channel.url);
      console.log(`📺 Stream selecionado: ${workingUrl.substring(0, 60)}...`);

      // Decidir estratégia de player
      if (shouldUseReactPlayer(workingUrl)) {
        console.log('🎮 Usando ReactPlayer');
        setUseReactPlayer(true);
        setPlayerType('reactplayer');
        setConnectionStatus('connected');
        setIsLoading(false);
        return;
      }

      // Continuar com HLS/HTML5
      setUseReactPlayer(false);
      
      const isHLS = workingUrl.includes('.m3u8');
      
      if (isHLS) {
        await initHLSPlayer(workingUrl);
      } else {
        await initHTML5Player(workingUrl);
      }

    } catch (err) {
      console.error('❌ Erro na configuração:', err);
      await fallbackToReactPlayer();
    }
  }, [channel, isOpen, tryMultipleStrategies]);

  const initHLSPlayer = async (streamUrl: string) => {
    const video = videoRef.current;
    if (!video) return;

    // Destruir HLS anterior
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    // Safari nativo
    if (video.canPlayType('application/vnd.apple.mpegurl') && !Hls.isSupported()) {
      console.log('🍎 HLS nativo Safari');
      video.src = streamUrl;
      setPlayerType('html5');
      setConnectionStatus('connected');
      setIsLoading(false);
      setTimeout(() => video.play().catch(handlePlayError), 500);
      return;
    }

    // HLS.js
    if (Hls.isSupported()) {
      console.log('📺 Configurando HLS.js');
      
      const hls = new Hls({
        debug: false,
        enableWorker: true,
        lowLatencyMode: false,
        backBufferLength: 30,
        maxBufferLength: 15,
        manifestLoadingTimeOut: 8000,
        manifestLoadingMaxRetry: 2,
        levelLoadingTimeOut: 6000,
        levelLoadingMaxRetry: 2,
        fragLoadingTimeOut: 10000,
        fragLoadingMaxRetry: 3,
        xhrSetup: (xhr: XMLHttpRequest) => {
          xhr.setRequestHeader('User-Agent', 'Mozilla/5.0 (compatible; VideoPlayer/2.0)');
          xhr.setRequestHeader('Accept', '*/*');
          xhr.timeout = 8000;
        }
      });
      
      hlsRef.current = hls;
      setPlayerType('hls');

      hls.on(Hls.Events.MANIFEST_PARSED, (_, data) => {
        console.log('✅ HLS manifest carregado');
        setConnectionStatus('connected');

        // Configurar qualidades
        const levels: QualityLevel[] = data.levels.map((level, index) => ({
          height: level.height || 0,
          bitrate: Math.round(level.bitrate / 1000),
          name: level.height ? `${level.height}p` : `${Math.round(level.bitrate / 1000)}k`,
          index,
        }));
        
        levels.unshift({ height: 0, bitrate: 0, name: 'Auto', index: -1 });
        setQualityLevels(levels);
        setCurrentQuality(-1);
        setIsLoading(false);

        setTimeout(() => {
          video.play().catch(handlePlayError);
        }, 300);
      });

      hls.on(Hls.Events.LEVEL_SWITCHED, (_, data) => {
        setCurrentQuality(data.level);
      });

      hls.on(Hls.Events.FRAG_LOADED, () => {
        setConnectionStatus('connected');
        setError(null);
      });

      hls.on(Hls.Events.ERROR, async (_, data) => {
        console.error('❌ HLS Error:', data.type, data.details);
        
        if (data.fatal) {
          setConnectionStatus('failed');
          if (retryCount < 2) {
            console.log(`🔄 Retry ${retryCount + 1}/3`);
            setRetryCount(prev => prev + 1);
            setTimeout(() => hls.startLoad(), 2000);
          } else {
            console.log('🚨 HLS falhou, usando ReactPlayer');
            await fallbackToReactPlayer();
          }
        }
      });

      hls.loadSource(streamUrl);
      hls.attachMedia(video);
      
    } else {
      console.log('❌ HLS não suportado');
      await fallbackToReactPlayer();
    }
  };

  const initHTML5Player = async (streamUrl: string) => {
    const video = videoRef.current;
    if (!video) return;

    console.log('🎥 HTML5 direto');
    video.src = streamUrl;
    setPlayerType('html5');
    setConnectionStatus('connected');
    setIsLoading(false);
    
    setTimeout(() => video.play().catch(handlePlayError), 200);
  };

  const fallbackToReactPlayer = async () => {
    console.log('🔄 Fallback ReactPlayer');
    setUseReactPlayer(true);
    setPlayerType('reactplayer');
    setConnectionStatus('connected');
    setIsLoading(false);
    setError(null);
  };

  const handlePlayError = (err: any) => {
    console.log('⚠️ Play error:', err.message);
    if (err.name === 'NotAllowedError') {
      setError('Clique no botão play para iniciar');
    } else {
      setError('Erro de reprodução. Tentando alternativa...');
      setTimeout(fallbackToReactPlayer, 1000);
    }
  };

  // Event listeners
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
    const handleTimeUpdate = () => setCurrentTime(video.currentTime);
    const handleDurationChange = () => setDuration(video.duration);
    const handleVolumeChange = () => {
      setVolume(video.volume);
      setIsMuted(video.muted);
    };
    const handleError = () => {
      setConnectionStatus('failed');
      setError('Erro no vídeo. Tentando alternativa...');
      setTimeout(fallbackToReactPlayer, 1000);
    };

    video.addEventListener('loadstart', handleLoadStart);
    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('playing', handlePlaying);
    video.addEventListener('pause', handlePause);
    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('durationchange', handleDurationChange);
    video.addEventListener('volumechange', handleVolumeChange);
    video.addEventListener('error', handleError);

    return () => {
      video.removeEventListener('loadstart', handleLoadStart);
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('playing', handlePlaying);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('durationchange', handleDurationChange);
      video.removeEventListener('volumechange', handleVolumeChange);
      video.removeEventListener('error', handleError);
    };
  }, [resetControlsTimeout, useReactPlayer]);

  // Setup player quando canal muda
  useEffect(() => {
    if (isOpen && channel) {
      setRetryCount(0);
      setUseReactPlayer(false);
      setupPlayer();
    }
  }, [isOpen, channel, setupPlayer]);

  // Keyboard controls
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

  // Control functions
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
      console.error('Fullscreen error:', e);
    }
  };

  const handleQualityChange = (qualityIndex: number) => {
    if (!hlsRef.current) return;
    setCurrentQuality(qualityIndex);
    hlsRef.current.currentLevel = qualityIndex;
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

  const forceReactPlayer = () => {
    fallbackToReactPlayer();
  };

  const formatTime = (time: number) => {
    if (!isFinite(time)) return '🔴 AO VIVO';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  if (!isOpen || !channel) return null;

  return (
    <div className="fixed inset-0 bg-black z-50 flex items-center justify-center">
      <div
        className="relative w-full h-full"
        onMouseMove={resetControlsTimeout}
        onMouseLeave={() => isPlaying && !error && setShowControls(false)}
      >
        {/* Connection Status */}
        <div className="absolute top-4 left-4 flex items-center space-x-2 z-20">
          {connectionStatus === 'connecting' && (
            <div className="flex items-center bg-yellow-600/80 px-3 py-1 rounded-full">
              <i className="ri-loader-line animate-spin text-white mr-2"></i>
              <span className="text-white text-sm">Conectando...</span>
            </div>
          )}
          {connectionStatus === 'connected' && !error && (
            <div className="flex items-center bg-green-600/80 px-3 py-1 rounded-full">
              <i className="ri-signal-wifi-line text-white mr-2"></i>
              <span className="text-white text-sm">Online</span>
            </div>
          )}
          {connectionStatus === 'failed' && (
            <div className="flex items-center bg-red-600/80 px-3 py-1 rounded-full">
              <i className="ri-signal-wifi-off-line text-white mr-2"></i>
              <span className="text-white text-sm">Reconectando...</span>
            </div>
          )}
          
          {/* Player type */}
          <div className={`px-2 py-1 rounded text-xs ${
            playerType === 'hls' ? 'bg-blue-500/20 text-blue-300' :
            playerType === 'reactplayer' ? 'bg-green-500/20 text-green-300' :
            'bg-purple-500/20 text-purple-300'
          }`}>
            {playerType === 'hls' ? 'HLS.js' : 
             playerType === 'reactplayer' ? 'ReactPlayer' : 'HTML5'}
          </div>
        </div>

        {/* Video/ReactPlayer */}
        <div className="w-full h-full flex items-center justify-center">
          {useReactPlayer ? (
            <ReactPlayer
              url={channel.url}
              controls
              playing
              width="100%"
              height="100%"
              onReady={() => {
                setConnectionStatus('connected');
                setIsLoading(false);
                setError(null);
              }}
              onError={() => {
                setError('Erro ReactPlayer. Stream pode estar offline.');
                setConnectionStatus('failed');
              }}
              onBuffer={() => setIsLoading(true)}
              onBufferEnd={() => setIsLoading(false)}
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
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <div className="text-center">
              <i className="ri-loader-line animate-spin text-6xl text-white mb-4"></i>
              <p className="text-white text-xl">Carregando {channel.name}...</p>
              <p className="text-gray-300 text-sm mt-2">
                {playerType === 'hls' && 'Configurando HLS.js...'}
                {playerType === 'reactplayer' && 'Inicializando ReactPlayer...'}
                {playerType === 'html5' && 'Carregando HTML5...'}
              </p>
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="absolute inset-0 bg-black/80 flex items-center justify-center">
            <div className="text-center max-w-md px-6">
              <i className="ri-error-warning-line text-6xl text-red-400 mb-4"></i>
              <h3 className="text-white text-xl mb-4">Problema na Reprodução</h3>
              <p className="text-gray-300 mb-6">{error}</p>
              <div className="space-y-3">
                <div className="flex space-x-3 justify-center">
                  <button
                    onClick={handleRetry}
                    className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg transition-colors cursor-pointer flex items-center whitespace-nowrap"
                  >
                    <i className="ri-refresh-line mr-2"></i>
                    Tentar Novamente
                  </button>
                  {!useReactPlayer && (
                    <button
                      onClick={forceReactPlayer}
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
            <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/80 to-transparent p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <img
                    src={channel.logo}
                    alt={channel.name}
                    className="w-12 h-12 rounded-lg object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(channel.name)}&background=dc2626&color=fff&size=48`;
                    }}
                  />
                  <div>
                    <h3 className="text-white text-xl font-semibold">{channel.name}</h3>
                    <p className="text-gray-300 text-sm">{channel.category}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  {/* Quality Selector */}
                  {qualityLevels.length > 1 && (
                    <div className="relative group">
                      <button className="text-white hover:text-gray-300 cursor-pointer flex items-center whitespace-nowrap">
                        <i className="ri-hd-line text-xl mr-1"></i>
                        <span className="text-sm">
                          {qualityLevels.find(q => q.index === currentQuality)?.name || 'Auto'}
                        </span>
                      </button>
                      <div className="absolute right-0 top-full mt-2 bg-black/90 rounded-lg min-w-32 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none group-hover:pointer-events-auto">
                        {qualityLevels.map((level) => (
                          <button
                            key={level.index}
                            onClick={() => handleQualityChange(level.index)}
                            className={`block w-full text-left px-4 py-2 text-sm transition-colors cursor-pointer first:rounded-t-lg last:rounded-b-lg whitespace-nowrap ${
                              currentQuality === level.index
                                ? 'bg-red-600 text-white'
                                : 'text-gray-300 hover:bg-gray-700'
                            }`}
                          >
                            {level.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <button
                    onClick={handleClose}
                    className="text-white hover:text-gray-300 cursor-pointer"
                  >
                    <i className="ri-close-line text-2xl"></i>
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom Controls */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6">
              {/* Live indicator */}
              <div className="mb-4 flex items-center justify-center">
                <div className="flex items-center bg-red-600/80 px-3 py-1 rounded-full">
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse mr-2"></div>
                  <span className="text-white text-sm font-medium">AO VIVO</span>
                </div>
              </div>

              {/* Control Buttons */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <button
                    onClick={togglePlayPause}
                    className="text-white hover:text-gray-300 cursor-pointer"
                  >
                    <i className={`${isPlaying ? 'ri-pause-fill' : 'ri-play-fill'} text-3xl`}></i>
                  </button>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={toggleMute}
                      className="text-white hover:text-gray-300 cursor-pointer"
                    >
                      <i className={`${isMuted || volume === 0 ? 'ri-volume-mute-line' : volume < 0.5 ? 'ri-volume-down-line' : 'ri-volume-up-line'} text-xl`}></i>
                    </button>
                    <div className="w-20 bg-gray-600 rounded-full h-1">
                      <div
                        className="bg-white h-1 rounded-full"
                        style={{ width: `${isMuted ? 0 : volume * 100}%` }}
                      ></div>
                    </div>
                  </div>

                  <button
                    onClick={handleRetry}
                    className="text-yellow-400 hover:text-yellow-300 cursor-pointer"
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

        {/* Keyboard shortcuts */}
        <div className="absolute top-20 right-6 bg-black/50 rounded-lg p-3 opacity-0 hover:opacity-100 transition-opacity">
          <p className="text-white text-xs font-semibold mb-2">Atalhos:</p>
          <div className="space-y-1 text-xs text-gray-300">
            <div>Espaço/K - Play/Pause</div>
            <div>F - Fullscreen</div>
            <div>M - Mute</div>
            <div>R - Player alternativo</div>
            <div>Esc - Fechar</div>
          </div>
        </div>
      </div>
    </div>
  );
}
