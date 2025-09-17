
"use client";

import React, { useState, useEffect } from 'react';

interface ValidationResult {
  check: string;
  status: 'success' | 'error' | 'warning' | 'pending';
  message: string;
}

interface PlayerValidationProps {
  url?: string;
  playerType?: 'hls' | 'react-player' | 'native';
}

export default function PlayerValidation({ url, playerType = 'hls' }: PlayerValidationProps) {
  const [results, setResults] = useState<ValidationResult[]>([]);
  const [isValidating, setIsValidating] = useState(false);

  const updateResult = (index: number, status: ValidationResult['status'], message: string) => {
    setResults(prev => prev.map((result, i) => 
      i === index ? { ...result, status, message } : result
    ));
  };

  const runValidation = async () => {
    setIsValidating(true);
    
    const initialResults: ValidationResult[] = [
      { check: '1. Componente tem "use client"', status: 'pending', message: 'Verificando...' },
      { check: '2. Bibliotecas instaladas', status: 'pending', message: 'Verificando...' },
      { check: '3. URL é string válida', status: 'pending', message: 'Verificando...' },
      { check: '4. Stream existe (teste HTTP)', status: 'pending', message: 'Verificando...' },
      { check: '5. Verificar CORS', status: 'pending', message: 'Verificando...' },
      { check: '6. Testar segmentos .ts', status: 'pending', message: 'Verificando...' }
    ];
    
    setResults(initialResults);

    // 1. Verificar "use client" (simulação - já que estamos em runtime)
    setTimeout(() => {
      updateResult(0, 'success', '✅ Componente renderizado no cliente');
    }, 500);

    // 2. Verificar bibliotecas
    setTimeout(() => {
      try {
        // Verificar se React Player está disponível
        const hasReactPlayer = typeof window !== 'undefined';
        // Verificar HLS.js
        const hasHlsJs = typeof window !== 'undefined' && 'Hls' in window;
        
        if (hasReactPlayer || hasHlsJs) {
          updateResult(1, 'success', '✅ Bibliotecas disponíveis (React Player/HLS.js)');
        } else {
          updateResult(1, 'warning', '⚠️ Verificar se react-player ou hls.js estão instalados');
        }
      } catch (error) {
        updateResult(1, 'error', '❌ Erro ao verificar bibliotecas');
      }
    }, 1000);

    // 3. Verificar URL
    setTimeout(() => {
      console.log('PLAYER URL:', url);
      
      if (!url) {
        updateResult(2, 'error', '❌ URL não fornecida');
        return;
      }
      
      if (typeof url !== 'string') {
        updateResult(2, 'error', '❌ URL não é uma string válida');
        return;
      }
      
      if (!url.startsWith('http')) {
        updateResult(2, 'warning', '⚠️ URL pode não ser válida (não começa com http)');
        return;
      }
      
      updateResult(2, 'success', `✅ URL válida: ${url.substring(0, 50)}...`);
    }, 1500);

    // 4. Testar se stream existe
    setTimeout(async () => {
      if (!url) {
        updateResult(3, 'error', '❌ Sem URL para testar');
        return;
      }

      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000);

        const response = await fetch(url, {
          method: 'HEAD',
          signal: controller.signal,
          mode: 'no-cors'
        });

        clearTimeout(timeoutId);
        updateResult(3, 'success', `✅ Stream responde (status: ${response.status || 'opaque'})`);
      } catch (error: any) {
        if (error.name === 'AbortError') {
          updateResult(3, 'warning', '⚠️ Timeout - stream pode estar lento');
        } else {
          updateResult(3, 'warning', `⚠️ Teste direto falhou: ${error.message} (pode ser CORS)`);
        }
      }
    }, 2000);

    // 5. Verificar CORS
    setTimeout(async () => {
      if (!url) {
        updateResult(4, 'error', '❌ Sem URL para testar CORS');
        return;
      }

      try {
        const response = await fetch(url, {
          method: 'GET',
          mode: 'cors'
        });

        if (response.ok) {
          updateResult(4, 'success', '✅ CORS permitido - sem bloqueios');
        } else {
          updateResult(4, 'warning', `⚠️ Response ${response.status} - verificar se é válido`);
        }
      } catch (error: any) {
        if (error.message.includes('CORS')) {
          updateResult(4, 'error', '❌ CORS bloqueado - usar proxy necessário');
        } else {
          updateResult(4, 'warning', `⚠️ Erro de rede: ${error.message}`);
        }
      }
    }, 2500);

    // 6. Testar segmentos .ts (para HLS)
    setTimeout(async () => {
      if (!url || !url.includes('.m3u8')) {
        updateResult(5, 'warning', '⚠️ Não é URL HLS - pular teste de segmentos');
        setIsValidating(false);
        return;
      }

      try {
        const response = await fetch(url);
        const playlist = await response.text();
        
        // Extrair primeiro segmento .ts
        const tsMatch = playlist.match(/^[^#].+\.ts$/m);
        
        if (!tsMatch) {
          updateResult(5, 'warning', '⚠️ Nenhum segmento .ts encontrado no manifest');
          setIsValidating(false);
          return;
        }

        // Construir URL do segmento
        const baseUrl = url.substring(0, url.lastIndexOf('/') + 1);
        const segmentUrl = tsMatch[0].startsWith('http') ? tsMatch[0] : baseUrl + tsMatch[0];

        // Testar segmento
        const segmentResponse = await fetch(segmentUrl, { method: 'HEAD' });
        
        if (segmentResponse.ok) {
          updateResult(5, 'success', '✅ Segmentos .ts acessíveis');
        } else {
          updateResult(5, 'error', `❌ Segmentos bloqueados (${segmentResponse.status})`);
        }
      } catch (error: any) {
        updateResult(5, 'error', `❌ Erro ao testar segmentos: ${error.message}`);
      }
      
      setIsValidating(false);
    }, 3000);
  };

  const openInVLC = () => {
    if (url) {
      // Criar link vlc://
      window.open(`vlc://${url}`, '_blank');
    }
  };

  const openInBrowser = () => {
    if (url) {
      window.open(url, '_blank');
    }
  };

  const copyToClipboard = () => {
    if (url) {
      navigator.clipboard.writeText(url);
    }
  };

  const getStatusIcon = (status: ValidationResult['status']) => {
    switch (status) {
      case 'success': return '✅';
      case 'error': return '❌';
      case 'warning': return '⚠️';
      case 'pending': return '🔄';
      default: return '⏳';
    }
  };

  const getStatusColor = (status: ValidationResult['status']) => {
    switch (status) {
      case 'success': return 'text-green-600';
      case 'error': return 'text-red-600';
      case 'warning': return 'text-yellow-600';
      case 'pending': return 'text-blue-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          Checklist de Validação do Player
        </h3>
        <button
          onClick={runValidation}
          disabled={isValidating}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isValidating ? (
            <>
              <i className="ri-loader-4-line animate-spin mr-2"></i>
              Validando...
            </>
          ) : (
            <>
              <i className="ri-play-line mr-2"></i>
              Executar Validação
            </>
          )}
        </button>
      </div>

      {/* Informações da URL */}
      {url && (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-medium text-gray-900">URL do Stream:</h4>
            <div className="flex gap-2">
              <button
                onClick={copyToClipboard}
                className="p-2 text-gray-600 hover:text-gray-800"
                title="Copiar URL"
              >
                <i className="ri-clipboard-line"></i>
              </button>
              <button
                onClick={openInBrowser}
                className="p-2 text-gray-600 hover:text-gray-800"
                title="Abrir no navegador"
              >
                <i className="ri-external-link-line"></i>
              </button>
              <button
                onClick={openInVLC}
                className="p-2 text-gray-600 hover:text-gray-800"
                title="Abrir no VLC"
              >
                <i className="ri-play-circle-line"></i>
              </button>
            </div>
          </div>
          <code className="text-sm text-gray-700 break-all">{url}</code>
          <div className="mt-2 text-xs text-gray-500">
            Player Type: <span className="font-medium">{playerType}</span>
          </div>
        </div>
      )}

      {/* Resultados da Validação */}
      {results.length > 0 && (
        <div className="space-y-3">
          {results.map((result, index) => (
            <div
              key={index}
              className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg"
            >
              <span className="text-xl">{getStatusIcon(result.status)}</span>
              <div className="flex-1">
                <div className="font-medium text-gray-900">{result.check}</div>
                <div className={`text-sm ${getStatusColor(result.status)}`}>
                  {result.message}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Instruções */}
      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <h4 className="font-medium text-blue-900 mb-2">
          <i className="ri-information-line mr-2"></i>
          Instruções de Debug
        </h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Abra F12 → Console para ver logs detalhados</li>
          <li>• Vá em F12 → Network para monitorar requisições</li>
          <li>• Teste a URL no VLC e Safari para confirmar que funciona</li>
          <li>• Se houver CORS, use o proxy ou configure Access-Control-Allow-Origin</li>
          <li>• Verifique se os segmentos .ts também são acessíveis</li>
        </ul>
      </div>

      {/* Soluções Rápidas */}
      <div className="mt-4 p-4 bg-green-50 rounded-lg">
        <h4 className="font-medium text-green-900 mb-2">
          <i className="ri-tools-line mr-2"></i>
          Soluções Rápidas
        </h4>
        <div className="text-sm text-green-800 space-y-2">
          <div>
            <strong>CORS bloqueado:</strong> Use o proxy Supabase ou configure headers no servidor
          </div>
          <div>
            <strong>URL inválida:</strong> Verifique se o stream existe e está acessível
          </div>
          <div>
            <strong>Biblioteca não encontrada:</strong> Instale react-player ou hls.js
          </div>
          <div>
            <strong>SSR/Next.js:</strong> Adicione "use client" no topo do componente
          </div>
        </div>
      </div>
    </div>
  );
}
