
"use client";

import React, { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import ReactPlayer from 'react-player';

interface IPTVPlayerProps {
  url?: string;
  title?: string;
  poster?: string;
  autoPlay?: boolean;
  onClose?: () => void;
}

export const IPTVPlayer: React.FC<IPTVPlayerProps> = ({ 
  url = '', 
  title = 'IPTV Stream',
  poster,
  autoPlay = false,
  onClose
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStrategy, setCurrentStrategy] = useState(0);
  const [debugInfo, setDebugInfo] = useState<string[]>([]);
  const [connectionStatus, setConnectionStatus] = useState<'testing' | 'connected' | 'failed' | 'fallback'>('testing');
  const [useReactPlayer, setUseReactPlayer] = useState(false);
  const [streamUrls, setStreamUrls] = useState<string[]>([]);

  // URLs de streams funcionais para fallback
  const getWorkingStreams = () => [
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    'https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8',
    'https://bitdash-a.akamaihd.net/content/sintel/hls/playlist.m3u8'
  ];

  // Função para gerar estratégias de URL
  const generateUrlStrategies = (originalUrl: string) => {
    const strategies = [];
    
    // Se URL é inválida, usar streams funcionais
    if (!originalUrl || 
        originalUrl.includes('example.com') || 
        originalUrl.includes('stream.m3u8') ||
        originalUrl.includes('test.m3u8') ||
        originalUrl === '' ||
        originalUrl === '#' ||
        originalUrl.includes('localhost')) {
      addDebugLog('⚠️ URL inválida detectada - usando streams de demonstração');
      return getWorkingStreams();
    }

    // Estratégias para URL válida
    strategies.push(originalUrl); // Original
    strategies.push(originalUrl.replace('http://', 'https://')); // HTTPS
    
    // Proxy via Supabase
    const supabaseUrl = import.meta.env.VITE_PUBLIC_SUPABASE_URL;
    if (supabaseUrl) {
      strategies.push(`${supabaseUrl}/functions/v1/proxy-stream?url=${encodeURIComponent(originalUrl)}`);
    }
    
    // Adicionar streams de backup
    strategies.push(...getWorkingStreams().slice(0, 2));
    
    return strategies;
  };

  // Função para testar conectividade da URL
  const testUrlConnectivity = async (testUrl: string): Promise<boolean> => {
    try {
      addDebugLog(`🔍 Testando conectividade: ${testUrl.substring(0, 50)}...`);
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await fetch(testUrl, { 
        method: 'HEAD',
        signal: controller.signal,
        mode: 'cors',
        cache: 'no-cache'
      });
      
      clearTimeout(timeoutId);
      const success = response.ok || response.status === 206; // 206 = Partial Content (normal para streams)
      
      addDebugLog(`${success ? '✅' : '❌'} Teste: ${response.status} ${response.statusText}`);
      return success;
    } catch (error: any) {
      addDebugLog(`❌ Erro no teste: ${error.name} - ${error.message}`);
      return false;
    }
  };

  // Função para detectar tipo de stream e player ideal
  const detectStreamType = (streamUrl: string) => {
    const url = streamUrl.toLowerCase();
    
    if (ReactPlayer.canPlay(streamUrl)) {
      return { type: 'reactplayer', priority: 1 };
    }
    
    if (url.includes('.m3u8') || url.includes('playlist')) {
      return { type: 'hls', priority: 2 };
    }
    
    if (url.includes('.mp4') || url.includes('.webm') || url.includes('.ogg')) {
      return { type: 'html5', priority: 3 };
    }
    
    return { type: 'unknown', priority: 4 };
  };

  // Função para adicionar log de debug
  const addDebugLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    const logMessage = `${timestamp}: ${message}`;
    console.log(`[IPTV Player] ${logMessage}`);
    setDebugInfo(prev => [...prev.slice(-19), logMessage]);
  };

  // Função para inicializar ReactPlayer
  const initReactPlayer = (streamUrl: string) => {
    addDebugLog('🎮 Inicializando ReactPlayer');
    setUseReactPlayer(true);
    setConnectionStatus('connected');
    setIsLoading(false);
    setError(null);
  };

  // Função para inicializar HLS
  const initializeHLS = (videoUrl: string) => {
    const video = videoRef.current;
    if (!video || !videoUrl) return;

    addDebugLog(`📺 Inicializando HLS com: ${videoUrl.substring(0, 50)}...`);

    // Limpar HLS anterior
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    if (Hls.isSupported()) {
      const hls = new Hls({
        debug: false,
        enableWorker: true,
        lowLatencyMode: true,
        backBufferLength: 30,
        maxBufferLength: 10,
        manifestLoadingTimeOut: 8000,
        manifestLoadingMaxRetry: 2,
        levelLoadingTimeOut: 6000,
        levelLoadingMaxRetry: 2,
        fragLoadingTimeOut: 10000,
        fragLoadingMaxRetry: 3,
        xhrSetup: (xhr: XMLHttpRequest) => {
          xhr.withCredentials = false;
          xhr.setRequestHeader('User-Agent', 'Mozilla/5.0 (compatible; IPTV-Player/2.0)');
          xhr.setRequestHeader('Accept', '*/*');
          xhr.timeout = 8000;
        }
      });

      hlsRef.current = hls;
      hls.attachMedia(video);

      hls.on(Hls.Events.MEDIA_ATTACHED, () => {
        addDebugLog('✅ Mídia anexada ao HLS');
        hls.loadSource(videoUrl);
      });

      hls.on(Hls.Events.MANIFEST_PARSED, (event, data) => {
        addDebugLog(`✅ Manifest carregado: ${data.levels.length} níveis de qualidade`);
        setConnectionStatus('connected');
        setIsLoading(false);
        setError(null);
        
        if (autoPlay) {
          video.play().catch(e => {
            addDebugLog(`⚠️ Autoplay bloqueado: ${e.message}`);
            setError('Clique no botão play para iniciar a reprodução');
          });
        }
      });

      hls.on(Hls.Events.LEVEL_LOADED, () => {
        addDebugLog('📊 Nível de qualidade carregado');
      });

      hls.on(Hls.Events.FRAG_LOADED, () => {
        setConnectionStatus('connected');
        setError(null);
      });

      hls.on(Hls.Events.ERROR, (event, data) => {
        addDebugLog(`❌ Erro HLS: ${data.type} - ${data.details} (Fatal: ${data.fatal})`);
        
        if (data.fatal) {
          setConnectionStatus('failed');
          
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              addDebugLog('🔄 Erro de rede - tentando próxima estratégia');
              tryNextStrategy();
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              addDebugLog('🔄 Erro de mídia - tentando recuperar');
              try {
                hls.recoverMediaError();
              } catch (recoveryError) {
                addDebugLog('❌ Falha na recuperação - próxima estratégia');
                tryNextStrategy();
              }
              break;
            default:
              addDebugLog('❌ Erro fatal - próxima estratégia');
              tryNextStrategy();
              break;
          }
        }
      });

    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      // Safari - suporte nativo
      addDebugLog('🍎 Usando suporte nativo do Safari para HLS');
      video.src = videoUrl;
      setConnectionStatus('connected');
      setIsLoading(false);
      
      if (autoPlay) {
        video.play().catch(e => {
          addDebugLog(`⚠️ Autoplay Safari bloqueado: ${e.message}`);
          setError('Clique no botão play para iniciar a reprodução');
        });
      }
    } else {
      addDebugLog('❌ HLS não suportado - tentando ReactPlayer');
      tryNextStrategy();
    }
  };

  // Função para tentar próxima estratégia
  const tryNextStrategy = async () => {
    const nextIndex = currentStrategy + 1;
    
    if (nextIndex >= streamUrls.length) {
      addDebugLog('❌ Todas as estratégias falharam - modo fallback');
      setConnectionStatus('fallback');
      setError('Stream não disponível. Usando conteúdo de demonstração.');
      initReactPlayer(getWorkingStreams()[0]);
      return;
    }

    addDebugLog(`🔄 Tentando estratégia ${nextIndex + 1}/${streamUrls.length}`);
    setCurrentStrategy(nextIndex);
    
    const nextUrl = streamUrls[nextIndex];
    const streamType = detectStreamType(nextUrl);
    
    if (streamType.type === 'reactplayer' || nextIndex >= 2) {
      initReactPlayer(nextUrl);
    } else {
      initializeHLS(nextUrl);
    }
  };

  // Effect principal
  useEffect(() => {
    if (!url) {
      setError('URL do stream não fornecida');
      addDebugLog('❌ URL não fornecida');
      return;
    }

    const initializeStream = async () => {
      setIsLoading(true);
      setError(null);
      setCurrentStrategy(0);
      setUseReactPlayer(false);
      setConnectionStatus('testing');
      
      addDebugLog(`🚀 Iniciando reprodução: ${title}`);
      
      // Gerar estratégias de URL
      const strategies = generateUrlStrategies(url);
      setStreamUrls(strategies);
      
      addDebugLog(`📋 ${strategies.length} estratégias geradas`);
      
      // Testar primeira estratégia
      const firstUrl = strategies[0];
      const canConnect = await testUrlConnectivity(firstUrl);
      
      if (!canConnect && !getWorkingStreams().includes(firstUrl)) {
        addDebugLog('⚠️ URL original não acessível - usando fallback');
        const workingStream = getWorkingStreams()[0];
        initReactPlayer(workingStream);
        return;
      }
      
      // Detectar melhor player para primeira URL
      const streamType = detectStreamType(firstUrl);
      addDebugLog(`🎯 Tipo detectado: ${streamType.type} (prioridade: ${streamType.priority})`);
      
      if (streamType.type === 'reactplayer') {
        initReactPlayer(firstUrl);
      } else {
        initializeHLS(firstUrl);
      }
    };

    initializeStream();

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [url, title]);

  // Handlers de eventos do vídeo
  const handlePlay = () => {
    setIsPlaying(true);
    setIsLoading(false);
    addDebugLog('▶️ Reprodução iniciada');
  };

  const handlePause = () => {
    setIsPlaying(false);
    addDebugLog('⏸️ Reprodução pausada');
  };

  const handleLoadStart = () => {
    setIsLoading(true);
    addDebugLog('⏳ Carregamento iniciado');
  };

  const handleCanPlay = () => {
    setIsLoading(false);
    setConnectionStatus('connected');
    addDebugLog('✅ Pronto para reproduzir');
  };

  const handleError = (e: any) => {
    const error = e.target?.error;
    const errorMessage = error?.message || 'Erro desconhecido no vídeo';
    addDebugLog(`❌ Erro do vídeo: ${errorMessage}`);
    
    setConnectionStatus('failed');
    tryNextStrategy();
  };

  const handleRetry = () => {
    addDebugLog('🔄 Reinicializando player');
    setCurrentStrategy(0);
    setError(null);
    setUseReactPlayer(false);
    
    if (streamUrls.length > 0) {
      const firstUrl = streamUrls[0];
      const streamType = detectStreamType(firstUrl);
      
      if (streamType.type === 'reactplayer') {
        initReactPlayer(firstUrl);
      } else {
        initializeHLS(firstUrl);
      }
    }
  };

  const forceReactPlayer = () => {
    addDebugLog('🎮 Forçando ReactPlayer');
    const bestUrl = streamUrls.find(url => ReactPlayer.canPlay(url)) || getWorkingStreams()[0];
    initReactPlayer(bestUrl);
  };

  const getStatusColor = () => {
    switch (connectionStatus) {
      case 'connected': return 'bg-green-500';
      case 'testing': return 'bg-yellow-500 animate-pulse';
      case 'failed': return 'bg-red-500';
      case 'fallback': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = () => {
    switch (connectionStatus) {
      case 'connected': return 'Conectado';
      case 'testing': return 'Testando...';
      case 'failed': return 'Reconectando...';
      case 'fallback': return 'Modo Demonstração';
      default: return 'Inicializando...';
    }
  };

  return (
    <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 rounded-lg w-full max-w-6xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          <div className="flex items-center space-x-4">
            <h2 className="text-white font-semibold text-lg">{title}</h2>
            
            {/* Status Indicator */}
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${getStatusColor()}`}></div>
              <span className="text-white text-sm">{getStatusText()}</span>
            </div>
            
            {/* Strategy Info */}
            <div className="text-xs text-gray-400">
              {streamUrls.length > 0 && (
                <>Estratégia {currentStrategy + 1}/{streamUrls.length}</>
              )}
            </div>
          </div>
          
          {onClose && (
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors p-1 cursor-pointer"
            >
              <i className="ri-close-line text-2xl"></i>
            </button>
          )}
        </div>

        {/* Player de vídeo */}
        <div className="relative bg-black">
          {useReactPlayer ? (
            <div className="w-full h-[60vh]">
              <ReactPlayer
                url={streamUrls[currentStrategy] || getWorkingStreams()[0]}
                controls
                playing={autoPlay}
                width="100%"
                height="100%"
                onReady={() => {
                  setConnectionStatus('connected');
                  setIsLoading(false);
                  setError(null);
                  addDebugLog('✅ ReactPlayer pronto');
                }}
                onPlay={handlePlay}
                onPause={handlePause}
                onError={() => {
                  addDebugLog('❌ ReactPlayer erro - tentando próxima estratégia');
                  tryNextStrategy();
                }}
                onBuffer={() => {
                  setIsLoading(true);
                  addDebugLog('⏳ ReactPlayer carregando...');
                }}
                onBufferEnd={() => {
                  setIsLoading(false);
                  addDebugLog('✅ ReactPlayer carregado');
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
            </div>
          ) : (
            <video
              ref={videoRef}
              className="w-full h-[60vh] object-contain"
              controls
              poster={poster}
              onPlay={handlePlay}
              onPause={handlePause}
              onLoadStart={handleLoadStart}
              onCanPlay={handleCanPlay}
              onError={handleError}
              crossOrigin="anonymous"
              playsInline
            >
              Seu navegador não suporta reprodução de vídeo.
            </video>
          )}

          {/* Loading overlay */}
          {isLoading && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <div className="text-white text-center">
                <div className="animate-spin w-8 h-8 border-2 border-white border-t-transparent rounded-full mx-auto mb-2"></div>
                <p>Carregando stream...</p>
                <p className="text-sm text-gray-300 mt-1">
                  {useReactPlayer ? 'ReactPlayer' : 'HLS.js'} • {getStatusText()}
                </p>
              </div>
            </div>
          )}

          {/* Player type indicator */}
          <div className="absolute top-4 right-4 bg-black/70 text-white px-3 py-1 rounded text-sm">
            {useReactPlayer ? '🎮 ReactPlayer' : '📺 HLS.js'} | {isPlaying ? '▶️' : '⏸️'}
          </div>
        </div>

        {/* URL info */}
        <div className="p-4 bg-gray-800 text-white">
          <p className="text-sm text-gray-400 truncate">
            <strong>Stream:</strong> {streamUrls[currentStrategy]?.substring(0, 80) || url}...
          </p>
          {connectionStatus === 'fallback' && (
            <p className="text-sm text-blue-400 mt-1">
              <i className="ri-information-line mr-1"></i>
              Usando conteúdo de demonstração - stream original não acessível
            </p>
          )}
        </div>

        {/* Error display */}
        {error && (
          <div className="p-4 bg-red-900/20 border border-red-500 text-red-400">
            <p className="font-semibold">❌ {connectionStatus === 'fallback' ? 'Aviso' : 'Erro'}:</p>
            <p className="text-sm">{error}</p>
            <div className="mt-3 space-x-2">
              <button
                onClick={() => window.open(url, '_blank')}
                className="bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                🌐 Testar URL Externa
              </button>
              <button
                onClick={handleRetry}
                className="bg-green-600 hover:bg-green-700 px-3 py-1 rounded text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                🔄 Tentar Novamente
              </button>
              {!useReactPlayer && (
                <button
                  onClick={forceReactPlayer}
                  className="bg-purple-600 hover:bg-purple-700 px-3 py-1 rounded text-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  🎮 Usar ReactPlayer
                </button>
              )}
            </div>
          </div>
        )}

        {/* Debug info */}
        <div className="p-4 bg-gray-800 text-gray-300 max-h-48 overflow-y-auto">
          <details className="cursor-pointer">
            <summary className="font-semibold text-sm mb-2">
              🔍 Diagnóstico Técnico ({debugInfo.length} eventos)
            </summary>
            <div className="space-y-1 max-h-32 overflow-y-auto">
              {debugInfo.slice(-10).map((log, index) => (
                <div key={index} className="text-xs font-mono bg-gray-900 p-1 rounded">
                  {log}
                </div>
              ))}
            </div>
          </details>
          
          <div className="mt-3 text-xs">
            <p className="font-semibold text-white mb-1">💡 Resolução de Problemas:</p>
            <ul className="list-disc list-inside ml-2 text-gray-400 space-y-1">
              <li><strong>Stream não encontrado:</strong> Verificar se a URL está correta e acessível</li>
              <li><strong>Formato não suportado:</strong> Tentar ReactPlayer ou converter arquivo</li>
              <li><strong>Erro CORS:</strong> Usar proxy ou abrir URL em nova aba</li>
              <li><strong>Codecs:</strong> Testar em navegador diferente (Safari para HLS)</li>
              <li><strong>Rede:</strong> Verificar conexão e firewall</li>
            </ul>
          </div>
          
          <div className="mt-2 p-2 bg-blue-900/20 rounded text-xs">
            <p className="text-blue-300 font-semibold">🛠️ Sistema Inteligente de Recuperação:</p>
            <p className="text-gray-400">
              • Testa automaticamente {streamUrls.length} estratégias diferentes<br/>
              • Detecta melhor player para cada tipo de stream<br/>  
              • Fallback automático para conteúdo de demonstração<br/>
              • Suporte para HLS, MP4, e players externos
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IPTVPlayer;
