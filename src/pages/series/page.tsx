import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import OptimizedVideoPlayer from '../../components/feature/OptimizedVideoPlayer';
import DragDropEditor from '../../components/feature/DragDropEditor';
import { supabase } from '../../lib/supabase';
import { Channel } from '../../types/iptv';
import { seriesCategories } from '../../mocks/seriesCategories';

interface Series {
  id: number | string;
  title: string;
  image: string;
  rating: number;
  duration: string;
  genre: string;
  year: number;
  description: string;
  category: string;
  type: 'series';
  video_url?: string;
}

interface Category {
  id: number;
  name: string;
  series: Series[];
  showAll?: boolean;
}

interface EditableElement {
  id: string;
  type: 'text' | 'image' | 'logo' | 'banner' | 'poster' | 'background';
  content: string;
  styles?: Record<string, string>;
  position: { x: number; y: number };
  size: { width: number; height: number };
}

const SeriesPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isEditorMode = searchParams.get('editor') === 'true';
  
  const [channel, setChannel] = useState<Channel | null>(null);
  const [isPlayerOpen, setIsPlayerOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPlatform, setSelectedPlatform] = useState<string>('all');
  const [isMobile, setIsMobile] = useState(false);
  const [showEditor, setShowEditor] = useState(isEditorMode);
  const [editableElements, setEditableElements] = useState<EditableElement[]>([]);
  const scrollRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

  // Elementos editáveis padrão da página
  const defaultEditableElements: EditableElement[] = [
    {
      id: 'main_title',
      type: 'text',
      content: 'Catálogo de Séries',
      position: { x: 60, y: 20 },
      size: { width: 400, height: 50 },
      styles: { fontSize: '2rem', fontWeight: 'bold', color: 'white' }
    },
    {
      id: 'main_logo',
      type: 'logo',
      content: 'https://readdy.ai/api/search-image?query=streaming%20platform%20logo%20modern%20design%20TV%20series%20play%20button%20icon&width=100&height=100&seq=serieslogo&orientation=squarish',
      position: { x: 20, y: 15 },
      size: { width: 60, height: 60 }
    },
    {
      id: 'hero_banner',
      type: 'banner',
      content: 'https://readdy.ai/api/search-image?query=TV%20series%20streaming%20banner%20dark%20background%20modern%20design%20with%20multiple%20screens%20showing%20different%20series%20episodes&width=1200&height=300&seq=seriesbanner&orientation=landscape',
      position: { x: 0, y: 80 },
      size: { width: 1200, height: 300 }
    },
    {
      id: 'platforms_title',
      type: 'text',
      content: 'Plataformas de Streaming',
      position: { x: 60, y: 420 },
      size: { width: 350, height: 40 },
      styles: { fontSize: '1.25rem', fontWeight: '600', color: 'white' }
    }
  ];

  // Plataformas de streaming
  const streamingPlatforms = [
    { id: 'all', name: 'Todas', logo: 'ri-play-circle-line', color: 'bg-gray-600' },
    { id: 'netflix', name: 'Netflix', logo: 'https://readdy.ai/api/search-image?query=Netflix%20logo%20red%20background%20streaming%20platform%20official%20brand&width=120&height=80&seq=netflix&orientation=landscape', color: 'bg-red-600' },
    { id: 'disney', name: 'Disney+', logo: 'https://readdy.ai/api/search-image?query=Disney%20Plus%20logo%20blue%20background%20streaming%20platform%20official%20brand&width=120&height=80&seq=disney&orientation=landscape', color: 'bg-blue-600' },
    { id: 'amazon', name: 'Prime Video', logo: 'https://readdy.ai/api/search-image?query=Amazon%20Prime%20Video%20logo%20blue%20background%20streaming%20platform%20official%20brand&width=120&height=80&seq=amazon&orientation=landscape', color: 'bg-blue-800' },
    { id: 'hbo', name: 'HBO Max', logo: 'https://readdy.ai/api/search-image?query=HBO%20Max%20logo%20purple%20background%20streaming%20platform%20official%20brand&width=120&height=80&seq=hbo&orientation=landscape', color: 'bg-purple-600' },
    { id: 'globo', name: 'Globoplay', logo: 'https://readdy.ai/api/search-image?query=Globo%20Play%20logo%20orange%20background%20Brazilian%20streaming%20platform%20official%20brand&width=120&height=80&seq=globo&orientation=landscape', color: 'bg-orange-600' },
    { id: 'paramount', name: 'Paramount+', logo: 'https://readdy.ai/api/search-image?query=Paramount%20Plus%20logo%20blue%20background%20streaming%20platform%20official%20brand&width=120&height=80&seq=paramount&orientation=landscape', color: 'bg-blue-700' },
    { id: 'star', name: 'Star+', logo: 'https://readdy.ai/api/search-image?query=Star%20Plus%20logo%20orange%20background%20streaming%20platform%20official%20brand&width=120&height=80&seq=star&orientation=landscape', color: 'bg-orange-500' },
    { id: 'apple', name: 'Apple TV+', logo: 'https://readdy.ai/api/search-image?query=Apple%20TV%20Plus%20logo%20black%20background%20streaming%20platform%20official%20brand&width=120&height=80&seq=apple&orientation=landscape', color: 'bg-gray-900' }
  ];

  useEffect(() => {
    // Carregar elementos editáveis salvos ou usar padrão
    const savedElements = localStorage.getItem('series_editable_elements');
    if (savedElements) {
      setEditableElements(JSON.parse(savedElements));
    } else {
      setEditableElements(defaultEditableElements);
    }
  }, []);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Se há um ID na URL, abrir o player
  useEffect(() => {
    if (id) {
      fetchAndPlaySeries(id);
    } else {
      setIsPlayerOpen(false);
      fetchSeriesCategories();
    }
  }, [id]);

  const fetchSeriesCategories = async () => {
    try {
      setLoading(true);
      
      // PRIORIDADE ABSOLUTA: Carregar APENAS séries da lista IPTV salva
      const savedChannels = localStorage.getItem('iptv_channels');
      
      if (savedChannels) {
        try {
          const channels = JSON.parse(savedChannels);
          
          // Buscar APENAS canais que são séries da lista IPTV
          const seriesChannels = channels.filter((ch: any) => 
            ch.category?.toLowerCase().includes('série') ||
            ch.category?.toLowerCase().includes('series') ||
            ch.category?.toLowerCase().includes('seriado') ||
            ch.name?.toLowerCase().includes('série') ||
            ch.description?.toLowerCase().includes('série')
          );

          if (seriesChannels.length > 0) {
            console.log(`✅ Encontradas ${seriesChannels.length} séries na lista IPTV MyFilmes`);
            
            // Organizar séries por categoria da lista IPTV
            const seriesByCategory: { [key: string]: any[] } = {};
            
            seriesChannels.forEach((channel: any) => {
              const category = channel.category || 'Séries Diversas';
              if (!seriesByCategory[category]) {
                seriesByCategory[category] = [];
              }
              
              // Converter canal IPTV para formato de série
              const seriesItem: Series = {
                id: channel.id,
                title: channel.name,
                image: channel.logo || `https://readdy.ai/api/search-image?query=TV%20series%20poster%20$%7Bchannel.name%7D%20drama%20series%20high%20quality%20professional%20cinematic%20poster&width=300&height=450&seq=${channel.id}&orientation=portrait`,
                rating: 7.5 + Math.random() * 2, // Rating simulado
                duration: '45min', // Duração simulada
                genre: channel.category || 'Drama',
                year: 2023,
                description: channel.description || `${channel.name} - Série da sua lista IPTV MyFilmes`,
                category: channel.category || 'Séries',
                type: 'series',
                video_url: channel.url // URL REAL da série da lista IPTV
              };
              
              seriesByCategory[category].push(seriesItem);
            });

            // Converter para formato de categorias usando APENAS dados da lista IPTV
            const iptvCategories: Category[] = [];
            Object.entries(seriesByCategory).forEach(([categoryName, series], index) => {
              iptvCategories.push({
                id: 2000 + index,
                name: `${categoryName} (MyFilmes DNS)`,
                series: series,
                showAll: true
              });
            });

            console.log(`✅ Criadas ${iptvCategories.length} categorias exclusivamente da lista IPTV`);
            setCategories(iptvCategories);
            setLoading(false);
            return; // PARAR AQUI - usar APENAS lista IPTV
          }
        } catch (parseError) {
          console.log('Erro ao processar lista IPTV salva');
        }
      }

      // SE NÃO HÁ LISTA IPTV, mostrar mensagem para importar
      console.log('❌ Nenhuma lista IPTV encontrada');
      setCategories([]);
      setLoading(false);
      
    } catch (error) {
      console.error('Erro ao buscar séries:', error);
      setCategories([]);
      setLoading(false);
    }
  };

  const fetchAndPlaySeries = async (seriesId: string) => {
    try {
      setLoading(true);

      // BUSCAR EXCLUSIVAMENTE na lista IPTV carregada
      const savedChannels = localStorage.getItem('iptv_channels');
      if (savedChannels) {
        try {
          const channels = JSON.parse(savedChannels);
          
          // Buscar séries na lista IPTV
          const seriesChannels = channels.filter((ch: any) => 
            ch.category?.toLowerCase().includes('série') ||
            ch.category?.toLowerCase().includes('series') ||
            ch.category?.toLowerCase().includes('seriado') ||
            ch.name?.toLowerCase().includes('série') ||
            ch.description?.toLowerCase().includes('série')
          );

          // Encontrar série específica por ID ou nome
          let targetSeries = seriesChannels.find((ch: any) => 
            ch.id === seriesId || 
            ch.name.toLowerCase().includes(seriesId.toLowerCase()) ||
            seriesId.includes(ch.id)
          );

          // Se não encontrar específico, usar série baseada no ID
          if (!targetSeries && seriesChannels.length > 0) {
            const seriesIndex = parseInt(seriesId.replace(/\D/g, '')) || 0;
            targetSeries = seriesChannels[seriesIndex % seriesChannels.length];
          }

          if (targetSeries) {
            const seriesChannel: Channel = {
              id: targetSeries.id || seriesId,
              name: targetSeries.name || `Série ${seriesId}`,
              url: targetSeries.url, // URL REAL da série da lista IPTV
              logo: targetSeries.logo || `https://readdy.ai/api/search-image?query=TV%20series%20poster%20$%7BtargetSeries.name%7D%20drama%20series%20professional%20cinematic&width=400&height=600&seq=${seriesId}&orientation=portrait`,
              category: targetSeries.category || 'Séries',
              description: targetSeries.description || `${targetSeries.name} - Da sua lista IPTV MyFilmes`,
              language: targetSeries.language || 'Português',
              country: targetSeries.country || 'Brasil'
            };
            
            console.log(`✅ Série da lista IPTV: ${seriesChannel.name} -> ${seriesChannel.url}`);
            setChannel(seriesChannel);
            setIsPlayerOpen(true);
            setLoading(false);
            return;
          }
        } catch (parseError) {
          console.log('Erro ao processar lista IPTV para reprodução');
        }
      }

      // SE NÃO HÁ LISTA IPTV ou série não encontrada, mostrar erro
      console.log('❌ Série não encontrada na lista IPTV');
      alert('Série não encontrada na lista IPTV. Importe uma lista M3U primeiro.');
      setLoading(false);
      navigate('/series');
      
    } catch (error) {
      console.error('Erro ao carregar série:', error);
      alert('Erro ao carregar série da lista IPTV.');
      setLoading(false);
      navigate('/series');
    }
  };

  const playSeries = async (series: Series) => {
    try {
      // Buscar dados completos da série no banco de dados
      let seriesData = series;
      
      try {
        const { data, error } = await supabase.functions.invoke('get-movies', {
          body: { id: series.id }
        });

        if (data?.movie) {
          seriesData = data.movie;
        }
      } catch (dbError) {
        console.log('Usando dados mock da série');
      }

      // Navegar para a página do player com os dados da série
      navigate(`/series/${series.id}`, { state: { seriesData } });
    } catch (error) {
      console.error('Erro ao carregar série:', error);
      // Fallback - navegar mesmo com erro
      navigate(`/series/${series.id}`);
    }
  };

  const handleClose = () => {
    setIsPlayerOpen(false);
    setChannel(null);
    navigate('/series');
  };

  const handleSaveEditorElements = (elements: EditableElement[]) => {
    setEditableElements(elements);
    localStorage.setItem('series_editable_elements', JSON.stringify(elements));
    setShowEditor(false);
    
    // Atualizar URL removendo o parâmetro editor
    const newUrl = new URL(window.location.href);
    newUrl.searchParams.delete('editor');
    window.history.replaceState({}, '', newUrl.toString());
  };

  const handleCloseEditor = () => {
    setShowEditor(false);
    
    // Atualizar URL removendo o parâmetro editor
    const newUrl = new URL(window.location.href);
    newUrl.searchParams.delete('editor');
    window.history.replaceState({}, '', newUrl.toString());
  };

  // Filtrar categorias por tipo selecionado
  const filteredCategories = selectedCategory === 'all' 
    ? categories 
    : categories.filter(cat => 
        cat.name.toLowerCase().includes(selectedCategory.toLowerCase()) ||
        cat.series.some(series => series.genre.toLowerCase().includes(selectedCategory.toLowerCase()))
      );

  // Filtrar por plataforma (simulação baseada no ID da série)
  const platformFilteredCategories = selectedPlatform === 'all' 
    ? filteredCategories 
    : filteredCategories.map(cat => ({
        ...cat,
        series: cat.series.filter(series => {
          const seriesHash = typeof series.id === 'string' ? series.id.length : series.id;
          switch (selectedPlatform) {
            case 'netflix': return seriesHash % 9 === 0 || seriesHash % 9 === 1;
            case 'disney': return seriesHash % 9 === 2;
            case 'amazon': return seriesHash % 9 === 3;
            case 'hbo': return seriesHash % 9 === 4;
            case 'globo': return seriesHash % 9 === 5;
            case 'paramount': return seriesHash % 9 === 6;
            case 'star': return seriesHash % 9 === 7;
            case 'apple': return seriesHash % 9 === 8;
            default: return true;
          }
        })
      })).filter(cat => cat.series.length > 0);

  // Obter todos os gêneros únicos
  const allGenres = Array.from(new Set(
    categories.flatMap(cat => cat.series.map(series => series.genre))
  )).filter(Boolean);

  // Função para aplicar elementos editáveis sobre o conteúdo
  const renderEditableContent = (originalContent: React.ReactNode) => {
    if (!showEditor && editableElements.length === 0) {
      return originalContent;
    }

    return (
      <div className="relative">
        {originalContent}
        {editableElements.map(element => {
          const ElementContent = () => {
            switch (element.type) {
              case 'text':
                return (
                  <div
                    className="absolute text-white font-bold"
                    style={{
                      left: element.position.x,
                      top: element.position.y,
                      width: element.size.width,
                      height: element.size.height,
                      ...element.styles
                    }}
                  >
                    {element.content}
                  </div>
                );
              case 'image':
              case 'logo':
              case 'banner':
              case 'poster':
              case 'background':
                return (
                  <img
                    src={element.content}
                    alt={`${element.type} editável`}
                    className="absolute object-cover"
                    style={{
                      left: element.position.x,
                      top: element.position.y,
                      width: element.size.width,
                      height: element.size.height
                    }}
                  />
                );
              default:
                return null;
            }
          };

          return <ElementContent key={element.id} />;
        })}
      </div>
    );
  };

  if (loading && !isPlayerOpen) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <i className="ri-loader-line animate-spin text-6xl text-white mb-4"></i>
          <p className="text-white text-xl">Carregando catálogo de séries...</p>
        </div>
      </div>
    );
  }

  // Se o player está aberto, mostrar o player
  if (isPlayerOpen && channel) {
    return (
      <OptimizedVideoPlayer
        channel={channel}
        isOpen={isPlayerOpen}
        onClose={handleClose}
      />
    );
  }

  // Se o editor está aberto, mostrar o editor
  if (showEditor) {
    return (
      <DragDropEditor
        initialElements={editableElements}
        onSave={handleSaveEditorElements}
        onClose={handleCloseEditor}
      />
    );
  }

  // Se não há categorias (sem lista IPTV), mostrar mensagem de importação
  if (categories.length === 0 && !loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center max-w-md">
          <i className="ri-play-list-line text-6xl text-gray-600 mb-4"></i>
          <h3 className="text-2xl font-bold text-gray-300 mb-4">Nenhuma lista IPTV carregada</h3>
          <p className="text-gray-400 text-lg mb-6">Para ver séries, você precisa importar uma lista M3U primeiro</p>
          <button
            onClick={() => navigate('/channels?import=true')}
            className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center mx-auto"
          >
            <i className="ri-download-line mr-2"></i>
            Importar Lista M3U
          </button>
          <p className="text-gray-500 text-sm mt-4">
            Vá em Canais → Importar Lista M3U → MyFilmes (DNS Configurado)
          </p>
        </div>
      </div>
    );
  }

  if (isMobile) {
    return renderEditableContent(
      // ... existing mobile JSX content ...
      <div className="min-h-screen bg-black text-white">
        {/* Status Bar */}
        <div className="flex justify-between items-center px-4 py-2 text-white text-sm font-medium">
          <span>9:41 AM</span>
          <div className="flex items-center space-x-1">
            <i className="ri-signal-wifi-line text-base"></i>
            <i className="ri-battery-2-line text-base"></i>
          </div>
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center space-x-3">
            <button onClick={() => navigate('/')} className="p-2">
              <i className="ri-arrow-left-line text-xl text-white"></i>
            </button>
            <h1 className="text-xl font-bold text-white">Séries</h1>
          </div>
          <div className="flex items-center space-x-4">
            <button className="p-2">
              <i className="ri-search-line text-xl text-white"></i>
            </button>
          </div>
        </div>

        {/* Plataformas de Streaming - Mobile */}
        <div className="px-4 mb-4">
          <h3 className="text-white text-sm font-semibold mb-3">Plataformas</h3>
          <div className="flex space-x-3 overflow-x-auto scrollbar-hide pb-2">
            {streamingPlatforms.map((platform) => (
              <button
                key={platform.id}
                onClick={() => setSelectedPlatform(platform.id)}
                className={`flex-shrink-0 w-16 h-12 rounded-lg overflow-hidden transition-all duration-300 ${
                  selectedPlatform === platform.id
                    ? 'ring-2 ring-red-500 scale-105'
                    : 'opacity-70 hover:opacity-100'
                }`}
              >
                {platform.id === 'all' ? (
                  <div className={`w-full h-full ${platform.color} flex items-center justify-center`}>
                    <i className={`${platform.logo} text-white text-lg`}></i>
                  </div>
                ) : (
                  <img 
                    src={platform.logo}
                    alt={platform.name}
                    className="w-full h-full object-cover"
                  />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Filtros de Categoria - Mobile */}
        <div className="px-4 mb-6">
          <div className="flex space-x-3 overflow-x-auto scrollbar-hide pb-2">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-4 py-2 rounded-full font-semibold text-sm whitespace-nowrap transition-all ${
                selectedCategory === 'all'
                  ? 'bg-red-600 text-white'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              Todas
            </button>
            {allGenres.slice(0, 8).map((genre) => (
              <button
                key={genre}
                onClick={() => setSelectedCategory(genre)}
                className={`px-4 py-2 rounded-full font-semibold text-sm whitespace-nowrap transition-all ${
                  selectedCategory === genre
                    ? 'bg-red-600 text-white'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}
              >
                {genre}
              </button>
            ))}
          </div>
        </div>

        {/* Categorias de Séries - Mobile */}
        <div className="px-4 space-y-6 mb-20">
          {platformFilteredCategories.map((category) => (
            <div key={category.id} className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-white flex items-center">
                  {category.name.includes("😂") && (
                    <i className="ri-emotion-laugh-fill text-white mr-2"></i>
                  )}
                  {category.name.includes("🇧🇷") && (
                    <i className="ri-flag-fill text-red-500 mr-2"></i>
                  )}
                  {category.name.includes("🇰🇷") && (
                    <i className="ri-heart-fill text-red-500 mr-2"></i>
                  )}
                  {category.name.includes("🔥") && (
                    <i className="ri-fire-fill text-red-500 mr-2"></i>
                  )}
                  {!category.name.includes("😂") && !category.name.includes("🇧🇷") && !category.name.includes("🇰🇷") && !category.name.includes("🔥") && (
                    <i className="ri-play-list-fill text-red-500 mr-2"></i>
                  )}
                  {category.name}
                </h2>
                {category.showAll && (
                  <button className="text-red-500 text-sm font-semibold">Ver Todas</button>
                )}
              </div>
              
              <div 
                ref={(el) => scrollRefs.current[`category-${category.id}`] = el}
                className="flex space-x-3 overflow-x-auto scrollbar-hide pb-2"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              >
                {category.series.map((series) => (
                  <div 
                    key={series.id}
                    className="flex-shrink-0 group cursor-pointer"
                    onClick={() => playSeries(series)}
                  >
                    <div className="relative w-32 h-48 rounded-lg overflow-hidden">
                      <img 
                        src={series.image}
                        alt={series.title}
                        className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-110"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300">
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <div className="w-12 h-12 bg-red-600/90 rounded-full flex items-center justify-center">
                            <i className="ri-play-fill text-white text-xl"></i>
                          </div>
                        </div>
                      </div>
                      
                      <div className="absolute top-2 right-2 flex items-center bg-black/70 rounded-full px-2 py-1">
                        <i className="ri-star-fill text-yellow-400 text-xs mr-1"></i>
                        <span className="text-white text-xs font-semibold">{series.rating.toFixed(1)}</span>
                      </div>

                      <div className="absolute top-2 left-2">
                        <span className="bg-red-600 text-white px-2 py-1 rounded text-xs font-semibold">
                          SÉRIE
                        </span>
                      </div>
                    </div>
                    
                    <div className="mt-2 w-32">
                      <h3 className="text-white text-sm font-medium line-clamp-2 leading-tight">
                        {series.title}
                      </h3>
                      <p className="text-gray-400 text-xs mt-1">{series.duration}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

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
              <span className="text-xs font-medium">TV ao Vivo</span>
            </button>
            
            <button 
              onClick={() => navigate('/movies')}
              className="flex flex-col items-center space-y-1 p-2 rounded-lg transition-all duration-300 text-gray-400 hover:text-red-500"
            >
              <i className="ri-movie-line text-xl"></i>
              <span className="text-xs font-medium">Filmes</span>
            </button>
            
            <button className="flex flex-col items-center space-y-1 p-2 rounded-lg transition-all duration-300 text-red-500">
              <i className="ri-play-list-fill text-xl"></i>
              <span className="text-xs font-medium">Séries</span>
            </button>
            
            <button 
              onClick={() => navigate('/user/dashboard')}
              className="flex flex-col items-center space-y-1 p-2 rounded-lg transition-all duration-300 text-gray-400 hover:text-red-500"
            >
              <i className="ri-user-line text-xl"></i>
              <span className="text-xs font-medium">Perfil</span>
            </button>
          </div>
        </nav>
      </div>
    );
  }

  // Desktop Version with editable content
  return renderEditableContent(
    // ... existing desktop JSX content ...
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <div className="flex items-center justify-between px-8 py-6 bg-black/50 backdrop-blur-sm">
        <div className="flex items-center space-x-6">
          <button onClick={() => navigate('/')} className="p-2 hover:bg-white/10 rounded-lg transition-colors">
            <i className="ri-arrow-left-line text-2xl text-white"></i>
          </button>
          <h1 className="text-3xl font-bold text-white flex items-center">
            <i className="ri-play-list-fill text-red-500 mr-3"></i>
            Catálogo de Séries
          </h1>
        </div>
        <div className="flex items-center space-x-4">
          <button className="p-3 hover:bg-white/10 rounded-lg transition-colors">
            <i className="ri-search-line text-xl text-white"></i>
          </button>
          <button className="p-3 hover:bg-white/10 rounded-lg transition-colors">
            <i className="ri-filter-line text-xl text-white"></i>
          </button>
        </div>
      </div>

      {/* Plataformas de Streaming - Desktop */}
      <div className="px-8 py-6">
        <h3 className="text-white text-lg font-semibold mb-4 flex items-center">
          <i className="ri-tv-line text-red-500 mr-2"></i>
          Plataformas de Streaming
        </h3>
        <div className="flex items-center space-x-4 overflow-x-auto scrollbar-hide pb-2">
          {streamingPlatforms.map((platform) => (
            <button
              key={platform.id}
              onClick={() => setSelectedPlatform(platform.id)}
              className={`flex-shrink-0 transition-all duration-300 ${
                selectedPlatform === platform.id
                  ? 'ring-2 ring-red-500 scale-105'
                  : 'opacity-70 hover:opacity-100 hover:scale-105'
              }`}
            >
              {platform.id === 'all' ? (
                <div className={`w-24 h-16 ${platform.color} rounded-lg flex items-center justify-center`}>
                  <i className={`${platform.logo} text-white text-2xl`}></i>
                </div>
              ) : (
                <div className="w-24 h-16 rounded-lg overflow-hidden">
                  <img 
                    src={platform.logo}
                    alt={platform.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Filtros de Categoria - Desktop */}
      <div className="px-8 py-6">
        <div className="flex items-center space-x-4 overflow-x-auto scrollbar-hide">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-6 py-3 rounded-xl font-semibold text-sm whitespace-nowrap transition-all border-2 ${
              selectedCategory === 'all'
                ? 'bg-red-600 text-white border-red-600'
                : 'bg-transparent text-gray-300 border-gray-600 hover:border-red-500 hover:text-white'
            }`}
          >
            Todas as Séries
          </button>
          {allGenres.map((genre) => (
            <button
              key={genre}
              onClick={() => setSelectedCategory(genre)}
              className={`px-6 py-3 rounded-xl font-semibold text-sm whitespace-nowrap transition-all border-2 ${
                selectedCategory === genre
                  ? 'bg-red-600 text-white border-red-600'
                  : 'bg-transparent text-gray-300 border-gray-600 hover:border-red-500 hover:text-white'
              }`}
            >
              {genre}
            </button>
          ))}
        </div>
      </div>

      {/* Estatísticas */}
      <div className="px-8 py-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl">
          <div className="bg-gradient-to-br from-red-600/20 to-red-600/20 rounded-xl p-4 border border-red-500/30">
            <div className="text-2xl font-bold text-white">{platformFilteredCategories.reduce((acc, cat) => acc + cat.series.length, 0)}</div>
            <div className="text-sm text-gray-300">Total de Séries</div>
          </div>
          <div className="bg-gradient-to-br from-red-600/20 to-red-600/20 rounded-xl p-4 border border-red-500/30">
            <div className="text-2xl font-bold text-white">{platformFilteredCategories.length}</div>
            <div className="text-sm text-gray-300">Categorias</div>
          </div>
          <div className="bg-gradient-to-br from-red-600/20 to-red-600/20 rounded-xl p-4 border border-red-500/30">
            <div className="text-2xl font-bold text-white">{allGenres.length}</div>
            <div className="text-sm text-gray-300">Gêneros</div>
          </div>
          <div className="bg-gradient-to-br from-red-600/20 to-red-600/20 rounded-xl p-4 border border-red-500/30">
            <div className="text-2xl font-bold text-white">HD/4K</div>
            <div className="text-sm text-gray-300">Qualidade Premium</div>
          </div>
        </div>
      </div>

      {/* Categorias de Séries - Desktop */}
      <div className="px-8 space-y-12 pb-12">
        {platformFilteredCategories.map((category) => (
          <div key={category.id} className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-white flex items-center">
                {category.name.includes("😂") && (
                  <i className="ri-emotion-laugh-fill text-white mr-3 text-3xl"></i>
                )}
                {category.name.includes("🇧🇷") && (
                  <i className="ri-flag-fill text-red-500 mr-3 text-3xl"></i>
                )}
                {category.name.includes("🇰🇷") && (
                  <i className="ri-heart-fill text-red-500 mr-3 text-3xl"></i>
                )}
                {category.name.includes("🔥") && (
                  <i className="ri-fire-fill text-red-500 mr-3 text-3xl"></i>
                )}
                {!category.name.includes("😂") && !category.name.includes("🇧🇷") && !category.name.includes("🇰🇷") && !category.name.includes("🔥") && (
                  <i className="ri-play-list-fill text-red-500 mr-3 text-3xl"></i>
                )}
                {category.name}
                <span className="ml-4 text-sm bg-red-600/20 text-red-400 px-3 py-1 rounded-full border border-red-500/30">
                  {category.series.length} séries
                </span>
              </h2>
              {category.showAll && (
                <button className="text-white/70 hover:text-white text-lg font-semibold flex items-center group">
                  Ver Todas
                  <i className="ri-arrow-right-line ml-2 group-hover:translate-x-1 transition-transform"></i>
                </button>
              )}
            </div>
            
            <div 
              ref={(el) => scrollRefs.current[`category-${category.id}`] = el}
              className="flex space-x-4 overflow-x-auto scrollbar-hide pb-4"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {category.series.map((series) => (
                <div 
                  key={series.id}
                  className="flex-shrink-0 group cursor-pointer"
                  onClick={() => playSeries(series)}
                >
                  <div className="relative w-52 h-78 rounded-lg overflow-hidden">
                    <img 
                      src={series.image}
                      alt={series.title}
                      className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-110"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300">
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <div className="w-16 h-16 bg-white/90 rounded-full flex items-center justify-center">
                          <i className="ri-play-fill text-black text-2xl"></i>
                        </div>
                      </div>
                    </div>
                    
                    <div className="absolute top-3 right-3 flex items-center bg-black/70 rounded-full px-2 py-1">
                      <i className="ri-star-fill text-yellow-400 text-sm mr-1"></i>
                      <span className="text-white text-sm font-semibold">{series.rating.toFixed(1)}</span>
                    </div>

                    <div className="absolute top-3 left-3">
                      <span className="bg-red-600 text-white px-2 py-1 rounded text-xs font-semibold">
                        SÉRIE
                      </span>
                    </div>

                    <div className="absolute bottom-3 left-3">
                      <span className="bg-red-600/80 text-white px-2 py-1 rounded text-xs font-semibold">
                        {series.duration}
                      </span>
                    </div>

                    <div className="absolute bottom-3 right-3">
                      <span className="bg-red-600/80 text-white px-2 py-1 rounded text-xs font-semibold">
                        {series.year}
                      </span>
                    </div>
                  </div>
                  
                  <div className="mt-3 w-52">
                    <h3 className="text-white text-base font-medium line-clamp-2 leading-tight">
                      {series.title}
                    </h3>
                    <div className="flex items-center mt-2 space-x-2">
                      <span className="text-gray-500 text-sm">{series.year}</span>
                      <span className="text-gray-500 text-sm">•</span>
                      <span className="text-gray-500 text-sm">{series.genre}</span>
                    </div>
                    <p className="text-gray-400 text-sm mt-1 line-clamp-2">
                      {series.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Estado Vazio */}
      {platformFilteredCategories.length === 0 && (
        <div className="text-center py-20">
          <i className="ri-play-list-line text-6xl text-gray-600 mb-4"></i>
          <h3 className="text-2xl font-bold text-gray-300 mb-4">Nenhuma série encontrada</h3>
          <p className="text-gray-400 text-lg">Tente selecionar uma plataforma ou categoria diferente</p>
        </div>
      )}
    </div>
  );
};

export default SeriesPage;