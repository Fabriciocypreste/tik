
"use client";

import React, { useState, useCallback } from 'react';
import ReactPlayer from 'react-player';
import Hls from 'hls.js';

interface StreamTest {
  url: string;
  status: 'pending' | 'testing' | 'success' | 'failed';
  error?: string;
  playerType?: 'hls' | 'reactplayer' | 'html5' | 'unsupported';
  responseTime?: number;
  details?: string;
}

interface StreamCompatibilityCheckerProps {
  onClose?: () => void;
}

export const StreamCompatibilityChecker: React.FC<StreamCompatibilityCheckerProps> = ({ onClose }) => {
  const [testUrl, setTestUrl] = useState('');
  const [testResults, setTestResults] = useState<StreamTest[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [browserInfo, setBrowserInfo] = useState<any>(null);

  // Detectar informações do navegador
  React.useEffect(() => {
    const getBrowserInfo = () => {
      const ua = navigator.userAgent;
      const info = {
        browser: '',
        version: '',
        os: '',
        hlsSupported: Hls.isSupported(),
        nativeHlsSupported: false,
        reactPlayerReady: !!ReactPlayer,
        codecs: {
          h264: false,
          vp9: false,
          av1: false,
          hls: false
        }
      };

      // Detectar navegador
      if (ua.includes('Chrome')) {
        info.browser = 'Chrome';
        info.version = ua.match(/Chrome\/(\d+)/)?.[1] || '';
      } else if (ua.includes('Firefox')) {
        info.browser = 'Firefox'; 
        info.version = ua.match(/Firefox\/(\d+)/)?.[1] || '';
      } else if (ua.includes('Safari')) {
        info.browser = 'Safari';
        info.version = ua.match(/Version\/(\d+)/)?.[1] || '';
      } else if (ua.includes('Edge')) {
        info.browser = 'Edge';
        info.version = ua.match(/Edge\/(\d+)/)?.[1] || '';
      }

      // Detectar OS
      if (ua.includes('Windows')) info.os = 'Windows';
      else if (ua.includes('Mac')) info.os = 'macOS';
      else if (ua.includes('Linux')) info.os = 'Linux';
      else if (ua.includes('Android')) info.os = 'Android';
      else if (ua.includes('iOS')) info.os = 'iOS';

      // Testar suporte a codecs
      const video = document.createElement('video');
      info.codecs.h264 = video.canPlayType('video/mp4; codecs="avc1.42E01E"') !== '';
      info.codecs.vp9 = video.canPlayType('video/webm; codecs="vp9"') !== '';
      info.codecs.av1 = video.canPlayType('video/mp4; codecs="av01.0.05M.08"') !== '';
      info.codecs.hls = video.canPlayType('application/vnd.apple.mpegurl') !== '';
      info.nativeHlsSupported = info.codecs.hls;

      return info;
    };

    setBrowserInfo(getBrowserInfo());
  }, []);

  // URLs de teste padrão
  const getTestUrls = useCallback(() => {
    const urls = [testUrl];
    
    // Se não forneceu URL personalizada, usar URLs de teste
    if (!testUrl.trim()) {
      urls.push(
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        'https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8',
        'https://bitdash-a.akamaihd.net/content/sintel/hls/playlist.m3u8',
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4'
      );
    }
    
    return urls.filter(url => url.trim());
  }, [testUrl]);

  // Função para testar uma URL
  const testStreamUrl = async (url: string): Promise<StreamTest> => {
    const startTime = Date.now();
    const result: StreamTest = {
      url,
      status: 'testing',
      responseTime: 0
    };

    try {
      // 1. Teste de conectividade básica
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      
      try {
        const response = await fetch(url, {
          method: 'HEAD',
          signal: controller.signal,
          mode: 'cors',
          cache: 'no-cache'
        });
        
        clearTimeout(timeoutId);
        result.responseTime = Date.now() - startTime;
        
        if (!response.ok && response.status !== 206) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        // 2. Detectar tipo de conteúdo
        const contentType = response.headers.get('content-type') || '';
        const urlLower = url.toLowerCase();
        
        let playerType: StreamTest['playerType'] = 'unsupported';
        let details = `Content-Type: ${contentType}`;
        
        if (ReactPlayer.canPlay(url)) {
          playerType = 'reactplayer';
          details += ' • ReactPlayer compatível';
        } else if (urlLower.includes('.m3u8') || contentType.includes('mpegurl')) {
          if (Hls.isSupported()) {
            playerType = 'hls';
            details += ' • HLS.js suportado';
          } else if (browserInfo?.nativeHlsSupported) {
            playerType = 'html5';
            details += ' • HLS nativo (Safari)';
          } else {
            throw new Error('HLS não suportado neste navegador');
          }
        } else if (urlLower.includes('.mp4') || urlLower.includes('.webm') || contentType.includes('video/')) {
          playerType = 'html5';
          details += ' • HTML5 Video suportado';
        }
        
        // 3. Teste prático de reprodução
        await testActualPlayback(url, playerType);
        
        return {
          ...result,
          status: 'success',
          playerType,
          details
        };
        
      } catch (fetchError: any) {
        clearTimeout(timeoutId);
        
        if (fetchError.name === 'AbortError') {
          throw new Error('Timeout na conexão (10s)');
        }
        
        // Se fetch falhou, tentar com ReactPlayer
        if (ReactPlayer.canPlay(url)) {
          return {
            ...result,
            status: 'success',
            playerType: 'reactplayer',
            details: 'Conectividade falhou, mas ReactPlayer pode tentar',
            responseTime: Date.now() - startTime
          };
        }
        
        throw fetchError;
      }
      
    } catch (error: any) {
      return {
        ...result,
        status: 'failed',
        error: error.message || 'Erro desconhecido',
        responseTime: Date.now() - startTime,
        details: `Falha após ${result.responseTime}ms`
      };
    }
  };

  // Teste prático de reprodução
  const testActualPlayback = (url: string, playerType: StreamTest['playerType']): Promise<void> => {
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Timeout no teste de reprodução'));
      }, 5000);

      if (playerType === 'hls' && Hls.isSupported()) {
        const video = document.createElement('video');
        const hls = new Hls();
        
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          clearTimeout(timeout);
          hls.destroy();
          resolve();
        });
        
        hls.on(Hls.Events.ERROR, (event, data) => {
          clearTimeout(timeout);
          hls.destroy();
          if (data.fatal) {
            reject(new Error(`HLS Error: ${data.details}`));
          } else {
            resolve(); // Erro não fatal, considerar sucesso
          }
        });
        
        hls.loadSource(url);
        hls.attachMedia(video);
        
      } else if (playerType === 'html5') {
        const video = document.createElement('video');
        
        video.addEventListener('loadedmetadata', () => {
          clearTimeout(timeout);
          resolve();
        });
        
        video.addEventListener('error', () => {
          clearTimeout(timeout);
          reject(new Error(`HTML5 Video Error: ${video.error?.message}`));
        });
        
        video.src = url;
        video.load();
        
      } else {
        // ReactPlayer ou outros - resolver imediatamente
        clearTimeout(timeout);
        resolve();
      }
    });
  };

  // Executar testes
  const runTests = async () => {
    const urls = getTestUrls();
    if (urls.length === 0) return;

    setIsRunning(true);
    const results: StreamTest[] = urls.map(url => ({
      url,
      status: 'pending'
    }));
    setTestResults(results);

    for (let i = 0; i < urls.length; i++) {
      const url = urls[i];
      
      // Atualizar status para "testing"
      setTestResults(prev => prev.map((result, index) => 
        index === i ? { ...result, status: 'testing' } : result
      ));

      // Executar teste
      const testResult = await testStreamUrl(url);
      
      // Atualizar resultado
      setTestResults(prev => prev.map((result, index) => 
        index === i ? testResult : result
      ));
      
      // Pequena pausa entre testes
      if (i < urls.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }

    setIsRunning(false);
  };

  const getStatusIcon = (status: StreamTest['status']) => {
    switch (status) {
      case 'pending': return '⏳';
      case 'testing': return '🔄';
      case 'success': return '✅';
      case 'failed': return '❌';
      default: return '❓';
    }
  };

  const getPlayerTypeColor = (playerType?: StreamTest['playerType']) => {
    switch (playerType) {
      case 'hls': return 'text-blue-400';
      case 'reactplayer': return 'text-green-400';
      case 'html5': return 'text-purple-400';
      case 'unsupported': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getPlayerTypeName = (playerType?: StreamTest['playerType']) => {
    switch (playerType) {
      case 'hls': return 'HLS.js';
      case 'reactplayer': return 'ReactPlayer';
      case 'html5': return 'HTML5 Video';
      case 'unsupported': return 'Não Suportado';
      default: return '-';
    }
  };

  return (
    <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 rounded-lg w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <div>
            <h2 className="text-white text-xl font-semibold">🔍 Diagnóstico de Compatibilidade IPTV</h2>
            <p className="text-gray-400 text-sm mt-1">Teste e resolva problemas de reprodução de streams</p>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors p-2"
            >
              <i className="ri-close-line text-2xl"></i>
            </button>
          )}
        </div>

        <div className="p-6 max-h-[calc(90vh-200px)] overflow-y-auto">
          {/* Informações do Navegador */}
          {browserInfo && (
            <div className="bg-gray-800 rounded-lg p-4 mb-6">
              <h3 className="text-white font-semibold mb-3">🌐 Informações do Sistema</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-300 text-sm">
                    <strong>Navegador:</strong> {browserInfo.browser} {browserInfo.version} ({browserInfo.os})
                  </p>
                  <p className="text-gray-300 text-sm">
                    <strong>HLS.js:</strong> {browserInfo.hlsSupported ? '✅ Suportado' : '❌ Não Suportado'}
                  </p>
                  <p className="text-gray-300 text-sm">
                    <strong>HLS Nativo:</strong> {browserInfo.nativeHlsSupported ? '✅ Suportado' : '❌ Não Suportado'}
                  </p>
                </div>
                <div>
                  <p className="text-gray-300 text-sm">
                    <strong>Codecs:</strong>
                  </p>
                  <ul className="text-xs text-gray-400 ml-4">
                    <li>H.264: {browserInfo.codecs.h264 ? '✅' : '❌'}</li>
                    <li>VP9: {browserInfo.codecs.vp9 ? '✅' : '❌'}</li>
                    <li>AV1: {browserInfo.codecs.av1 ? '✅' : '❌'}</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Input de URL */}
          <div className="bg-gray-800 rounded-lg p-4 mb-6">
            <h3 className="text-white font-semibold mb-3">🔗 Testar URL Personalizada</h3>
            <div className="flex space-x-3">
              <input
                type="url"
                value={testUrl}
                onChange={(e) => setTestUrl(e.target.value)}
                placeholder="Cole aqui a URL do stream para testar (deixe vazio para testar URLs padrão)"
                className="flex-1 bg-gray-700 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <button
                onClick={runTests}
                disabled={isRunning}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white px-6 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                {isRunning ? '🔄 Testando...' : '🚀 Testar'}
              </button>
            </div>
            <p className="text-gray-400 text-xs mt-2">
              💡 Deixe vazio para testar URLs de demonstração conhecidas
            </p>
          </div>

          {/* Resultados dos Testes */}
          {testResults.length > 0 && (
            <div className="bg-gray-800 rounded-lg p-4">
              <h3 className="text-white font-semibold mb-4">📊 Resultados dos Testes</h3>
              <div className="space-y-3">
                {testResults.map((result, index) => (
                  <div key={index} className="bg-gray-700 rounded-lg p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center space-x-3">
                        <span className="text-2xl">{getStatusIcon(result.status)}</span>
                        <div>
                          <p className="text-white text-sm font-medium truncate max-w-md">
                            {result.url}
                          </p>
                          {result.details && (
                            <p className="text-gray-400 text-xs">{result.details}</p>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`text-sm font-medium ${getPlayerTypeColor(result.playerType)}`}>
                          {getPlayerTypeName(result.playerType)}
                        </div>
                        {result.responseTime !== undefined && (
                          <div className="text-xs text-gray-400">
                            {result.responseTime}ms
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {result.error && (
                      <div className="bg-red-900/20 border border-red-600 rounded px-3 py-2 mt-2">
                        <p className="text-red-400 text-sm">❌ {result.error}</p>
                      </div>
                    )}
                    
                    {result.status === 'success' && (
                      <div className="bg-green-900/20 border border-green-600 rounded px-3 py-2 mt-2">
                        <p className="text-green-400 text-sm">
                          ✅ Stream compatível • Usar {getPlayerTypeName(result.playerType)}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Dicas de Resolução */}
          <div className="bg-yellow-900/20 border border-yellow-600 rounded-lg p-4 mt-6">
            <h3 className="text-yellow-400 font-semibold mb-3">💡 Dicas para Resolver Problemas</h3>
            <div className="space-y-2 text-sm text-gray-300">
              <div>
                <strong className="text-yellow-400">Stream não encontrado:</strong>
                <ul className="list-disc list-inside ml-4 text-gray-400">
                  <li>Verificar se a URL está correta e acessível</li>
                  <li>Testar a URL diretamente no navegador</li>
                  <li>Verificar se o servidor está online</li>
                </ul>
              </div>
              <div>
                <strong className="text-yellow-400">Formato não suportado:</strong>
                <ul className="list-disc list-inside ml-4 text-gray-400">
                  <li>Usar ReactPlayer para URLs não padrão</li>
                  <li>Testar em navegador diferente (Safari para HLS)</li>
                  <li>Converter o arquivo para formato compatível</li>
                </ul>
              </div>
              <div>
                <strong className="text-yellow-400">Problemas de CORS:</strong>
                <ul className="list-disc list-inside ml-4 text-gray-400">
                  <li>Usar proxy ou servidor intermediário</li>
                  <li>Configurar cabeçalhos CORS no servidor</li>
                  <li>Testar com extensão CORS desabilitada</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StreamCompatibilityChecker;
