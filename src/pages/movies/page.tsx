import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import OptimizedVideoPlayer from '../../components/feature/OptimizedVideoPlayer';
import DragDropEditor from '../../components/feature/DragDropEditor';
import { supabase } from '../../lib/supabase';
import { Channel } from '../../types/iptv';
import { movieCategories } from '../../mocks/movieCategories';

interface Movie {
  id: number | string;
  title: string;
  image: string;
  rating: number;
  duration: string;
  genre: string;
  year: number;
  description: string;
  category: string;
  type: 'movie';
  video_url?: string;
}

interface Category {
  id: number;
  name: string;
  movies: Movie[];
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

const MoviesPage: React.FC = () => {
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
      content: 'Catálogo de Filmes',
      position: { x: 60, y: 20 },
      size: { width: 400, height: 50 },
      styles: { fontSize: '2rem', fontWeight: 'bold', color: 'white' }
    },
    {
      id: 'main_logo',
      type: 'logo',
      content: 'https://readdy.ai/api/search-image?query=streaming%20platform%20logo%20modern%20design%20cinema%20film%20reel%20icon&width=100&height=100&seq=logo&orientation=squarish',
      position: { x: 20, y: 15 },
      size: { width: 60, height: 60 }
    },
    {
      id: 'hero_banner',
      type: 'banner',
      content: 'https://readdy.ai/api/search-image?query=cinema%20movie%20theater%20banner%20dark%20background%20streaming%20platform%20hero%20banner%20with%20film%20elements&width=1200&height=300&seq=banner&orientation=landscape',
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
    const savedElements = localStorage.getItem('movies_editable_elements');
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
      fetchAndPlayMovie(id);
    } else {
      setIsPlayerOpen(false);
      fetchMovieCategories();
    }
  }, [id]);

  const fetchAndPlayMovie = async (movieId: string) => {
    try {
      setLoading(true);
      console.log(`🎬 Buscando filme com ID: ${movieId}`);

      // PRIMEIRA TENTATIVA: Buscar na tabela filmes_series
      let { data: filmesData, error: filmesError } = await supabase
        .from("filmes_series")
        .select("*")
        .eq("id", movieId);

      if (filmesData && filmesData.length > 0) {
        const filme = filmesData[0];
        const movieChannel: Channel = {
          id: filme.id,
          name: filme.title,
          url: filme.url,
          logo: filme.logo || `https://readdy.ai/api/search-image?query=movie%20poster%20$%7Bfilme.title%7D%20cinema%20film%20professional%20cinematic&width=400&height=600&seq=${filme.id}&orientation=portrait`,
          category: filme.category || 'Filmes',
          description: `${filme.title} - Do catálogo de filmes`,
          language: 'Português',
          country: 'Brasil'
        };
        
        console.log(`✅ Filme encontrado na tabela filmes_series: ${movieChannel.name}`);
        setChannel(movieChannel);
        setIsPlayerOpen(true);
        setLoading(false);
        return;
      }

      // SEGUNDA TENTATIVA: Buscar na tabela iptv_channels
      let { data: iptvData, error: iptvError } = await supabase
        .from("iptv_channels")
        .select("*")
        .eq("id", movieId);

      if (iptvData && iptvData.length > 0) {
        const canal = iptvData[0];
        const movieChannel: Channel = {
          id: canal.id,
          name: canal.name,
          url: canal.url,
          logo: canal.logo || `https://readdy.ai/api/search-image?query=movie%20poster%20$%7Bcanal.name%7D%20cinema%20film%20professional%20cinematic&width=400&height=600&seq=${canal.id}&orientation=portrait`,
          category: canal.category || 'Filmes',
          description: canal.description || `${canal.name} - Do IPTV`,
          language: canal.language || 'Português',
          country: canal.country || 'Brasil'
        };
        
        console.log(`✅ Filme encontrado na tabela iptv_channels: ${movieChannel.name}`);
        setChannel(movieChannel);
        setIsPlayerOpen(true);
        setLoading(false);
        return;
      }

      // TERCEIRA TENTATIVA: Verificar localStorage
      const savedChannels = localStorage.getItem('iptv_channels');
      if (savedChannels) {
        try {
          const channels = JSON.parse(savedChannels);
          const movieChannels = channels.filter((ch: any) => 
            ch.category?.toLowerCase().includes('filme') ||
            ch.category?.toLowerCase().includes('movie') ||
            ch.category?.toLowerCase().includes('cinema')
          );

          let targetMovie = movieChannels.find((ch: any) => 
            ch.id === movieId || ch.id == movieId
          );

          if (!targetMovie && movieChannels.length > 0) {
            const numericId = movieId.match(/\d+/);
            if (numericId) {
              const movieIndex = parseInt(numericId[0]) % movieChannels.length;
              targetMovie = movieChannels[movieIndex];
            } else {
              const hash = movieId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
              const movieIndex = hash % movieChannels.length;
              targetMovie = movieChannels[movieIndex];
            }
          }

          if (targetMovie) {
            const movieChannel: Channel = {
              id: targetMovie.id || movieId,
              name: targetMovie.name || `Filme ${movieId}`,
              url: targetMovie.url,
              logo: targetMovie.logo || `https://readdy.ai/api/search-image?query=movie%20poster%20$%7BtargetMovie.name%7D%20cinema%20film%20professional%20cinematic&width=400&height=600&seq=${movieId}&orientation=portrait`,
              category: targetMovie.category || 'Filmes',
              description: targetMovie.description || `${targetMovie.name} - Do localStorage`,
              language: targetMovie.language || 'Português',
              country: targetMovie.country || 'Brasil'
            };
            
            console.log(`✅ Filme encontrado no localStorage: ${movieChannel.name}`);
            setChannel(movieChannel);
            setIsPlayerOpen(true);
            setLoading(false);
            return;
          }
        } catch (parseError) {
          console.log('❌ Erro ao processar localStorage para reprodução');
        }
      }

      // QUARTA TENTATIVA: Usar dados mock como fallback
      console.log('🔄 Usando dados mock como fallback...');
      createMockChannel(movieId);
      setLoading(false);
      
    } catch (error) {
      console.error('❌ Erro ao carregar filme:', error);
      // Fallback para mock mesmo com erro
      createMockChannel(movieId);
      setLoading(false);
    }
  };

  const createMockChannel = (movieId: string) => {
    // Buscar filme específico do mock baseado no ID
    let movieData = null;
    
    // Percorrer todas as categorias do mock para encontrar o filme
    Object.values(movieCategories).forEach(category => {
      if (category.movies) {
        const foundMovie = category.movies.find(movie => movie.id === movieId);
        if (foundMovie) {
          movieData = foundMovie;
        }
      }
    });

    // SEMPRE PRIORIZAR LISTA IPTV PARA URL REAL
    const savedChannels = localStorage.getItem('iptv_channels');
    let realMovieUrl = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';
    let realMovieName = movieData?.title || `Filme ${movieId}`;
    
    if (savedChannels) {
      try {
        const channels = JSON.parse(savedChannels);
        const movieChannels = channels.filter((ch: any) => 
          ch.category?.toLowerCase().includes('filme') ||
          ch.category?.toLowerCase().includes('movie') ||
          ch.category?.toLowerCase().includes('cinema')
        );
        
        if (movieChannels.length > 0) {
          // Mapear consistentemente por ID
          const numericId = movieId.match(/\d+/);
          let movieIndex = 0;
          
          if (numericId) {
            movieIndex = parseInt(numericId[0]) % movieChannels.length;
          } else {
            // Hash do ID para consistência
            const hash = movieId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
            movieIndex = hash % movieChannels.length;
          }
          
          const selectedMovie = movieChannels[movieIndex];
          realMovieUrl = selectedMovie.url; // URL REAL da lista IPTV
          realMovieName = selectedMovie.name || realMovieName;
          
          console.log(`✅ Mock usando filme real da lista IPTV: ${realMovieName} -> ${realMovieUrl}`);
        }
      } catch (error) {
        console.log('Erro ao processar lista IPTV para mock');
      }
    }

    // Se encontrou dados específicos do filme, usar eles
    if (movieData) {
      const mockChannel: Channel = {
        id: movieData.id,
        name: movieData.title,
        url: realMovieUrl, // URL REAL ou fallback
        logo: movieData.poster || `https://readdy.ai/api/search-image?query=movie%20poster%20$%7BmovieData.title%7D%20$%7BmovieData.genre%7D%20cinematic%20high%20quality%20professional%20film%20poster&width=400&height=600&seq=${movieId}&orientation=portrait`,
        category: movieData.genre || 'Filmes',
        description: movieData.description || `${movieData.title} (${movieData.year}) - ${movieData.genre}`,
        language: 'Português',
        country: 'Brasil'
      };
      setChannel(mockChannel);
      setIsPlayerOpen(true);
      return;
    }

    // Fallback genérico com URL REAL da lista IPTV
    const mockChannel: Channel = {
      id: movieId,
      name: realMovieName,
      url: realMovieUrl, // URL REAL ou fallback
      logo: `https://readdy.ai/api/search-image?query=movie%20poster%20action%20adventure%20blockbuster%20cinematic%20high%20quality%20professional%20film%20poster%20with%20dramatic%20lighting%20and%20epic%20composition&width=400&height=600&seq=${movieId}&orientation=portrait`,
      category: 'Filmes',
      description: 'Filme em alta qualidade para sua diversão',
      language: 'Português',
      country: 'Brasil'
    };
    setChannel(mockChannel);
    setIsPlayerOpen(true);
  };

  const fetchMovieCategories = async () => {
    try {
      setLoading(true);
      console.log("🔍 Iniciando busca de filmes...");
      
      // PRIMEIRA TENTATIVA: Buscar na tabela filmes_series
      let { data: filmesData, error: filmesError } = await supabase
        .from("filmes_series")
        .select("*")
        .order("title", { ascending: true });

      console.log("📊 Dados filmes_series:", { count: filmesData?.length || 0, error: filmesError });

      if (filmesData && filmesData.length > 0) {
        // Converter dados da tabela filmes_series para formato esperado
        const moviesByCategory: { [key: string]: any[] } = {};
        
        filmesData.forEach((filme: any) => {
          const category = filme.category || 'Filmes Diversos';
          if (!moviesByCategory[category]) {
            moviesByCategory[category] = [];
          }
          
          const movieItem: Movie = {
            id: filme.id,
            title: filme.title,
            image: filme.logo || `https://readdy.ai/api/search-image?query=movie%20poster%20$%7Bfilme.title%7D%20cinema%20film%20high%20quality%20professional%20cinematic%20poster&width=300&height=450&seq=${filme.id}&orientation=portrait`,
            rating: 7.5 + Math.random() * 2,
            duration: '2h 15m',
            genre: filme.category || 'Drama',
            year: 2023,
            description: `${filme.title} - Disponível no catálogo`,
            category: filme.category || 'Filmes',
            type: 'movie',
            video_url: filme.url
          };
          
          moviesByCategory[category].push(movieItem);
        });

        const filmesCategories: Category[] = [];
        Object.entries(moviesByCategory).forEach(([categoryName, movies], index) => {
          filmesCategories.push({
            id: 1000 + index,
            name: categoryName,
            movies: movies,
            showAll: true
          });
        });

        console.log(`✅ Encontrados ${filmesData.length} filmes na tabela filmes_series`);
        setCategories(filmesCategories);
        setLoading(false);
        return;
      }

      // SEGUNDA TENTATIVA: Buscar na tabela iptv_channels
      console.log("🔍 Buscando filmes na tabela iptv_channels...");
      
      let { data: iptvData, error: iptvError } = await supabase
        .from("iptv_channels")
        .select("*")
        .or("category.ilike.%filme%,category.ilike.%movie%,category.ilike.%cinema%,name.ilike.%filme%")
        .order("name", { ascending: true });

      console.log("📊 Dados iptv_channels:", { count: iptvData?.length || 0, error: iptvError });

      if (iptvData && iptvData.length > 0) {
        // Organizar filmes por categoria da lista IPTV
        const moviesByCategory: { [key: string]: any[] } = {};
        
        iptvData.forEach((channel: any) => {
          const category = channel.category || 'Filmes Diversos';
          if (!moviesByCategory[category]) {
            moviesByCategory[category] = [];
          }
          
          const movieItem: Movie = {
            id: channel.id,
            title: channel.name,
            image: channel.logo || `https://readdy.ai/api/search-image?query=movie%20poster%20$%7Bchannel.name%7D%20cinema%20film%20high%20quality%20professional%20cinematic%20poster&width=300&height=450&seq=${channel.id}&orientation=portrait`,
            rating: 7.5 + Math.random() * 2,
            duration: '2h 15m',
            genre: channel.category || 'Drama',
            year: 2023,
            description: channel.description || `${channel.name} - Da sua lista IPTV`,
            category: channel.category || 'Filmes',
            type: 'movie',
            video_url: channel.url
          };
          
          moviesByCategory[category].push(movieItem);
        });

        const iptvCategories: Category[] = [];
        Object.entries(moviesByCategory).forEach(([categoryName, movies], index) => {
          iptvCategories.push({
            id: 2000 + index,
            name: `${categoryName}`,
            movies: movies,
            showAll: true
          });
        });

        console.log(`✅ Encontrados ${iptvData.length} filmes na tabela iptv_channels`);
        setCategories(iptvCategories);
        setLoading(false);
        return;
      }

      // TERCEIRA TENTATIVA: Verificar localStorage
      console.log("🔍 Verificando localStorage para lista IPTV...");
      const savedChannels = localStorage.getItem('iptv_channels');
      
      if (savedChannels) {
        try {
          const channels = JSON.parse(savedChannels);
          const movieChannels = channels.filter((ch: any) => 
            ch.category?.toLowerCase().includes('filme') ||
            ch.category?.toLowerCase().includes('movie') ||
            ch.category?.toLowerCase().includes('cinema') ||
            ch.name?.toLowerCase().includes('filme')
          );

          if (movieChannels.length > 0) {
            const moviesByCategory: { [key: string]: any[] } = {};
            
            movieChannels.forEach((channel: any) => {
              const category = channel.category || 'Filmes Diversos';
              if (!moviesByCategory[category]) {
                moviesByCategory[category] = [];
              }
              
              const movieItem: Movie = {
                id: channel.id,
                title: channel.name,
                image: channel.logo || `https://readdy.ai/api/search-image?query=movie%20poster%20$%7Bchannel.name%7D%20cinema%20film%20high%20quality%20professional%20cinematic%20poster&width=300&height=450&seq=${channel.id}&orientation=portrait`,
                rating: 7.5 + Math.random() * 2,
                duration: '2h 15m', 
                genre: channel.category || 'Drama',
                year: 2023,
                description: channel.description || `${channel.name} - Do localStorage`,
                category: channel.category || 'Filmes',
                type: 'movie',
                video_url: channel.url
              };
              
              moviesByCategory[category].push(movieItem);
            });

            const localCategories: Category[] = [];
            Object.entries(moviesByCategory).forEach(([categoryName, movies], index) => {
              localCategories.push({
                id: 3000 + index,
                name: `${categoryName} (Local)`,
                movies: movies,
                showAll: true
              });
            });

            console.log(`✅ Encontrados ${movieChannels.length} filmes no localStorage`);
            setCategories(localCategories);
            setLoading(false);
            return;
          }
        } catch (parseError) {
          console.log('❌ Erro ao processar localStorage');
        }
      }

      // SE NÃO ENCONTROU NADA
      console.log('❌ Nenhum filme encontrado em nenhuma fonte');
      setCategories([]);
      setLoading(false);
      
    } catch (error) {
      console.error('❌ Erro ao buscar filmes:', error);
      setCategories([]);
      setLoading(false);
    }
  };

  const playMovie = async (movie: Movie) => {
    try {
      console.log(`🎬 Reproduzindo filme: ${movie.title} (ID: ${movie.id})`);
      
      // Navegar para a página do player com o ID do filme
      navigate(`/movies/${movie.id}`);
    } catch (error) {
      console.error('Erro ao carregar filme:', error);
      // Fallback - navegar mesmo com erro
      navigate(`/movies/${movie.id}`);
    }
  };

  const handleClose = () => {
    setIsPlayerOpen(false);
    setChannel(null);
    navigate('/movies');
  };

  const handleSaveEditorElements = (elements: EditableElement[]) => {
    setEditableElements(elements);
    localStorage.setItem('movies_editable_elements', JSON.stringify(elements));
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
        cat.movies.some(movie => movie.genre.toLowerCase().includes(selectedCategory.toLowerCase()))
      );

  // Filtrar por plataforma (simulação baseada no ID do filme)
  const platformFilteredCategories = selectedPlatform === 'all' 
    ? filteredCategories 
    : filteredCategories.map(cat => ({
        ...cat,
        movies: cat.movies.filter(movie => {
          const movieHash = typeof movie.id === 'string' ? movie.id.length : movie.id;
          switch (selectedPlatform) {
            case 'netflix': return movieHash % 9 === 0 || movieHash % 9 === 1;
            case 'disney': return movieHash % 9 === 2;
            case 'amazon': return movieHash % 9 === 3;
            case 'hbo': return movieHash % 9 === 4;
            case 'globo': return movieHash % 9 === 5;
            case 'paramount': return movieHash % 9 === 6;
            case 'star': return movieHash % 9 === 7;
            case 'apple': return movieHash % 9 === 8;
            default: return true;
          }
        })
      })).filter(cat => cat.movies.length > 0);

  // Obter todos os gêneros únicos
  const allGenres = Array.from(new Set(
    categories.flatMap(cat => cat.movies.map(movie => movie.genre))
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
          <p className="text-white text-xl">Carregando catálogo de filmes...</p>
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

  // Se não há categorias (sem dados), mostrar mensagem mais útil
  if (categories.length === 0 && !loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center max-w-lg mx-auto p-8">
          <i className="ri-movie-line text-8xl text-gray-600 mb-6"></i>
          <h3 className="text-3xl font-bold text-gray-300 mb-4">Catálogo de Filmes Vazio</h3>
          <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-6 mb-8">
            <p className="text-red-400 text-lg mb-4">
              <i className="ri-alert-line mr-2"></i>
              Nenhum filme encontrado no sistema
            </p>
            <div className="text-gray-300 text-left space-y-2">
              <p className="text-sm">✓ Verificamos a tabela <code className="bg-gray-800 px-2 py-1 rounded">filmes_series</code></p>
              <p className="text-sm">✓ Verificamos a tabela <code className="bg-gray-800 px-2 py-1 rounded">iptv_channels</code></p>
              <p className="text-sm">✓ Verificamos o armazenamento local</p>
            </div>
          </div>
          
          <div className="space-y-4">
            <button
              onClick={() => navigate('/filmes-series')}
              className="w-full bg-gradient-to-r from-red-600 to-purple-600 hover:from-red-700 hover:to-purple-700 text-white px-8 py-4 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center text-lg"
            >
              <i className="ri-movie-fill mr-3"></i>
              Ir para Catálogo Completo
            </button>
            
            <button
              onClick={() => navigate('/channels?import=true')}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-lg font-semibold transition-colors flex items-center justify-center text-lg"
            >
              <i className="ri-download-line mr-3"></i>
              Importar Lista M3U
            </button>
            
            <button
              onClick={() => fetchMovieCategories()}
              className="w-full bg-gray-700 hover:bg-gray-600 text-white px-8 py-4 rounded-lg font-semibold transition-colors flex items-center justify-center text-lg"
            >
              <i className="ri-refresh-line mr-3"></i>
              Recarregar Dados
            </button>
          </div>
          
          <div className="mt-8 text-left bg-gray-900/50 rounded-lg p-6">
            <h4 className="text-white font-semibold mb-3 flex items-center">
              <i className="ri-information-line text-blue-400 mr-2"></i>
              Como adicionar filmes:
            </h4>
            <ul className="text-gray-400 text-sm space-y-2">
              <li className="flex items-start">
                <i className="ri-arrow-right-s-line text-red-500 mr-2 mt-0.5"></i>
                Use o botão "Importar Lista M3U" para carregar listas de filmes
              </li>
              <li className="flex items-start">
                <i className="ri-arrow-right-s-line text-red-500 mr-2 mt-0.5"></i>
                Vá para "Catálogo Completo" para ver a interface de importação
              </li>
              <li className="flex items-start">
                <i className="ri-arrow-right-s-line text-red-500 mr-2 mt-0.5"></i>
                Certifique-se que sua lista M3U contenha categorias de filmes
              </li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  // Se não há filmes para mostrar, mostrar mensagem
  if (platformFilteredCategories.length === 0) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <i className="ri-movie-line text-6xl text-gray-600 mb-4"></i>
          <h3 className="text-2xl font-bold text-gray-300 mb-4">Nenhum filme encontrado</h3>
          <p className="text-gray-400 text-lg">Tente selecionar uma plataforma ou categoria diferente</p>
        </div>
      </div>
    );
  }

  if (isMobile) {
    return renderEditableContent(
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
            <h1 className="text-xl font-bold text-white">Filmes</h1>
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
              Todos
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

        {/* Categorias de Filmes - Mobile */}
        <div className="px-4 space-y-6 mb-20">
          {platformFilteredCategories.map((category) => (
            <div key={category.id} className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-white flex items-center">
                  <i className="ri-movie-fill text-red-500 mr-2"></i>
                  {category.name}
                </h2>
                {category.showAll && (
                  <button className="text-red-500 text-sm font-semibold">Ver Todos</button>
                )}
              </div>
              
              <div 
                ref={(el) => scrollRefs.current[`category-${category.id}`] = el}
                className="flex space-x-3 overflow-x-auto scrollbar-hide pb-2"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              >
                {category.movies.map((movie) => (
                  <div 
                    key={movie.id}
                    className="flex-shrink-0 group cursor-pointer"
                    onClick={() => playMovie(movie)}
                  >
                    <div className="relative w-32 h-48 rounded-lg overflow-hidden">
                      <img 
                        src={movie.image}
                        alt={movie.title}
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
                        <span className="text-white text-xs font-semibold">{movie.rating.toFixed(1)}</span>
                      </div>

                      <div className="absolute top-2 left-2">
                        <span className="bg-red-600 text-white px-2 py-1 rounded text-xs font-semibold">
                          FILME
                        </span>
                      </div>
                    </div>
                    
                    <div className="mt-2 w-32">
                      <h3 className="text-white text-sm font-medium line-clamp-2 leading-tight">
                        {movie.title}
                      </h3>
                      <p className="text-gray-400 text-xs mt-1">{movie.duration}</p>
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
              className="flex flex-col items-center space-y-1 p-2 rounded-lg transition-all duration-300 text-gray-400 hover:text-red-5"
            >
              <i className="ri-tv-line text-xl"></i>
              <span className="text-xs font-medium">TV ao Vivo</span>
            </button>
            
            <button className="flex flex-col items-center space-y-1 p-2 rounded-lg transition-all duration-300 text-red-500">
              <i className="ri-movie-fill text-xl"></i>
              <span className="text-xs font-medium">Filmes</span>
            </button>
            
            <button 
              onClick={() => navigate('/series')}
              className="flex flex-col items-center space-y-1 p-2 rounded-lg transition-all duration-300 text-gray-400 hover:text-red-500"
            >
              <i className="ri-play-list-line text-xl"></i>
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
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <div className="flex items-center justify-between px-8 py-6 bg-black/50 backdrop-blur-sm">
        <div className="flex items-center space-x-6">
          <button onClick={() => navigate('/')} className="p-2 hover:bg-white/10 rounded-lg transition-colors">
            <i className="ri-arrow-left-line text-2xl text-white"></i>
          </button>
          <h1 className="text-3xl font-bold text-white flex items-center">
            <i className="ri-movie-fill text-red-500 mr-3"></i>
            Catálogo de Filmes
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
            Todos os Filmes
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
            <div className="text-2xl font-bold text-white">{platformFilteredCategories.reduce((acc, cat) => acc + cat.movies.length, 0)}</div>
            <div className="text-sm text-gray-300">Total de Filmes</div>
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
            <div className="text-2xl font-bold text-white">4K/8K</div>
            <div className="text-sm text-gray-300">Qualidade Premium</div>
          </div>
        </div>
      </div>

      {/* Categorias de Filmes - Desktop */}
      <div className="px-8 space-y-12 pb-12">
        {platformFilteredCategories.map((category) => (
          <div key={category.id} className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-white flex items-center">
                <i className="ri-movie-fill text-red-500 mr-3 text-3xl"></i>
                {category.name}
                <span className="ml-4 text-sm bg-red-600/20 text-red-400 px-3 py-1 rounded-full border border-red-500/30">
                  {category.movies.length} filmes
                </span>
              </h2>
              {category.showAll && (
                <button className="text-white/70 hover:text-white text-lg font-semibold flex items-center group">
                  Ver Todos
                  <i className="ri-arrow-right-line ml-2 group-hover:translate-x-1 transition-transform"></i>
                </button>
              )}
            </div>
            
            <div 
              ref={(el) => scrollRefs.current[`category-${category.id}`] = el}
              className="flex space-x-4 overflow-x-auto scrollbar-hide pb-4"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {category.movies.map((movie) => (
                <div 
                  key={movie.id}
                  className="flex-shrink-0 group cursor-pointer"
                  onClick={() => playMovie(movie)}
                >
                  <div className="relative w-52 h-78 rounded-lg overflow-hidden">
                    <img 
                      src={movie.image}
                      alt={movie.title}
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
                      <span className="text-white text-sm font-semibold">{movie.rating.toFixed(1)}</span>
                    </div>

                    <div className="absolute top-3 left-3">
                      <span className="bg-red-600 text-white px-2 py-1 rounded text-xs font-semibold">
                        FILME
                      </span>
                    </div>

                    <div className="absolute bottom-3 left-3">
                      <span className="bg-black/80 text-white px-2 py-1 rounded text-xs font-semibold">
                        {movie.duration}
                      </span>
                    </div>
                  </div>
                  
                  <div className="mt-3 w-52">
                    <h3 className="text-white text-base font-medium line-clamp-2 leading-tight">
                      {movie.title}
                    </h3>
                    <div className="flex items-center mt-2 space-x-2">
                      <span className="text-gray-500 text-sm">{movie.year}</span>
                      <span className="text-gray-500 text-sm">•</span>
                      <span className="text-gray-500 text-sm">{movie.genre}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MoviesPage;
