
"use client";

import React, { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';

interface HlsDebugPlayerProps {
  url?: string;
  title?: string;
}

const HlsDebugPlayer: React.FC<HlsDebugPlayerProps> = ({ 
  url = '', 
  title = 'HLS Debug Player' 
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const [logs, setLogs] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [useProxy, setUseProxy] = useState(false);
  const [stats, setStats] = useState({
    levels: 0,
    fragments: 0,
    currentLevel: -1,
    bufferLength: 0
  });

  // Função para criar URL do proxy
  const createProxyUrl = (originalUrl: string) => {
    const supabaseUrl = import.meta.env.VITE_PUBLIC_SUPABASE_URL;
    return `${supabaseUrl}/functions/v1/proxy-stream?url=${encodeURIComponent(originalUrl)}`;
  };

  const addLog = (message: string, type: 'info' | 'error' | 'warn' = 'info') => {
    const timestamp = new Date().toLocaleTimeString();
    const logMessage = `[${timestamp}] ${type.toUpperCase()}: ${message}`;
    console.log(logMessage);
    setLogs(prev => [...prev.slice(-19), logMessage]);
  };

  const testDirectUrl = async () => {
    if (!url) return;
    
    addLog(`Testando URL direta: ${url}`);
    try {
      const response = await fetch(url, { method: 'HEAD' });
      addLog(`Resposta direta: ${response.status} ${response.statusText}`, response.ok ? 'info' : 'error');
      return response.ok;
    } catch (error) {
      addLog(`Erro no teste direto: ${error}`, 'error');
      return false;
    }
  };

  const testProxyUrl = async () => {
    if (!url) return;
    
    const proxyUrl = createProxyUrl(url);
    addLog(`Testando URL via proxy: ${proxyUrl}`);
    try {
      const response = await fetch(proxyUrl, { method: 'HEAD' });
      addLog(`Resposta proxy: ${response.status} ${response.statusText}`, response.ok ? 'info' : 'error');
      return response.ok;
    } catch (error) {
      addLog(`Erro no teste proxy: ${error}`, 'error');
      return false;
    }
  };

  useEffect(() => {
    if (!url) {
      addLog('URL não fornecida', 'warn');
      return;
    }

    const video = videoRef.current;
    if (!video) {
      addLog('Elemento video não encontrado', 'error');
      return;
    }

    // Limpar HLS anterior
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    setError(null);
    const finalUrl = useProxy ? createProxyUrl(url) : url;
    
    addLog(`Iniciando HLS com URL: ${finalUrl}`);
    addLog(`Modo: ${useProxy ? 'PROXY' : 'DIRETO'}`);

    if (Hls.isSupported()) {
      const hls = new Hls({
        debug: true,
        enableWorker: true,
        lowLatencyMode: true,
        maxBufferLength: 30,
        maxMaxBufferLength: 600,
        xhrSetup: (xhr: XMLHttpRequest, url: string) => {
          addLog(`XHR Request: ${url}`);
          xhr.withCredentials = false;
        }
      });

      hlsRef.current = hls;
      hls.attachMedia(video);

      // Event listeners
      hls.on(Hls.Events.MEDIA_ATTACHED, () => {
        addLog('✅ Mídia anexada');
        hls.loadSource(finalUrl);
      });

      hls.on(Hls.Events.MANIFEST_PARSED, (event, data) => {
        addLog(`✅ Manifest parseado: ${data.levels.length} níveis`);
        setStats(prev => ({ ...prev, levels: data.levels.length }));
        
        data.levels.forEach((level, index) => {
          addLog(`   Nível ${index}: ${level.width}x${level.height} @ ${level.bitrate}kbps`);
        });
      });

      hls.on(Hls.Events.LEVEL_SWITCHED, (event, data) => {
        addLog(`🔄 Mudança de qualidade: nível ${data.level}`);
        setStats(prev => ({ ...prev, currentLevel: data.level }));
      });

      hls.on(Hls.Events.LEVEL_LOADED, (event, data) => {
        addLog(`📋 Playlist carregada: nível ${data.level}, ${data.details.fragments.length} fragmentos`);
        setStats(prev => ({ ...prev, fragments: data.details.fragments.length }));
      });

      hls.on(Hls.Events.FRAG_LOADING, (event, data) => {
        addLog(`⬇️ Carregando fragmento: ${data.frag.sn} (${data.frag.url})`);
      });

      hls.on(Hls.Events.FRAG_LOADED, (event, data) => {
        addLog(`✅ Fragmento carregado: ${data.frag.sn} em ${data.stats.loading.end - data.stats.loading.start}ms`);
      });

      hls.on(Hls.Events.BUFFER_APPENDED, (event, data) => {
        addLog(`📦 Buffer atualizado: ${data.ranges.length} ranges`);
      });

      hls.on(Hls.Events.ERROR, (event, data) => {
        addLog(`❌ ERRO HLS: ${data.type} - ${data.details}`, 'error');
        
        if (data.fatal) {
          addLog(`💀 ERRO FATAL: ${data.details}`, 'error');
          
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              addLog('🌐 Erro de rede - tentando recuperar', 'warn');
              if (!useProxy) {
                addLog('🔄 Tentando usar proxy automaticamente', 'info');
                setUseProxy(true);
                return;
              }
              setError('Erro de rede fatal - verifique a URL ou CORS');
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              addLog('📺 Erro de mídia - tentando recuperar', 'warn');
              hls.recoverMediaError();
              break;
            default:
              setError(`Erro fatal: ${data.details}`);
              break;
          }
        }
      });

      // Update buffer stats
      const updateStats = () => {
        if (video && hls) {
          try {
            const bufferLength = video.buffered.length > 0 
              ? video.buffered.end(video.buffered.length - 1) - video.currentTime 
              : 0;
            setStats(prev => ({ ...prev, bufferLength }));
          } catch (e) {
            // Ignore buffer errors
          }
        }
      };

      const interval = setInterval(updateStats, 1000);

      return () => {
        clearInterval(interval);
        if (hlsRef.current) {
          hlsRef.current.destroy();
          hlsRef.current = null;
        }
      };

    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      addLog('🍎 Usando suporte nativo Safari para HLS');
      video.src = finalUrl;
    } else {
      const errorMsg = 'HLS não suportado neste navegador';
      addLog(errorMsg, 'error');
      setError(errorMsg);
    }
  }, [url, useProxy]);

  return (
    <div className="w-full bg-gray-900 text-white rounded-lg overflow-hidden">
      {/* Header */}
      <div className="bg-gray-800 p-4 border-b border-gray-700">
        <h3 className="text-lg font-bold text-blue-400">{title}</h3>
        <p className="text-sm text-gray-400 truncate">URL: {url || 'Não fornecida'}</p>
      </div>

      {/* Video Player */}
      <div className="relative">
        <video
          ref={videoRef}
          className="w-full h-[300px] bg-black object-contain"
          controls
          crossOrigin="anonymous"
          playsInline
        />
        
        {/* Stats Overlay */}
        <div className="absolute top-2 right-2 bg-black/80 p-2 rounded text-xs">
          <div>Níveis: {stats.levels}</div>
          <div>Atual: {stats.currentLevel >= 0 ? stats.currentLevel : 'Auto'}</div>
          <div>Fragmentos: {stats.fragments}</div>
          <div>Buffer: {stats.bufferLength.toFixed(1)}s</div>
          <div className="text-yellow-400">{useProxy ? '🔄 Proxy' : '🔗 Direto'}</div>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="p-4 bg-red-900/30 border border-red-500">
          <h4 className="font-bold text-red-400">❌ Erro:</h4>
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Controls */}
      <div className="p-4 bg-gray-800 border-t border-gray-700">
        <div className="flex flex-wrap gap-2 mb-4">
          <button
            onClick={() => setUseProxy(!useProxy)}
            className={`px-3 py-1 rounded text-sm transition-colors ${
              useProxy 
                ? 'bg-yellow-600 hover:bg-yellow-700' 
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {useProxy ? '🔗 Usar Direto' : '🔄 Usar Proxy'}
          </button>
          
          <button
            onClick={testDirectUrl}
            className="bg-green-600 hover:bg-green-700 px-3 py-1 rounded text-sm transition-colors"
          >
            🌐 Testar URL Direta
          </button>
          
          <button
            onClick={testProxyUrl}
            className="bg-purple-600 hover:bg-purple-700 px-3 py-1 rounded text-sm transition-colors"
          >
            🔄 Testar Proxy
          </button>
          
          <button
            onClick={() => window.open(url, '_blank')}
            className="bg-orange-600 hover:bg-orange-700 px-3 py-1 rounded text-sm transition-colors"
          >
            🔗 Abrir no Navegador
          </button>
          
          <button
            onClick={() => setLogs([])}
            className="bg-gray-600 hover:bg-gray-700 px-3 py-1 rounded text-sm transition-colors"
          >
            🗑️ Limpar Logs
          </button>
        </div>

        {/* Debug Logs */}
        <div className="bg-black rounded p-3">
          <h4 className="font-bold text-green-400 mb-2">📋 Debug Logs ({logs.length}/20):</h4>
          <div className="max-h-48 overflow-y-auto space-y-1">
            {logs.length === 0 ? (
              <div className="text-gray-500 italic">Nenhum log ainda...</div>
            ) : (
              logs.map((log, index) => (
                <div 
                  key={index} 
                  className={`text-xs font-mono ${
                    log.includes('ERROR') ? 'text-red-400' :
                    log.includes('WARN') ? 'text-yellow-400' :
                    log.includes('✅') ? 'text-green-400' :
                    'text-gray-300'
                  }`}
                >
                  {log}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-4 text-xs text-gray-400">
          <h5 className="font-bold text-blue-400 mb-1">💡 Como usar:</h5>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li>Use F12 → Console para ver logs detalhados do HLS.js</li>
            <li>Vá em F12 → Network para monitorar requisições .m3u8 e .ts</li>
            <li>Se der erro CORS, clique "Usar Proxy"</li>
            <li>Teste a URL diretamente no Safari/VLC se não funcionar</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default HlsDebugPlayer;
