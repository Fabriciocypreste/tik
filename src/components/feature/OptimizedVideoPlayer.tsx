
"use client";

import React, { useRef, useEffect, useState, useCallback } from 'react';
import Hls from 'hls.js';
import ReactPlayer from 'react-player';

interface OptimizedVideoPlayerProps {
  url?: string;
  poster?: string;
  autoPlay?: boolean;
  controls?: boolean;
  muted?: boolean;
  className?: string;
  onClose?: () => void;
}

const OptimizedVideoPlayer: React.FC<OptimizedVideoPlayerProps> = ({
  url = '',
  poster,
  autoPlay = false,
  controls = true,
  muted = false,
  className = '',
  onClose,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const [status, setStatus] = useState<'loading' | 'connected' | 'error' | 'disconnected'>('loading');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [useReactPlayer, setUseReactPlayer] = useState(false);
  const [qualities, setQualities] = useState<string[]>([]);
  const [currentQuality, setCurrentQuality] = useState<string>('auto');
  const [playerType, setPlayerType] = useState<'hls' | 'reactplayer' | 'html5'>('hls');

  // Detecta tipo de stream - agora com verificação segura
  const isHLS = url && (url.includes('.m3u8') || url.includes('/playlist'));
  const canUseReactPlayer = url && ReactPlayer.canPlay(url);

  // URLs de backup
  const getBackupUrls = () => [
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    'https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8'
  ];

  useEffect(() => {
    if (!url) {
      console.warn('OptimizedVideoPlayer: URL não fornecida');
      setStatus('error');
      return;
    }

    // Se URL inválida, usar backup
    let currentUrl = url;
    if (!url || url.includes('example.com') || url === '#') {
      const backups = getBackupUrls();
      currentUrl = backups[0];
      console.log('🔄 Usando stream de backup:', currentUrl);
    }

    // Decidir estratégia de player
    if (shouldUseReactPlayer(currentUrl)) {
      initReactPlayer(currentUrl);
    } else if (isHLS) {
      initHLSPlayer(currentUrl);
    } else {
      initHTML5Player(currentUrl);
    }

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [url]);

  const shouldUseReactPlayer = (testUrl: string) => {
    return ReactPlayer.canPlay(testUrl) ||
           testUrl.includes('youtube.com') ||
           testUrl.includes('vimeo.com');
  };

  const initReactPlayer = (streamUrl: string) => {
    console.log('🎮 Inicializando ReactPlayer');
    setUseReactPlayer(true);
    setPlayerType('reactplayer');
    setStatus('connected');
  };

  const initHLSPlayer = (streamUrl: string) => {
    const video = videoRef.current;
    if (!video || useReactPlayer) return;

    console.log('📺 Inicializando HLS.js');

    // Limpa instância anterior
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    if (!Hls.isSupported()) {
      // Safari nativo
      if (video.canPlayType('application/vnd.apple.mpegurl')) {
        console.log('🍎 Usando HLS nativo Safari');
        video.src = streamUrl;
        setPlayerType('html5');
        setStatus('connected');
        video.play().catch(handleError);
        return;
      } else {
        // Fallback para ReactPlayer
        setUseReactPlayer(true);
        setPlayerType('reactplayer');
        setStatus('connected');
        return;
      }
    }

    const hls = new Hls({
      enableWorker: true,
      lowLatencyMode: false,
      backBufferLength: 30,
      maxBufferLength: 10,
      maxMaxBufferLength: 20,
      manifestLoadingTimeOut: 10000,
      manifestLoadingMaxRetry: 2,
      levelLoadingTimeOut: 8000,
      levelLoadingMaxRetry: 2,
      fragLoadingTimeOut: 15000,
      fragLoadingMaxRetry: 3,
      xhrSetup: (xhr) => {
        xhr.setRequestHeader('User-Agent', 'Mozilla/5.0 (compatible; VideoPlayer/2.0)');
        xhr.setRequestHeader('Accept', '*/*');
        xhr.timeout = 10000;
      }
    });

    hlsRef.current = hls;
    setPlayerType('hls');

    hls.loadSource(streamUrl);
    hls.attachMedia(video);

    hls.on(Hls.Events.MANIFEST_PARSED, (event, data) => {
      console.log('✅ HLS manifest carregado');
      setStatus('connected');

      // Configurar qualidades
      const levels = data.levels.map((level: any) => {
        if (level.height) return `${level.height}p`;
        return `${Math.round(level.bitrate / 1000)}k`;
      });

      setQualities(['auto', ...levels]);
      video.play().catch(handleError);
    });

    hls.on(Hls.Events.ERROR, (event, data) => {
      console.error('❌ HLS Error:', data);

      if (data.fatal) {
        if (retryCount < 2) {
          console.log(`🔄 Retry ${retryCount + 1}/3`);
          setRetryCount(prev => prev + 1);
          setTimeout(() => hls.loadSource(streamUrl), 2000);
        } else {
          console.log('🚨 HLS falhou, tentando ReactPlayer');
          setStatus('error');
          if (canUseReactPlayer) {
            setUseReactPlayer(true);
            setPlayerType('reactplayer');
            setStatus('connected');
          }
        }
      }
    });

    hls.on(Hls.Events.FRAG_LOADED, () => {
      if (status !== 'connected') setStatus('connected');
    });
  };

  const initHTML5Player = (streamUrl: string) => {
    const video = videoRef.current;
    if (!video) return;

    console.log('🎥 Inicializando HTML5');
    video.src = streamUrl;
    setPlayerType('html5');

    video.addEventListener('loadeddata', () => {
      setStatus('connected');
      video.play().catch(handleError);
    });

    video.addEventListener('error', handleError);
  };

  const handleError = (err?: any) => {
    console.error('❌ Player error:', err);
    setStatus('error');

    if (retryCount < 2) {
      setTimeout(() => setRetryCount(prev => prev + 1), 2000);
    } else if (canUseReactPlayer && !useReactPlayer) {
      setUseReactPlayer(true);
      setPlayerType('reactplayer');
      setStatus('connected');
    }
  };

  // Controles
  const handleQualityChange = (quality: string) => {
    if (!hlsRef.current) return;

    setCurrentQuality(quality);

    if (quality === 'auto') {
      hlsRef.current.currentLevel = -1;
    } else {
      const levelIndex = hlsRef.current.levels.findIndex((level: any) => {
        return level.height ? `${level.height}p` === quality : false;
      });
      if (levelIndex !== -1) {
        hlsRef.current.currentLevel = levelIndex;
      }
    }
  };

  const toggleFullscreen = () => {
    const container = document.getElementById('video-container');
    if (!container) return;

    if (!document.fullscreenElement) {
      container.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  const handleRetry = () => {
    setStatus('loading');
    setRetryCount(0);
    setUseReactPlayer(false);
  };

  const forceReactPlayer = () => {
    setUseReactPlayer(true);
    setPlayerType('reactplayer');
    setStatus('connected');
  };

  // Keyboard controls
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (!videoRef.current && !useReactPlayer) return;

      switch (e.code) {
        case 'Space':
          e.preventDefault();
          if (videoRef.current) {
            videoRef.current.paused ? videoRef.current.play() : videoRef.current.pause();
          }
          break;
        case 'KeyF':
          toggleFullscreen();
          break;
        case 'KeyR':
          handleRetry();
          break;
        case 'Escape':
          if (isFullscreen) {
            document.exitFullscreen?.();
          } else {
            onClose?.();
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isFullscreen, useReactPlayer, onClose]);

  const getStatusColor = () => {
    switch (status) {
      case 'connected': return 'bg-green-500';
      case 'loading': return 'bg-yellow-500';
      case 'error': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'connected': return 'Conectado';
      case 'loading': return 'Carregando...';
      case 'error': return 'Erro de Conexão';
      default: return 'Inicializando...';
    }
  };

  // Se não há URL, mostra mensagem
  if (!url) {
    return (
      <div className={`bg-gray-900 flex items-center justify-center ${className}`}>
        <div className="text-center text-white p-8">
          <i className="ri-play-circle-line text-6xl mb-4 opacity-50"></i>
          <p className="text-lg mb-2">Nenhum vídeo selecionado</p>
          <p className="text-sm opacity-75">Selecione um canal ou filme para assistir</p>
        </div>
      </div>
    );
  }

  // Player UI
  return (
    <div className="fixed inset-0 bg-black z-50 flex items-center justify-center">
      <div id="video-container" className="relative w-full h-full">
        {/* Header */}
        <div className="absolute top-0 left-0 right-0 z-10 bg-gradient-to-b from-black/80 to-transparent p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h2 className="text-white text-lg font-semibold truncate max-w-md">
                {title || 'Player de Vídeo'}
              </h2>

              {/* Status */}
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${getStatusColor()}`}></div>
                <span className="text-white text-sm">{getStatusText()}</span>
              </div>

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

            <div className="flex items-center space-x-2">
              {/* Quality selector */}
              {!useReactPlayer && qualities.length > 1 && (
                <select
                  value={currentQuality}
                  onChange={(e) => handleQualityChange(e.target.value)}
                  className="bg-black/50 text-white text-sm rounded px-2 py-1 border border-gray-600 pr-8"
                >
                  {qualities.map(quality => (
                    <option key={quality} value={quality}>
                      {quality === 'auto' ? 'Auto' : quality}
                    </option>
                  ))}
                </select>
              )}

              <button
                onClick={handleRetry}
                className="text-white hover:text-yellow-400 p-2"
                title="Reconectar (R)"
              >
                <i className="ri-refresh-line text-xl"></i>
              </button>

              <button
                onClick={toggleFullscreen}
                className="text-white hover:text-blue-400 p-2"
                title="Tela Cheia (F)"
              >
                <i className={`ri-${isFullscreen ? 'fullscreen-exit' : 'fullscreen'}-line text-xl`}></i>
              </button>

              <button
                onClick={onClose}
                className="text-white hover:text-red-400 p-2"
                title="Fechar (Esc)"
              >
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>
          </div>
        </div>

        {/* Player */}
        <div className="w-full h-full flex items-center justify-center">
          {useReactPlayer ? (
            <ReactPlayer
              url={url}
              controls
              playing
              width="100%"
              height="100%"
              onReady={() => setStatus('connected')}
              onError={() => setStatus('error')}
              onBuffer={() => setStatus('loading')}
              onBufferEnd={() => setStatus('connected')}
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
              controls
              autoPlay
              playsInline
              crossOrigin="anonymous"
            />
          )}
        </div>

        {/* Loading */}
        {status === 'loading' && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <div className="text-center text-white">
              <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-lg">Carregando stream...</p>
              <p className="text-sm text-gray-300 mt-2">
                {playerType === 'hls' && 'Configurando HLS.js...'}
                {playerType === 'reactplayer' && 'Inicializando ReactPlayer...'}
                {playerType === 'html5' && 'Carregando HTML5...'}
              </p>
            </div>
          </div>
        )}

        {/* Error */}
        {status === 'error' && (
          <div className="absolute inset-0 bg-black/80 flex items-center justify-center">
            <div className="text-center text-white max-w-md">
              <i className="ri-error-warning-line text-6xl text-red-500 mb-4"></i>
              <h3 className="text-xl font-semibold mb-2">Erro na Reprodução</h3>
              <p className="text-gray-300 mb-6">
                Problema no stream atual. Tentativas: {retryCount}/3
              </p>
              <div className="space-x-4">
                <button
                  onClick={handleRetry}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded transition-colors whitespace-nowrap"
                >
                  <i className="ri-refresh-line mr-2"></i>
                  Tentar Novamente
                </button>
                {canUseReactPlayer && !useReactPlayer && (
                  <button
                    onClick={forceReactPlayer}
                    className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded transition-colors whitespace-nowrap"
                  >
                    <i className="ri-play-circle-line mr-2"></i>
                    Usar ReactPlayer
                  </button>
                )}
              </div>
              <p className="text-xs text-gray-400 mt-4">
                Sistema tentando players alternativos automaticamente
              </p>
            </div>
          </div>
        )}

        {/* Keyboard shortcuts */}
        <div className="absolute bottom-4 left-4 text-white text-xs bg-black/50 rounded px-3 py-2">
          <div>Space: Play/Pause • F: Tela Cheia • R: Reconectar • Esc: Fechar</div>
        </div>
      </div>
    </div>
  );
};

export default OptimizedVideoPlayer;
