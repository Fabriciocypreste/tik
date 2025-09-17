
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import M3UFilmesImporter from "../../components/feature/M3UFilmesImporter";
import { IPTVPlayer } from "../../components/feature/IPTVPlayer";

type FilmeSerie = {
  id: number;
  title: string;
  logo: string | null;
  url: string;
  category: string | null;
  created_at?: string;
};

const FilmesSeriesPage: React.FC = () => {
  const [itens, setItens] = useState<FilmeSerie[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isMobile, setIsMobile] = useState(false);
  const [showImporter, setShowImporter] = useState(false);
  const [selectedItem, setSelectedItem] = useState<FilmeSerie | null>(null);
  const [showPlayer, setShowPlayer] = useState(false);
  const [error, setError] = useState<string>("");
  const navigate = useNavigate();

  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const carregar = async () => {
    try {
      setLoading(true);
      setError("");
      
      console.log("🔍 Buscando filmes/séries no banco de dados...");
      
      // Primeiro tentar buscar na tabela filmes_series
      let { data: filmesData, error: filmesError } = await supabase
        .from("filmes_series")
        .select("*")
        .order("title", { ascending: true });

      console.log("📊 Dados filmes_series:", { count: filmesData?.length || 0, error: filmesError });

      // Se não encontrou na tabela filmes_series, buscar na tabela iptv_channels
      if (!filmesData || filmesData.length === 0) {
        console.log("🔍 Buscando na tabela iptv_channels...");
        
        let { data: iptvData, error: iptvError } = await supabase
          .from("iptv_channels")
          .select("*")
          .or("category.ilike.%filme%,category.ilike.%movie%,category.ilike.%cinema%,name.ilike.%filme%")
          .order("name", { ascending: true });

        console.log("📊 Dados iptv_channels:", { count: iptvData?.length || 0, error: iptvError });

        if (iptvError) {
          console.error("❌ Erro ao carregar canais IPTV:", iptvError);
        } else if (iptvData && iptvData.length > 0) {
          // Converter dados IPTV para formato esperado
          const filmesConvertidos = iptvData.map(canal => ({
            id: canal.id,
            title: canal.name,
            logo: canal.logo,
            url: canal.url,
            category: canal.category,
            created_at: canal.created_at
          }));
          
          setItens(filmesConvertidos);
          
          // Extrair categorias únicas
          const uniqueCategories = [...new Set(filmesConvertidos.map(item => item.category).filter(Boolean))];
          setCategories(uniqueCategories);
          
          console.log("✅ Filmes carregados da tabela iptv_channels:", filmesConvertidos.length);
          setLoading(false);
          return;
        }
      } else {
        // Dados encontrados na tabela filmes_series
        setItens(filmesData);
        
        // Extrair categorias únicas
        const uniqueCategories = [...new Set(filmesData.map(item => item.category).filter(Boolean))];
        setCategories(uniqueCategories);
        
        console.log("✅ Filmes carregados da tabela filmes_series:", filmesData.length);
        setLoading(false);
        return;
      }

      // Se chegou aqui, não encontrou dados em nenhuma tabela
      if (filmesError) {
        console.error("❌ Erro ao carregar filmes/séries:", filmesError);
        setError(`Erro ao acessar dados: ${filmesError.message}`);
      } else {
        console.log("⚠️ Nenhum filme/série encontrado nas tabelas");
        setError("Nenhum filme/série encontrado. Importe uma lista M3U primeiro.");
      }

    } catch (error) {
      console.error("❌ Erro inesperado:", error);
      setError("Erro inesperado ao carregar dados. Verifique sua conexão.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregar();
  }, []);

  const handleImportComplete = () => {
    console.log("🔄 Recarregando dados após importação...");
    // Recarregar dados após importação
    carregar();
  };

  // Filtrar itens baseado na busca e categoria
  const itensFiltrados = itens.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const abrirStream = (item: FilmeSerie) => {
    console.log("▶️ Abrindo stream:", item.title, "->", item.url);
    setSelectedItem(item);
    setShowPlayer(true);
  };

  const fecharPlayer = () => {
    setShowPlayer(false);
    setSelectedItem(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-red-600 border-t-transparent rounded-full animate-spin mb-4 mx-auto"></div>
          <p className="text-white text-xl">Carregando catálogo...</p>
          <p className="text-gray-400 text-sm mt-2">Verificando tabelas do banco de dados...</p>
        </div>
      </div>
    );
  }

  // Mostrar mensagem de erro se houver
  if (error && itens.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 flex items-center justify-center">
        <div className="text-center max-w-lg mx-auto p-8">
          <i className="ri-alert-line text-6xl text-red-500 mb-4"></i>
          <h3 className="text-2xl font-bold text-white mb-4">Problema ao Carregar Filmes</h3>
          <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-4 mb-6">
            <p className="text-red-400 text-sm">{error}</p>
          </div>
          
          <div className="space-y-4">
            <button
              onClick={() => setShowImporter(true)}
              className="w-full bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center justify-center"
            >
              <i className="ri-download-line mr-2"></i>
              Importar Lista M3U de Filmes
            </button>
            
            <button
              onClick={() => carregar()}
              className="w-full bg-gray-700 hover:bg-gray-600 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center justify-center"
            >
              <i className="ri-refresh-line mr-2"></i>
              Tentar Novamente
            </button>
            
            <button
              onClick={() => navigate('/channels')}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center justify-center"
            >
              <i className="ri-tv-line mr-2"></i>
              Ir para Canais IPTV
            </button>
          </div>
          
          <div className="mt-6 text-left">
            <h4 className="text-white font-semibold mb-2">💡 Como resolver:</h4>
            <ul className="text-gray-400 text-sm space-y-1">
              <li>• Importe uma lista M3U que contenha filmes</li>
              <li>• Verifique se há dados na seção Canais</li>
              <li>• Certifique-se que sua lista M3U tem categorias de "filmes"</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  if (isMobile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white">
        {/* Status Bar */}
        <div className="flex justify-between items-center px-4 py-2 text-white text-sm font-medium">
          <span>9:41 AM</span>
          <div className="flex items-center space-x-1">
            <i className="ri-signal-wifi-line text-base"></i>
            <i className="ri-battery-2-line text-base"></i>
          </div>
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800">
          <div className="flex items-center space-x-3">
            <button onClick={() => navigate('/')} className="p-2 hover:bg-white/10 rounded-lg">
              <i className="ri-arrow-left-line text-xl text-white"></i>
            </button>
            <h1 className="text-xl font-bold text-white">Filmes & Séries</h1>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowImporter(true)}
              className="p-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
            >
              <i className="ri-download-line text-white text-sm"></i>
            </button>
            <div className="text-red-500 text-sm font-semibold">
              {itensFiltrados.length}
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="px-4 py-4">
          <div className="relative">
            <i className="ri-search-line absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
            <input
              type="text"
              placeholder="Buscar filmes e séries..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-gray-800 text-white pl-10 pr-4 py-3 rounded-xl border border-gray-700 focus:border-red-500 focus:outline-none text-sm"
            />
          </div>
          
          {/* Filtro de categoria */}
          {categories.length > 0 && (
            <div className="mt-3">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full bg-gray-800 text-white px-3 py-2 rounded-lg border border-gray-700 focus:border-red-500 focus:outline-none text-sm pr-8"
              >
                <option value="">Todas as categorias</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Content */}
        {itensFiltrados.length === 0 && itens.length > 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <i className="ri-search-line text-6xl text-gray-600 mb-4"></i>
            <h3 className="text-xl font-semibold text-gray-300 mb-2">
              Nenhum resultado encontrado
            </h3>
            <p className="text-gray-500 text-center px-8 mb-6">
              Tente buscar com outros termos ou remova os filtros
            </p>
            <button
              onClick={() => {
                setSearchTerm("");
                setSelectedCategory("");
              }}
              className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center"
            >
              <i className="ri-close-line mr-2"></i>
              Limpar Filtros
            </button>
          </div>
        ) : itensFiltrados.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <i className="ri-movie-line text-6xl text-gray-600 mb-4"></i>
            <h3 className="text-xl font-semibold text-gray-300 mb-2">
              Catálogo vazio
            </h3>
            <p className="text-gray-500 text-center px-8 mb-6">
              Importe uma lista M3U para adicionar filmes e séries
            </p>
            <button
              onClick={() => setShowImporter(true)}
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center"
            >
              <i className="ri-download-line mr-2"></i>
              Importar Lista M3U
            </button>
          </div>
        ) : (
          <div className="px-4 pb-20">
            <div className="grid grid-cols-2 gap-4">
              {itensFiltrados.map(item => (
                <div 
                  key={item.id} 
                  className="group cursor-pointer"
                  onClick={() => abrirStream(item)}
                >
                  <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-gray-800">
                    <img
                      src={item.logo || `https://readdy.ai/api/search-image?query=movie%20poster%20$%7Bitem.title%7D%20cinema%20film%20professional&width=300&height=450&seq=${item.id}&orientation=portrait`}
                      alt={item.title}
                      className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-110"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = `https://readdy.ai/api/search-image?query=movie%20poster%20cinema%20film%20placeholder%20dark&width=300&height=450&seq=default&orientation=portrait`;
                      }}
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors duration-300">
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <div className="w-12 h-12 bg-red-600/90 rounded-full flex items-center justify-center">
                          <i className="ri-play-fill text-white text-xl"></i>
                        </div>
                      </div>
                    </div>
                    
                    {/* Badge de categoria */}
                    {item.category && (
                      <div className="absolute top-2 left-2">
                        <span className="bg-blue-600/90 text-white px-2 py-1 rounded text-xs font-semibold">
                          {item.category}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="mt-2">
                    <h3 className="text-white text-sm font-medium line-clamp-2 leading-tight">
                      {item.title}
                    </h3>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Bottom Navigation */}
        <nav className="fixed bottom-0 left-0 right-0 bg-black/95 backdrop-blur-sm border-t border-gray-800">
          <div className="flex items-center justify-around py-2">
            <button 
              onClick={() => navigate('/')}
              className="flex flex-col items-center space-y-1 p-2 rounded-lg transition-all duration-300 text-gray-400 hover:text-red-500"
            >
              <i className="ri-home-5-line text-xl"></i>
              <span className="text-xs font-medium">Início</span>
            </button>
            
            <button 
              onClick={() => navigate('/channels')}
              className="flex flex-col items-center space-y-1 p-2 rounded-lg transition-all duration-300 text-gray-400 hover:text-red-500"
            >
              <i className="ri-tv-line text-xl"></i>
              <span className="text-xs font-medium">TV</span>
            </button>
            
            <button className="flex flex-col items-center space-y-1 p-2 rounded-lg transition-all duration-300 text-red-500">
              <i className="ri-movie-fill text-xl"></i>
              <span className="text-xs font-medium">Catálogo</span>
            </button>
            
            <button 
              onClick={() => navigate('/settings')}
              className="flex flex-col items-center space-y-1 p-2 rounded-lg transition-all duration-300 text-gray-400 hover:text-red-500"
            >
              <i className="ri-settings-line text-xl"></i>
              <span className="text-xs font-medium">Config</span>
            </button>
          </div>
        </nav>

        {/* M3U Importer Modal */}
        <M3UFilmesImporter
          isOpen={showImporter}
          onClose={() => setShowImporter(false)}
          onImportComplete={handleImportComplete}
        />

        {/* Player HLS */}
        {showPlayer && selectedItem && (
          <IPTVPlayer
            url={selectedItem.url}
            title={selectedItem.title}
            poster={selectedItem.logo || undefined}
            onClose={fecharPlayer}
          />
        )}
      </div>
    );
  }

  // Desktop Version
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white">
      {/* Header */}
      <div className="flex items-center justify-between px-8 py-6 border-b border-gray-800">
        <div className="flex items-center space-x-6">
          <button onClick={() => navigate('/')} className="p-2 hover:bg-white/10 rounded-lg transition-colors">
            <i className="ri-arrow-left-line text-2xl text-white"></i>
          </button>
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center">
              <i className="ri-movie-fill text-red-500 mr-3"></i>
              Filmes & Séries
            </h1>
            <p className="text-gray-400 mt-1">Catálogo completo com reprodução HLS otimizada</p>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setShowImporter(true)}
            className="bg-gradient-to-r from-red-600 to-purple-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-red-700 hover:to-purple-700 transition-all duration-200 flex items-center"
          >
            <i className="ri-download-line mr-2"></i>
            Importar Lista M3U
          </button>
          <div className="text-right">
            <div className="text-2xl font-bold text-red-500">{itensFiltrados.length}</div>
            <div className="text-sm text-gray-400">itens disponíveis</div>
          </div>
        </div>
      </div>

      {/* Search and Stats */}
      <div className="px-8 py-6">
        <div className="max-w-4xl">
          {/* Search Bar */}
          <div className="relative mb-8">
            <i className="ri-search-line absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-xl"></i>
            <input
              type="text"
              placeholder="Buscar filmes e séries..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-gray-800/50 text-white pl-12 pr-6 py-4 rounded-xl border border-gray-700 focus:border-red-500 focus:outline-none text-lg backdrop-blur-sm"
            />
            
            {/* Filtro de categoria */}
            {categories.length > 0 && (
              <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-red-500 focus:outline-none text-sm pr-8"
                >
                  <option value="">Todas</option>
                  {categories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-gradient-to-br from-red-600/20 to-red-600/10 rounded-xl p-6 border border-red-500/30">
              <div className="flex items-center">
                <i className="ri-movie-fill text-red-500 text-3xl mr-4"></i>
                <div>
                  <div className="text-2xl font-bold text-white">{itens.length}</div>
                  <div className="text-sm text-gray-300">Total de Itens</div>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-blue-600/20 to-blue-600/10 rounded-xl p-6 border border-blue-500/30">
              <div className="flex items-center">
                <i className="ri-search-line text-blue-500 text-3xl mr-4"></i>
                <div>
                  <div className="text-2xl font-bold text-white">{itensFiltrados.length}</div>
                  <div className="text-sm text-gray-300">Resultados</div>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-green-600/20 to-green-600/10 rounded-xl p-6 border border-green-500/30">
              <div className="flex items-center">
                <i className="ri-play-circle-line text-green-500 text-3xl mr-4"></i>
                <div>
                  <div className="text-2xl font-bold text-white">HLS.js</div>
                  <div className="text-sm text-gray-300">Player</div>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-purple-600/20 to-purple-600/10 rounded-xl p-6 border border-purple-500/30">
              <div className="flex items-center">
                <i className="ri-folder-line text-purple-500 text-3xl mr-4"></i>
                <div>
                  <div className="text-2xl font-bold text-white">{categories.length}</div>
                  <div className="text-sm text-gray-300">Categorias</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content Grid */}
      <div className="px-8 pb-12">
        {itensFiltrados.length === 0 && itens.length > 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <i className="ri-search-line text-8xl text-gray-600 mb-6"></i>
            <h3 className="text-2xl font-semibold text-gray-300 mb-4">
              Nenhum resultado encontrado
            </h3>
            <p className="text-gray-500 text-lg text-center max-w-md mb-8">
              Tente buscar com outros termos ou remova os filtros
            </p>
            <button
              onClick={() => {
                setSearchTerm("");
                setSelectedCategory("");
              }}
              className="bg-gray-700 hover:bg-gray-600 text-white px-8 py-4 rounded-lg font-semibold transition-all duration-200 flex items-center text-lg"
            >
              <i className="ri-close-line mr-3 text-xl"></i>
              Limpar Filtros
            </button>
          </div>
        ) : itensFiltrados.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <i className="ri-movie-line text-8xl text-gray-600 mb-6"></i>
            <h3 className="text-2xl font-semibold text-gray-300 mb-4">
              Catálogo vazio
            </h3>
            <p className="text-gray-500 text-lg text-center max-w-md mb-8">
              Importe uma lista M3U para adicionar filmes e séries ao catálogo
            </p>
            <button
              onClick={() => setShowImporter(true)}
              className="bg-gradient-to-r from-red-600 to-purple-600 text-white px-8 py-4 rounded-lg font-semibold transition-all duration-200 hover:from-red-700 hover:to-purple-700 flex items-center text-lg"
            >
              <i className="ri-download-line mr-3 text-xl"></i>
              Importar Lista M3U
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-6">
            {itensFiltrados.map(item => (
              <div 
                key={item.id} 
                className="group cursor-pointer"
                onClick={() => abrirStream(item)}
              >
                <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-gray-800">
                  <img
                    src={item.logo || `https://readdy.ai/api/search-image?query=movie%20poster%20$%7Bitem.title%7D%20cinema%20film%20professional%20high%20quality%20cinematic&width=300&height=450&seq=${item.id}&orientation=portrait`}
                    alt={item.title}
                    className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-110"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = `https://readdy.ai/api/search-image?query=movie%20poster%20cinema%20film%20placeholder%20dark%20professional&width=300&height=450&seq=default&orientation=portrait`;
                    }}
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors duration-300">
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <div className="w-16 h-16 bg-white/90 rounded-full flex items-center justify-center">
                        <i className="ri-play-fill text-black text-2xl"></i>
                      </div>
                    </div>
                  </div>
                  
                  {/* Quality Badge */}
                  <div className="absolute top-2 left-2">
                    <span className="bg-green-600 text-white px-2 py-1 rounded text-xs font-semibold">
                      HLS
                    </span>
                  </div>

                  {/* Category Badge */}
                  {item.category && (
                    <div className="absolute top-2 right-2">
                      <span className="bg-blue-600 text-white px-2 py-1 rounded text-xs font-semibold">
                        {item.category}
                      </span>
                    </div>
                  )}
                </div>
                <div className="mt-3">
                  <h3 className="text-white text-sm font-medium line-clamp-2 leading-tight group-hover:text-red-400 transition-colors">
                    {item.title}
                  </h3>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* M3U Importer Modal */}
      <M3UFilmesImporter
        isOpen={showImporter}
        onClose={() => setShowImporter(false)}
        onImportComplete={handleImportComplete}
      />

      {/* Player HLS */}
      {showPlayer && selectedItem && (
        <IPTVPlayer
          url={selectedItem.url}
          title={selectedItem.title}
          poster={selectedItem.logo || undefined}
          onClose={fecharPlayer}
        />
      )}
    </div>
  );
};

export default FilmesSeriesPage;
