import { useState } from 'react';
import { useM3UParser } from '../../hooks/useM3UParser';
import { Channel } from '../../types/iptv';
import Button from '../base/Button';

interface M3UImporterProps {
  onChannelsImported: (channels: Channel[], sourceUrl?: string) => void;
  onClose: () => void;
  isOpen: boolean;
  existingPlaylists: string[];
  onPlaylistSelected: (url: string) => void;
}

export default function M3UImporter({ 
  onChannelsImported, 
  onClose, 
  isOpen, 
  existingPlaylists,
  onPlaylistSelected 
}: M3UImporterProps) {
  const [importMode, setImportMode] = useState<'url' | 'file' | 'text'>('url');
  const [urlInput, setUrlInput] = useState('');
  const [textInput, setTextInput] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [presetUrls] = useState([
    {
      name: 'MyFilmes (DNS Configurado)',
      url: 'http://myfilmes.fun:80/get.php?username=testeapp&password=10203040&type=m3u_plus&output=ts',
      description: '🔐 Servidor DNS configurado - testeapp',
      credentials: {
        server: 'http://myfilmes.fun:80',
        username: 'testeapp',
        password: '10203040'
      }
    },
    {
      name: 'IPTV Brasil HD',
      url: 'https://raw.githubusercontent.com/IPTV-Brasil/IPTV-Brasil/main/IPTV-Brasil.m3u',
      description: 'Canais brasileiros em HD funcionais'
    },
    {
      name: 'Free IPTV Global',
      url: 'https://iptv-org.github.io/iptv/countries/br.m3u',
      description: 'Lista mundial gratuita - Brasil'
    },
    {
      name: 'TV Online Brasil',
      url: 'https://raw.githubusercontent.com/free-iptv/free-iptv/master/playlist/brazil.m3u8',
      description: 'Canais gratuitos brasileiros'
    },
    {
      name: 'Lista Aberta BR',
      url: 'https://raw.githubusercontent.com/juniorsilvacc/iptv-brasil/main/canais-abertos.m3u',
      description: 'Canais abertos brasileiros testados'
    },
    {
      name: 'IPTV World Sports',
      url: 'https://raw.githubusercontent.com/iptv-org/iptv/master/streams/br_sport.m3u',
      description: 'Canais de esportes funcionais'
    },
    {
      name: 'News Channels BR',
      url: 'https://raw.githubusercontent.com/iptv-org/iptv/master/streams/br_news.m3u',
      description: 'Canais de notícias brasileiros'
    }
  ]);
  
  const { parseFromURL, parseFromFile, parseM3U, isLoading, error, progress } = useM3UParser();

  const handleImport = async () => {
    let channels: Channel[] = [];
    let sourceUrl: string | undefined;

    try {
      switch (importMode) {
        case 'url':
          if (!urlInput.trim()) {
            alert('Por favor, insira uma URL válida');
            return;
          }
          sourceUrl = urlInput.trim();
          channels = await parseFromURL(sourceUrl);
          break;
          
        case 'file':
          if (!selectedFile) {
            alert('Por favor, selecione um arquivo M3U');
            return;
          }
          channels = await parseFromFile(selectedFile);
          sourceUrl = `file://${selectedFile.name}`;
          break;
          
        case 'text':
          if (!textInput.trim()) {
            alert('Por favor, cole o conteúdo M3U');
            return;
          }
          channels = await parseM3U(textInput.trim());
          sourceUrl = 'manual-input';
          break;
      }

      if (channels.length > 0) {
        onChannelsImported(channels, sourceUrl);
        handleReset();
        onClose();
        
        // Mostrar estatísticas detalhadas
        const categories = [...new Set(channels.map(ch => ch.category))];
        const hlsStreams = channels.filter(ch => ch.url.includes('.m3u8')).length;
        
        alert(`✅ Importação concluída com sucesso!
        
📊 Estatísticas:
• ${channels.length} canais importados
• ${categories.length} categorias encontradas
• ${hlsStreams} streams HLS detectados
• ${channels.length - hlsStreams} streams diretos

🎯 Principais categorias: ${categories.slice(0, 3).join(', ')}`);
      } else if (!error) {
        alert('⚠️ Nenhum canal foi encontrado no arquivo M3U. Tente uma lista diferente.');
      }
    } catch (err) {
      console.error('Erro na importação:', err);
      alert('❌ Erro ao importar a lista M3U. Verifique a conexão e tente novamente.');
    }
  };

  const handleReset = () => {
    setUrlInput('');
    setTextInput('');
    setSelectedFile(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const validExtensions = ['.m3u', '.m3u8'];
      const validMimeTypes = ['audio/x-mpegurl', 'application/x-mpegurl', 'text/plain'];
      
      if (validExtensions.some(ext => file.name.toLowerCase().endsWith(ext)) || 
          validMimeTypes.includes(file.type)) {
        setSelectedFile(file);
      } else {
        alert('Por favor, selecione um arquivo M3U válido (.m3u ou .m3u8)');
        e.target.value = '';
      }
    }
  };

  const handlePresetUrl = (url: string) => {
    setUrlInput(url);
    setImportMode('url');
  };

  const handleQuickLoad = async (url: string) => {
    setUrlInput(url);
    setImportMode('url');
    
    // Auto-importar após 500ms
    setTimeout(() => {
      handleImport();
    }, 500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-2xl font-bold text-white">Gerenciar Playlists M3U/M3U8</h2>
              <p className="text-gray-400 text-sm mt-1">Importe listas IPTV funcionais e testadas</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors cursor-pointer"
            >
              <i className="ri-close-line text-2xl"></i>
            </button>
          </div>

          {/* Existing Playlists */}
          {existingPlaylists.length > 0 && (
            <div className="mb-8 p-4 bg-gray-800/50 rounded-lg">
              <h3 className="text-lg font-semibold text-white mb-3 flex items-center">
                <i className="ri-playlist-line mr-2"></i>
                Playlists Carregadas ({existingPlaylists.length})
              </h3>
              <div className="space-y-2">
                {existingPlaylists.map((playlist, index) => (
                  <div key={index} className="flex items-center justify-between bg-gray-700/30 rounded-lg p-3">
                    <div className="flex items-center space-x-3">
                      <i className="ri-tv-line text-green-400"></i>
                      <span className="text-gray-300 font-mono text-sm">{playlist}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => onPlaylistSelected(playlist)}
                        className="text-blue-400 hover:text-blue-300 cursor-pointer text-xs"
                      >
                        <i className="ri-refresh-line mr-1"></i>
                        Recarregar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick Load Section - Updated with working URLs */}
          <div className="mb-6 p-4 bg-gradient-to-r from-green-900/20 to-blue-900/20 border border-green-500/30 rounded-lg">
            <h3 className="text-green-300 font-medium mb-3 flex items-center">
              <i className="ri-flashlight-line mr-2"></i>
              Listas Funcionais Testadas ✅
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {presetUrls.map((preset, index) => (
                <button
                  key={index}
                  onClick={() => handleQuickLoad(preset.url)}
                  disabled={isLoading}
                  className={`text-left p-3 rounded-lg transition-colors cursor-pointer group disabled:opacity-50 disabled:cursor-not-allowed ${
                    preset.credentials 
                      ? 'bg-purple-900/30 hover:bg-purple-900/50 border border-purple-500/30' 
                      : 'bg-green-900/30 hover:bg-green-900/50'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className={`font-medium text-sm flex items-center ${
                        preset.credentials ? 'text-purple-200' : 'text-green-200'
                      }`}>
                        {preset.name}
                        {preset.credentials ? (
                          <i className="ri-vip-crown-line text-purple-400 ml-2 text-xs"></i>
                        ) : (
                          <i className="ri-check-line text-green-400 ml-2 text-xs"></i>
                        )}
                      </h4>
                      <p className={`text-xs mt-1 ${
                        preset.credentials ? 'text-purple-400/70' : 'text-green-400/70'
                      }`}>
                        {preset.description}
                      </p>
                      {preset.credentials && (
                        <div className="mt-2 text-xs text-purple-300/60 font-mono">
                          <div>Server: {preset.credentials.server}</div>
                          <div>User: {preset.credentials.username}</div>
                          <div>Pass: {preset.credentials.password}</div>
                        </div>
                      )}
                    </div>
                    <i className={`opacity-0 group-hover:opacity-100 transition-opacity ${
                      preset.credentials ? 'ri-download-line text-purple-400' : 'ri-download-line text-green-400'
                    }`}></i>
                  </div>
                </button>
              ))}
            </div>
            <div className="mt-3 p-2 bg-green-900/20 rounded text-xs text-green-400/70">
              <i className="ri-information-line mr-1"></i>
              A primeira opção usa suas credenciais DNS configuradas. As outras são listas públicas testadas.
            </div>
          </div>

          {/* Mode Selection */}
          <div className="mb-6">
            <div className="flex space-x-1 bg-gray-800 rounded-lg p-1">
              <button
                onClick={() => setImportMode('url')}
                className={`flex-1 px-4 py-2 rounded-md transition-colors cursor-pointer whitespace-nowrap text-sm ${
                  importMode === 'url' 
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white' 
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <i className="ri-link mr-2"></i>
                URL Online
              </button>
              <button
                onClick={() => setImportMode('file')}
                className={`flex-1 px-4 py-2 rounded-md transition-colors cursor-pointer whitespace-nowrap text-sm ${
                  importMode === 'file' 
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white' 
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <i className="ri-file-line mr-2"></i>
                Arquivo Local
              </button>
              <button
                onClick={() => setImportMode('text')}
                className={`flex-1 px-4 py-2 rounded-md transition-colors cursor-pointer whitespace-nowrap text-sm ${
                  importMode === 'text' 
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white' 
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <i className="ri-file-text-line mr-2"></i>
                Texto/Código
              </button>
            </div>
          </div>

          {/* Import Content */}
          <div className="mb-6">
            {importMode === 'url' && (
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-3">
                  URL da Lista M3U/M3U8
                </label>
                <div className="space-y-4">
                  <input
                    type="url"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="https://exemplo.com/lista.m3u"
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                  
                  {/* Preset URLs como botões */}
                  <div className="grid grid-cols-1 gap-2">
                    <p className="text-xs text-gray-400 mb-2">Ou clique em uma das URLs testadas:</p>
                    {presetUrls.map((preset, index) => (
                      <button
                        key={index}
                        onClick={() => handlePresetUrl(preset.url)}
                        className="text-left p-3 bg-blue-900/20 hover:bg-blue-900/30 rounded-lg transition-colors cursor-pointer group"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-blue-300 text-sm font-medium flex items-center">
                              {preset.name}
                              <i className="ri-check-line text-green-400 ml-2 text-xs"></i>
                            </span>
                            <p className="text-blue-400/70 text-xs mt-1">{preset.url}</p>
                          </div>
                          <i className="ri-arrow-right-line text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity"></i>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {importMode === 'file' && (
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-3">
                  Upload de Arquivo M3U/M3U8
                </label>
                <div className="border-2 border-dashed border-gray-700 rounded-lg p-8 text-center hover:border-gray-600 transition-colors">
                  <input
                    type="file"
                    accept=".m3u,.m3u8,audio/x-mpegurl,application/x-mpegurl,text/plain"
                    onChange={handleFileChange}
                    className="hidden"
                    id="file-input"
                  />
                  <label
                    htmlFor="file-input"
                    className="cursor-pointer block"
                  >
                    <i className="ri-upload-cloud-line text-5xl text-gray-400 mb-3"></i>
                    <p className="text-gray-300 mb-2 text-lg">
                      {selectedFile ? selectedFile.name : 'Clique para selecionar arquivo'}
                    </p>
                    <p className="text-sm text-gray-400">
                      Formatos suportados: .m3u, .m3u8
                    </p>
                    <p className="text-xs text-gray-500 mt-2">
                      Tamanho máximo: 10MB
                    </p>
                  </label>
                </div>
              </div>
            )}

            {importMode === 'text' && (
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-3">
                  Código M3U/M3U8
                </label>
                <textarea
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  placeholder="#EXTM3U&#10;#EXTINF:-1 tvg-logo=&quot;logo.png&quot; group-title=&quot;Categoria&quot;,Canal Exemplo&#10;http://exemplo.com/stream.m3u8"
                  rows={12}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent font-mono text-sm"
                />
                <p className="text-xs text-gray-400 mt-2">
                  Cole o conteúdo completo do arquivo M3U. Deve começar com #EXTM3U
                </p>
              </div>
            )}
          </div>

          {/* Progress Bar */}
          {isLoading && (
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-300">Processando playlist...</span>
                <span className="text-sm text-purple-400">{progress}%</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-purple-600 to-indigo-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>
          )}

          {/* Error Display */}
          {error && (
            <div className="mb-6 p-4 bg-red-900/30 border border-red-500/50 rounded-lg">
              <div className="flex items-start">
                <i className="ri-error-warning-line text-red-400 text-xl mr-3 mt-0.5"></i>
                <div>
                  <p className="text-red-300 font-medium">Erro na importação</p>
                  <p className="text-red-400 text-sm mt-1">{error}</p>
                  <div className="mt-3 space-y-1 text-red-400/70 text-xs">
                    <p>• Tente uma das listas testadas acima</p>
                    <p>• Verifique se a URL está acessível</p>
                    <p>• Confirme se o arquivo está no formato M3U correto</p>
                    <p>• Use o servidor proxy local se disponível</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Features Info */}
          <div className="mb-6 p-4 bg-gray-800/50 rounded-lg">
            <h3 className="text-gray-300 font-medium mb-3 flex items-center">
              <i className="ri-information-line mr-2"></i>
              Funcionalidades Avançadas
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="space-y-2 text-gray-400">
                <div className="flex items-center">
                  <i className="ri-check-line text-green-400 mr-2"></i>
                  HLS Streams (.m3u8) com hls.js
                </div>
                <div className="flex items-center">
                  <i className="ri-check-line text-green-400 mr-2"></i>
                  Múltiplas qualidades automáticas
                </div>
                <div className="flex items-center">
                  <i className="ri-check-line text-green-400 mr-2"></i>
                  Busca e filtros avançados
                </div>
                <div className="flex items-center">
                  <i className="ri-check-line text-green-400 mr-2"></i>
                  Fallback para múltiplos proxies
                </div>
              </div>
              <div className="space-y-2 text-gray-400">
                <div className="flex items-center">
                  <i className="ri-check-line text-green-400 mr-2"></i>
                  Categorização inteligente
                </div>
                <div className="flex items-center">
                  <i className="ri-check-line text-green-400 mr-2"></i>
                  Player fullscreen responsivo
                </div>
                <div className="flex items-center">
                  <i className="ri-check-line text-green-400 mr-2"></i>
                  Controles de teclado completos
                </div>
                <div className="flex items-center">
                  <i className="ri-check-line text-green-400 mr-2"></i>
                  Recovery automático de erros
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3">
            <Button
              variant="ghost"
              onClick={onClose}
              disabled={isLoading}
            >
              <i className="ri-close-line mr-2"></i>
              Fechar
            </Button>
            <Button
              variant="ghost"
              onClick={handleReset}
              disabled={isLoading}
            >
              <i className="ri-refresh-line mr-2"></i>
              Limpar
            </Button>
            <button
              onClick={handleImport}
              disabled={isLoading || (
                (importMode === 'url' && !urlInput.trim()) ||
                (importMode === 'file' && !selectedFile) ||
                (importMode === 'text' && !textInput.trim())
              )}
              className="bg-gradient-to-r from-green-600 to-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:from-green-700 hover:to-blue-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center whitespace-nowrap"
            >
              {isLoading ? (
                <>
                  <i className="ri-loader-line animate-spin mr-2"></i>
                  Importando... {progress}%
                </>
              ) : (
                <>
                  <i className="ri-download-line mr-2"></i>
                  Importar Playlist
                </>
              )}
            </button>
          </div>

          {/* Security Notice */}
          <div className="mt-4 p-3 bg-yellow-900/20 border border-yellow-500/30 rounded-lg">
            <p className="text-xs text-yellow-400/70 flex items-center">
              <i className="ri-shield-line mr-2"></i>
              Use apenas listas M3U legais e que você tem permissão para acessar. Este player é apenas para conteúdo autorizado.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
