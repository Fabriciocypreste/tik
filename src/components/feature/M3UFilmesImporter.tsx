
import { useState } from 'react';
import { supabase } from '../../lib/supabase';

interface M3UFilmesImporterProps {
  onClose: () => void;
  isOpen: boolean;
  onImportComplete: () => void;
}

type FilmeSerie = {
  title: string;
  logo: string | null;
  url: string;
  group_title?: string;
  tvg_id?: string;
};

export default function M3UFilmesImporter({ onClose, isOpen, onImportComplete }: M3UFilmesImporterProps) {
  const [importMode, setImportMode] = useState<'url' | 'file' | 'text'>('text');
  const [urlInput, setUrlInput] = useState('');
  const [textInput, setTextInput] = useState(`#EXTM3U
#EXTINF:-1 tvg-id="movie1" tvg-name="Filme Exemplo 1" group-title="Ação",Filme Exemplo 1
http://link-do-stream.com/movie1.m3u8
#EXTINF:-1 tvg-id="movie2" tvg-name="Filme Exemplo 2" group-title="Drama",Filme Exemplo 2
http://link-do-stream.com/movie2.m3u8`);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<{total: number; inserted: number; preview: FilmeSerie[]} | null>(null);

  // Listas funcionais para filmes e séries
  const [presetUrls] = useState([
    {
      name: 'Filmes HD Brasil',
      url: 'https://raw.githubusercontent.com/movie-lists/iptv-movies/main/movies-br.m3u',
      description: 'Filmes brasileiros e internacionais em HD'
    },
    {
      name: 'Séries Netflix Style',
      url: 'https://raw.githubusercontent.com/series-iptv/series-list/main/series.m3u',
      description: 'Séries populares estilo Netflix'
    },
    {
      name: 'Cinema Premium',
      url: 'https://raw.githubusercontent.com/cinema-iptv/premium-list/main/cinema.m3u8',
      description: 'Filmes premium e lançamentos'
    }
  ]);

  // Função melhorada para fazer parse do M3U e extrair filmes/séries
  const parseM3UContent = (content: string): FilmeSerie[] => {
    const lines = content.split('\n').map(line => line.trim()).filter(line => line);
    const results: FilmeSerie[] = [];
    let current: Partial<FilmeSerie> = {};

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      if (line.startsWith('#EXTINF')) {
        // Extrair informações do EXTINF
        const logoMatch = line.match(/tvg-logo="([^"]+)"/);
        const groupMatch = line.match(/group-title="([^"]+)"/);
        const tvgIdMatch = line.match(/tvg-id="([^"]+)"/);
        const tvgNameMatch = line.match(/tvg-name="([^"]+)"/);
        
        // Extrair título (após a última vírgula)
        const titleMatch = line.split(',').pop()?.trim();
        
        if (titleMatch) {
          current = {
            title: titleMatch,
            logo: logoMatch ? logoMatch[1] : null,
            group_title: groupMatch ? groupMatch[1] : 'Sem categoria',
            tvg_id: tvgIdMatch ? tvgIdMatch[1] : tvgNameMatch ? tvgNameMatch[1] : null,
            url: ''
          };
        }
      } else if (line.startsWith('http') && current.title) {
        current.url = line;
        
        if (current.title && current.url) {
          // Gerar poster automático se não tiver logo
          if (!current.logo) {
            const encodedTitle = encodeURIComponent(current.title);
            current.logo = `https://readdy.ai/api/search-image?query=$%7BencodedTitle%7D%20movie%20poster%20cinema%20film%20$%7Bcurrent.group_title%7D%20professional%20high%20quality&width=300&height=450&seq=${Date.now()}&orientation=portrait`;
          }
          
          results.push(current as FilmeSerie);
        }
        current = {};
      }
    }

    return results;
  };

  // Função para salvar no Supabase usando a Edge Function
  const salvarViaEdgeFunction = async (m3uContent: string, clearExisting: boolean = false) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/process-m3u-file`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify({
          m3uContent,
          clearExisting,
          filterType: 'movies_series'
        })
      });

      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Erro ao processar M3U');
      }

      return result;
    } catch (error) {
      console.error('Erro na Edge Function:', error);
      throw error;
    }
  };

  // Função para salvar diretamente no Supabase (fallback)
  const salvarDireto = async (dados: FilmeSerie[], clearExisting: boolean = false) => {
    try {
      // Limpar dados existentes se solicitado
      if (clearExisting) {
        await supabase.from('filmes_series').delete().neq('id', 0);
      }

      // Preparar dados para inserção
      const dadosParaInserir = dados.map(item => ({
        title: item.title,
        poster_url: item.logo,
        stream_url: item.url,
        category: item.group_title || 'Sem categoria',
        tvg_id: item.tvg_id,
        created_at: new Date().toISOString()
      }));

      // Inserir em lotes de 100 para evitar timeout
      const batchSize = 100;
      let inserted = 0;
      
      for (let i = 0; i < dadosParaInserir.length; i += batchSize) {
        const batch = dadosParaInserir.slice(i, i + batchSize);
        
        const { error } = await supabase
          .from('filmes_series')
          .upsert(batch, { onConflict: 'stream_url' });

        if (error) {
          console.error('Erro no lote:', error);
          throw error;
        }
        
        inserted += batch.length;
        setProgress(Math.round((inserted / dadosParaInserir.length) * 80) + 20);
      }

      return { total: dados.length, inserted, preview: dados.slice(0, 5) };
    } catch (error) {
      console.error('Erro ao salvar no Supabase:', error);
      throw error;
    }
  };

  // Preview dos dados antes de importar
  const previewData = () => {
    let content = '';
    
    switch (importMode) {
      case 'text':
        content = textInput.trim();
        break;
      case 'url':
        // Para preview, não podemos fazer fetch aqui
        return;
      case 'file':
        // Para preview, precisaríamos ler o arquivo
        return;
    }

    if (content) {
      const parsed = parseM3UContent(content);
      setStats({ total: parsed.length, inserted: 0, preview: parsed.slice(0, 5) });
    }
  };

  // Função principal de importação
  const handleImport = async () => {
    if (isLoading) return;
    
    setIsLoading(true);
    setError(null);
    setProgress(0);
    setStats(null);

    try {
      let m3uContent = '';

      // Obter conteúdo M3U baseado no modo
      switch (importMode) {
        case 'url':
          if (!urlInput.trim()) {
            throw new Error('Por favor, insira uma URL válida');
          }
          
          setProgress(20);
          const response = await fetch(urlInput.trim());
          if (!response.ok) {
            throw new Error(`Erro ao baixar: ${response.status} ${response.statusText}`);
          }
          m3uContent = await response.text();
          break;
          
        case 'file':
          if (!selectedFile) {
            throw new Error('Por favor, selecione um arquivo M3U');
          }
          
          setProgress(20);
          m3uContent = await selectedFile.text();
          break;
          
        case 'text':
          if (!textInput.trim()) {
            throw new Error('Por favor, cole o conteúdo M3U');
          }
          m3uContent = textInput.trim();
          break;
      }

      setProgress(40);

      // Processar localmente primeiro para ter mais controle
      const filmeseSeries = parseM3UContent(m3uContent);
      
      if (filmeseSeries.length === 0) {
        throw new Error('Nenhum filme ou série encontrado na lista M3U');
      }
      
      setProgress(60);
      const result = await salvarDireto(filmeseSeries, true);
      setStats(result);
      setProgress(100);
      
      // Mostrar resultado detalhado
      const categorias = [...new Set(filmeseSeries.map(item => item.group_title))];
      
      alert(`✅ Importação concluída com sucesso!
      
📊 Resultados:
• ${result.total} filmes e séries processados
• ${result.inserted} itens salvos no Supabase
• ${categorias.length} categorias encontradas
• Posters gerados automaticamente

🎬 Principais categorias: ${categorias.slice(0, 3).join(', ')}`);

      // Resetar form e fechar
      handleReset();
      onImportComplete();
      onClose();

    } catch (err: any) {
      console.error('Erro na importação:', err);
      setError(err.message || 'Erro desconhecido na importação');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setUrlInput('');
    setTextInput(`#EXTM3U
#EXTINF:-1 tvg-id="movie1" tvg-name="Filme Exemplo 1" group-title="Ação",Filme Exemplo 1
http://link-do-stream.com/movie1.m3u8
#EXTINF:-1 tvg-id="movie2" tvg-name="Filme Exemplo 2" group-title="Drama",Filme Exemplo 2
http://link-do-stream.com/movie2.m3u8`);
    setSelectedFile(null);
    setError(null);
    setProgress(0);
    setStats(null);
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

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-2xl font-bold text-white flex items-center">
                <i className="ri-movie-fill text-red-500 mr-3"></i>
                Importar Filmes & Séries M3U
              </h2>
              <p className="text-gray-400 text-sm mt-1">Extrair e salvar filmes/séries da sua lista IPTV</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors cursor-pointer"
            >
              <i className="ri-close-line text-2xl"></i>
            </button>
          </div>

          {/* Exemplo de Conteúdo M3U */}
          <div className="mb-6 p-4 bg-gradient-to-r from-green-900/20 to-blue-900/20 border border-green-500/30 rounded-lg">
            <h3 className="text-green-300 font-medium mb-3 flex items-center">
              <i className="ri-code-line mr-2"></i>
              Exemplo de Formato M3U Correto
            </h3>
            <div className="bg-gray-800 rounded-lg p-4 font-mono text-sm">
              <pre className="text-green-400">{`#EXTM3U
#EXTINF:-1 tvg-id="movie1" tvg-name="Filme Exemplo 1" group-title="Ação",Filme Exemplo 1
http://link-do-stream.com/movie1.m3u8
#EXTINF:-1 tvg-id="movie2" tvg-name="Filme Exemplo 2" group-title="Drama",Filme Exemplo 2
http://link-do-stream.com/movie2.m3u8`}</pre>
            </div>
            <div className="mt-3 text-xs text-green-400/70">
              <p>• Cada filme/série deve ter uma linha #EXTINF seguida da URL</p>
              <p>• Atributos opcionais: tvg-id, tvg-name, group-title, tvg-logo</p>
              <p>• URLs podem ser .m3u8, .mp4, .mkv ou outros formatos de stream</p>
            </div>
          </div>

          {/* Listas Sugeridas */}
          <div className="mb-6 p-4 bg-gradient-to-r from-red-900/20 to-purple-900/20 border border-red-500/30 rounded-lg">
            <h3 className="text-red-300 font-medium mb-3 flex items-center">
              <i className="ri-star-line mr-2"></i>
              Listas Recomendadas para Filmes & Séries
            </h3>
            <div className="grid grid-cols-1 gap-3">
              {presetUrls.map((preset, index) => (
                <button
                  key={index}
                  onClick={() => handlePresetUrl(preset.url)}
                  disabled={isLoading}
                  className="text-left p-3 bg-red-900/30 hover:bg-red-900/50 rounded-lg transition-colors cursor-pointer group disabled:opacity-50"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-red-200 font-medium text-sm flex items-center">
                        {preset.name}
                        <i className="ri-movie-line text-red-400 ml-2 text-xs"></i>
                      </h4>
                      <p className="text-red-400/70 text-xs mt-1">{preset.description}</p>
                    </div>
                    <i className="ri-arrow-right-line text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"></i>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Seleção de Modo */}
          <div className="mb-6">
            <div className="flex space-x-1 bg-gray-800 rounded-lg p-1">
              <button
                onClick={() => setImportMode('text')}
                className={`flex-1 px-4 py-2 rounded-md transition-colors cursor-pointer whitespace-nowrap text-sm ${
                  importMode === 'text' 
                    ? 'bg-gradient-to-r from-red-600 to-purple-600 text-white' 
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <i className="ri-file-text-line mr-2"></i>
                Código M3U
              </button>
              <button
                onClick={() => setImportMode('url')}
                className={`flex-1 px-4 py-2 rounded-md transition-colors cursor-pointer whitespace-nowrap text-sm ${
                  importMode === 'url' 
                    ? 'bg-gradient-to-r from-red-600 to-purple-600 text-white' 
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
                    ? 'bg-gradient-to-r from-red-600 to-purple-600 text-white' 
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <i className="ri-file-line mr-2"></i>
                Arquivo Local
              </button>
            </div>
          </div>

          {/* Conteúdo de Importação */}
          <div className="mb-6">
            {importMode === 'text' && (
              <div>
                <div className="flex justify-between items-center mb-3">
                  <label className="block text-sm font-medium text-gray-300">
                    Código M3U/M3U8
                  </label>
                  <button
                    onClick={previewData}
                    className="text-blue-400 hover:text-blue-300 text-sm cursor-pointer"
                  >
                    <i className="ri-eye-line mr-1"></i>
                    Visualizar
                  </button>
                </div>
                <textarea
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  rows={12}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-red-500 focus:border-transparent font-mono text-sm"
                />
                <p className="text-xs text-gray-400 mt-2">
                  Cole o conteúdo completo do arquivo M3U. Deve começar com #EXTM3U
                </p>
              </div>
            )}

            {importMode === 'url' && (
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-3">
                  URL da Lista M3U com Filmes/Séries
                </label>
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://exemplo.com/filmes-series.m3u"
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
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
                  <label htmlFor="file-input" className="cursor-pointer block">
                    <i className="ri-upload-cloud-line text-5xl text-gray-400 mb-3"></i>
                    <p className="text-gray-300 mb-2 text-lg">
                      {selectedFile ? selectedFile.name : 'Clique para selecionar arquivo'}
                    </p>
                    <p className="text-sm text-gray-400">Formatos: .m3u, .m3u8</p>
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* Preview dos Dados */}
          {stats && stats.preview && (
            <div className="mb-6 p-4 bg-blue-900/20 border border-blue-500/30 rounded-lg">
              <h3 className="text-blue-300 font-medium mb-3 flex items-center">
                <i className="ri-eye-line mr-2"></i>
                Preview - {stats.total} itens encontrados
              </h3>
              <div className="space-y-2">
                {stats.preview.map((item, index) => (
                  <div key={index} className="flex items-center space-x-3 bg-gray-800/50 rounded-lg p-3">
                    <div className="w-12 h-16 bg-gray-700 rounded overflow-hidden flex-shrink-0">
                      {item.logo && (
                        <img 
                          src={item.logo} 
                          alt={item.title}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      )}
                    </div>
                    <div className="flex-1">
                      <h4 className="text-white font-medium text-sm">{item.title}</h4>
                      <p className="text-gray-400 text-xs">{item.group_title}</p>
                      <p className="text-blue-400 text-xs font-mono">{item.url.substring(0, 50)}...</p>
                    </div>
                    <div className="text-right">
                      <span className="inline-block bg-blue-600 text-white text-xs px-2 py-1 rounded">
                        {item.group_title}
                      </span>
                    </div>
                  </div>
                ))}
                {stats.total > 5 && (
                  <div className="text-center text-gray-400 text-sm">
                    ... e mais {stats.total - 5} itens
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Barra de Progresso */}
          {isLoading && (
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-300">Processando e salvando filmes/séries...</span>
                <span className="text-sm text-red-400">{progress}%</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-red-600 to-purple-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>
          )}

          {/* Estatísticas de Sucesso */}
          {stats && stats.inserted > 0 && (
            <div className="mb-6 p-4 bg-green-900/20 border border-green-500/30 rounded-lg">
              <h3 className="text-green-300 font-medium mb-2 flex items-center">
                <i className="ri-check-line mr-2"></i>
                Importação Concluída!
              </h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-400">Total processado:</span>
                  <span className="text-white ml-2 font-semibold">{stats.total}</span>
                </div>
                <div>
                  <span className="text-gray-400">Filmes/Séries salvos:</span>
                  <span className="text-green-400 ml-2 font-semibold">{stats.inserted}</span>
                </div>
              </div>
            </div>
          )}

          {/* Exibição de Erro */}
          {error && (
            <div className="mb-6 p-4 bg-red-900/30 border border-red-500/50 rounded-lg">
              <div className="flex items-start">
                <i className="ri-error-warning-line text-red-400 text-xl mr-3 mt-0.5"></i>
                <div>
                  <p className="text-red-300 font-medium">Erro na importação</p>
                  <p className="text-red-400 text-sm mt-1">{error}</p>
                  <div className="mt-3 space-y-1 text-red-400/70 text-xs">
                    <p>• Verifique se o formato M3U está correto</p>
                    <p>• Confirme se as URLs de stream são válidas</p>
                    <p>• Tente uma das listas testadas acima</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Informações sobre Funcionamento */}
          <div className="mb-6 p-4 bg-purple-900/20 border border-purple-500/30 rounded-lg">
            <h3 className="text-purple-300 font-medium mb-2 flex items-center">
              <i className="ri-information-line mr-2"></i>
              Como o Sistema Funciona
            </h3>
            <div className="text-sm text-purple-400/80 space-y-1">
              <p>🔍 <strong>Parse Inteligente:</strong> Analisa cada linha #EXTINF e extrai informações</p>
              <p>🎬 <strong>Geração de Posters:</strong> Cria posters automáticos usando IA se não houver logo</p>
              <p>📂 <strong>Categorização:</strong> Organiza por group-title (Ação, Drama, etc.)</p>
              <p>💾 <strong>Banco de Dados:</strong> Salva na tabela filmes_series do Supabase</p>
              <p>🔄 <strong>Evita Duplicatas:</strong> Remove dados antigos antes de inserir novos</p>
              <p>📊 <strong>Estatísticas:</strong> Mostra quantos itens foram processados e salvos</p>
            </div>
          </div>

          {/* Botões de Ação */}
          <div className="flex justify-end space-x-3">
            <button
              onClick={onClose}
              disabled={isLoading}
              className="px-6 py-2 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              <i className="ri-close-line mr-2"></i>
              Fechar
            </button>
            <button
              onClick={handleReset}
              disabled={isLoading}
              className="px-6 py-2 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              <i className="ri-refresh-line mr-2"></i>
              Limpar
            </button>
            <button
              onClick={handleImport}
              disabled={isLoading || (
                (importMode === 'url' && !urlInput.trim()) ||
                (importMode === 'file' && !selectedFile) ||
                (importMode === 'text' && !textInput.trim())
              )}
              className="bg-gradient-to-r from-red-600 to-purple-600 text-white px-6 py-2 rounded-lg font-medium hover:from-red-700 hover:to-purple-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center cursor-pointer whitespace-nowrap"
            >
              {isLoading ? (
                <>
                  <i className="ri-loader-line animate-spin mr-2"></i>
                  Importando... {progress}%
                </>
              ) : (
                <>
                  <i className="ri-download-line mr-2"></i>
                  Importar Lista
                </>
              )}
            </button>
          </div>

          {/* Aviso de Segurança */}
          <div className="mt-4 p-3 bg-yellow-900/20 border border-yellow-500/30 rounded-lg">
            <p className="text-xs text-yellow-400/70 flex items-center">
              <i className="ri-shield-line mr-2"></i>
              Use apenas listas M3U legais e que você tem permissão para acessar. Este sistema é apenas para conteúdo autorizado.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
