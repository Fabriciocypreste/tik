
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import NetflixSlider from '../../components/feature/NetflixSlider';
import CategorySection from './components/CategorySection';
import ReleaseCard from '../../components/feature/ReleaseCard';
import SidebarMenu from '../../components/feature/SidebarMenu';
import CinematicSlider from '../../components/feature/CinematicSlider';
import HeroBanner from '../../components/feature/HeroBanner';
import { supabase } from '../../lib/supabase';
import { movieCategories } from '../../mocks/movieCategories';
import { seriesCategories } from '../../mocks/seriesCategories';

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
  type: 'movie' | 'series' | 'channel';
  video_url?: string;
}

interface Category {
  id: number;
  name: string;
  movies: Movie[];
  showAll?: boolean;
}

interface IPTVChannel {
  id: string;
  name: string;
  url: string;
  logo: string;
  category: string;
  description?: string;
}

const HomePage: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [showTrailer, setShowTrailer] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [iptvChannels, setIptvChannels] = useState<IPTVChannel[]>([]);
  const [loading, setLoading] = useState(true);
  const [favorites, setFavorites] = useState<string[]>([]);
  const scrollRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const navigate = useNavigate();

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Função para buscar canais IPTV do banco de dados
  const fetchIPTVChannels = async () => {
    try {
      const { data, error } = await supabase
        .from('iptv_channels')
        .select('*')
        .limit(100);

      if (error) {
        console.error('Erro ao buscar canais IPTV:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Erro na consulta IPTV:', error);
      return [];
    }
  };

  // Função para organizar canais IPTV por categoria
  const organizeIPTVByCategory = (channels: IPTVChannel[]): Category[] => {
    const categoryMap: { [key: string]: Movie[] } = {};
    
    channels.forEach((channel) => {
      const category = channel.category || 'Canais Gerais';
      
      if (!categoryMap[category]) {
        categoryMap[category] = [];
      }
      
      const movie: Movie = {
        id: channel.id,
        title: channel.name,
        image: channel.logo || `https://ui-avatars.com/api/?name=${encodeURIComponent(channel.name)}&background=dc2626&color=fff&size=400`,
        rating: 8.5,
        duration: 'Ao Vivo',
        genre: category,
        year: 2024,
        description: channel.description || `Canal ${channel.name} - Transmissão ao vivo`,
        category: category,
        type: 'channel' as const,
        video_url: channel.url
      };
      
      categoryMap[category].push(movie);
    });
    
    // Converter o mapa em array de categorias
    const iptvCategories: Category[] = Object.entries(categoryMap).map(([categoryName, movies], index) => ({
      id: index + 1000, // ID alto para evitar conflito
      name: `📺 ${categoryName}`,
      movies: movies,
      showAll: true
    }));
    
    return iptvCategories;
  };

  // Função para converter dados de séries em categorias
  const getSeriesCategories = (): Category[] => {
    const categoriesArray: Category[] = [];
    let categoryId = 3000; // Começar com ID alto para evitar conflito

    Object.entries(seriesCategories).forEach(([key, categoryData]) => {
      const movies: Movie[] = categoryData.series.map((series: any) => ({
        id: series.id,
        title: series.title,
        image: series.poster,
        rating: series.rating,
        duration: '45min',
        genre: series.genre,
        year: series.year,
        description: series.description,
        category: series.genre,
        type: 'series' as const,
        video_url: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
      }));

      categoriesArray.push({
        id: categoryId++,
        name: categoryData.name,
        movies: movies,
        showAll: true
      });
    });

    return categoriesArray;
  };

  // Função para converter dados mock em categorias
  const getMockCategories = (): Category[] => {
    const categoriesArray: Category[] = [];
    let categoryId = 2000; // Começar com ID alto para evitar conflito

    Object.entries(movieCategories).forEach(([key, categoryData]) => {
      const movies: Movie[] = categoryData.movies.map((movie: any) => ({
        id: movie.id,
        title: movie.title,
        image: movie.poster,
        rating: movie.rating,
        duration: '2h 15m',
        genre: movie.genre,
        year: movie.year,
        description: movie.description,
        category: movie.genre,
        type: 'movie',
        video_url: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
      }));

      categoriesArray.push({
        id: categoryId++,
        name: categoryData.name,
        movies: movies,
        showAll: true
      });
    });

    return categoriesArray;
  };

  // Função para separar filmes e séries
  const separateMoviesAndSeries = (allCategories: Category[]) => {
    const movieCategories: Category[] = [];
    const seriesCategories: Category[] = [];
    const iptvCategories: Category[] = [];

    allCategories.forEach(category => {
      // Verificação robusta para evitar erros
      if (!category || !category.name || !Array.isArray(category.movies)) {
        return; // Pular categorias inválidas
      }
      
      const categoryName = category.name;
      
      if (categoryName.includes('📺')) {
        iptvCategories.push(category);
      } else if (category.movies.some(movie => movie.type === 'series') || 
                 categoryName.includes('Série') || 
                 categoryName.includes('Drama') ||
                 categoryName.includes('Comédia') ||
                 categoryName.includes('K-Drama') ||
                 categoryName.includes('Brasileiras') ||
                 categoryName.includes('Tendências')) {
        seriesCategories.push(category);
      } else {
        movieCategories.push(category);
      }
    });

    return { movieCategories, seriesCategories, iptvCategories };
  };

  // Função para buscar filmes do banco de dados e combinar com categorias mock
  useEffect(() => {
    const fetchMoviesFromDatabase = async () => {
      try {
        setLoading(true);
        
        // Buscar canais IPTV
        const iptvData = await fetchIPTVChannels();
        setIptvChannels(iptvData);
        
        // Buscar filmes usando a Edge Function
        const { data, error } = await supabase.functions.invoke('get-movies')

        let databaseCategories: Category[] = [];
        
        if (data && data.categories && data.categories.length > 0) {
          databaseCategories = data.categories;
        }

        // Organizar canais IPTV por categoria
        const iptvCategories = organizeIPTVByCategory(iptvData);
        
        // Obter categorias de séries
        const seriesCategoriesData = getSeriesCategories();
        
        // Combinar categorias do banco, IPTV, séries e filmes mock
        const allCategories = [
          ...iptvCategories,
          ...seriesCategoriesData,
          ...databaseCategories,
          ...getMockCategories()
        ];

        const { movieCategories: movies, seriesCategories: series, iptvCategories: iptv } = separateMoviesAndSeries(allCategories);
        
        // Organizar na ordem: IPTV, Filmes, Séries
        setCategories([...iptv, ...movies, ...series]);
      } catch (error) {
        console.error('Erro ao buscar filmes:', error);
        // Fallback com categorias de séries e mock
        setCategories([...getSeriesCategories(), ...getMockCategories()]);
      } finally {
        setLoading(false);
      }
    };

    fetchMoviesFromDatabase();
  }, []);

  const handleChannelClick = (channel: any) => {
    playMovie(channel);
  };

  const handleToggleFavorite = (channelId: string) => {
    setFavorites(prev => 
      prev.includes(channelId) 
        ? prev.filter(id => id !== channelId)
        : [...prev, channelId]
    );
  };

  const handleSaveToList = (channel: any) => {
    console.log('Salvar na lista:', channel.name);
  };

  const openTrailer = (movie: Movie) => {
    setSelectedMovie(movie);
    setShowTrailer(true);
  };

  const closeTrailer = () => {
    setShowTrailer(false);
    setSelectedMovie(null);
  };

  // Generate comprehensive movie/series data exactly like the image
  const generateComprehensiveMovieData = (): Category[] => {
    const netflixCategories: Category[] = [
      {
        id: 1,
        name: "Séries Populares no Brasil",
        movies: [
          {
            id: 1,
            title: "Round 6",
            image: "https://readdy.ai/api/search-image?query=Squid%20Game%20Netflix%20series%20Korean%20drama%20with%20participants%20in%20green%20tracksuits%20and%20pink%20guards%20with%20masks%20deadly%20competition%20survival%20thriller%20poster&width=300&height=450&seq=squid1&orientation=portrait",
            rating: 9.2,
            duration: "1h",
            genre: "Thriller",
            year: 2021,
            description: "Centenas de pessoas endividadas competem em jogos infantis mortais por um prêmio milionário.",
            category: "Thriller",
            type: "series"
          },
          {
            id: 2,
            title: "La Casa de Papel",
            image: "https://readdy.ai/api/search-image?query=Money%20Heist%20La%20Casa%20de%20Papel%20Netflix%20series%20with%20Salvador%20Dali%20masks%20red%20jumpsuits%20heist%20drama%20Spanish%20thriller%20poster&width=300&height=450&seq=casa1&orientation=portrait",
            rating: 9.0,
            duration: "1h",
            genre: "Crime",
            year: 2017,
            description: "Um criminoso conhecido como O Professor recruta oito assaltantes para uma missão na Casa da Moeda da Espanha.",
            category: "Crime",
            type: "series"
          },
          {
            id: 3,
            title: "Stranger Things",
            image: "https://readdy.ai/api/search-image?query=Stranger%20Things%20Netflix%20series%201980s%20supernatural%20horror%20with%20teenagers%20Hawkins%20laboratory%20Upside%20Down%20monster%20Demogorgon%20poster&width=300&height=450&seq=st1&orientation=portrait",
            rating: 8.8,
            duration: "50min",
            genre: "Ficção Científica",
            year: 2016,
            description: "Quando um garoto desaparece, uma cidade descobre um mistério envolvendo experimentos secretos.",
            category: "Ficção Científica",
            type: "series"
          },
          {
            id: 4,
            title: "The Witcher",
            image: "https://readdy.ai/api/search-image?query=The%20Witcher%20Netflix%20series%20Henry%20Cavill%20as%20Geralt%20of%20Rivia%20fantasy%20medieval%20magic%20monsters%20sword%20poster&width=300&height=450&seq=witcher1&orientation=portrait",
            rating: 8.5,
            duration: "1h",
            genre: "Fantasia",
            year: 2019,
            description: "O bruxo Geralt de Rívia encontra seu destino em um mundo turbulento onde as pessoas são mais perversas que as bestas.",
            category: "Fantasia",
            type: "series"
          },
          {
            id: 5,
            title: "Bridgerton",
            image: "https://readdy.ai/api/search-image?query=Bridgerton%20Netflix%20period%20romance%20series%20Regency%20era%20ballroom%20elegant%20costumes%20British%20aristocracy%20romantic%20drama%20poster&width=300&height=450&seq=bridg1&orientation=portrait",
            rating: 8.2,
            duration: "1h",
            genre: "Romance",
            year: 2020,
            description: "Ambientada na Era Regência de Londres, esta série segue a vida amorosa dos membros da poderosa família Bridgerton.",
            category: "Romance",
            type: "series"
          },
          {
            id: 6,
            title: "Dark",
            image: "https://readdy.ai/api/search-image?query=Dark%20Netflix%20German%20series%20time%20travel%20mystery%20cave%20portal%20nuclear%20plant%20family%20generations%20thriller%20poster&width=300&height=450&seq=dark1&orientation=portrait",
            rating: 9.1,
            duration: "1h",
            genre: "Ficção Científica",
            year: 2017,
            description: "Uma criança desaparecida expõe os segredos de quatro famílias em uma pequena cidade alemã.",
            category: "Ficção Científica",
            type: "series"
          }
        ],
        showAll: true
      },
      {
        id: 2,
        name: "Minha Lista",
        movies: [
          {
            id: 7,
            title: "Emily in Paris",
            image: "https://readdy.ai/api/search-image?query=Emily%20in%20Paris%20Netflix%20romantic%20comedy%20series%20Lily%20Collins%20fashion%20Paris%20Eiffel%20Tower%20romantic%20comedy%20poster&width=300&height=450&seq=emily1&orientation=portrait",
            rating: 7.8,
            duration: "30min",
            genre: "Comédia",
            year: 2020,
            description: "Uma executiva americana se muda para Paris por trabalho e enfrenta desafios na carreira, amizade e romance.",
            category: "Comédia",
            type: "series"
          },
          {
            id: 8,
            title: "Ozark",
            image: "https://readdy.ai/api/search-image?query=Ozark%20Netflix%20crime%20drama%20series%20Jason%20Bateman%20money%20laundering%20family%20lake%20house%20thriller%20poster&width=300&height=450&seq=ozark1&orientation=portrait",
            rating: 8.9,
            duration: "1h",
            genre: "Crime",
            year: 2017,
            description: "Um consultor financeiro arrasta sua família do subúrbio de Chicago para os Ozarks do Missouri.",
            category: "Crime",
            type: "series"
          },
          {
            id: 9,
            title: "The Crown",
            image: "https://readdy.ai/api/search-image?query=The%20Crown%20Netflix%20British%20royal%20family%20Queen%20Elizabeth%20II%20historical%20drama%20palace%20crown%20jewels%20poster&width=300&height=450&seq=crown1&orientation=portrait",
            rating: 8.7,
            duration: "1h",
            genre: "Drama",
            year: 2016,
            description: "Esta série dramática segue a vida política rivalidades da Rainha Elizabeth II.",
            category: "Drama",
            type: "series"
          },
          {
            id: 10,
            title: "Narcos",
            image: "https://readdy.ai/api/search-image?query=Narcos%20Netflix%20crime%20series%20Pablo%20Escobar%20Colombia%20drug%20cartel%20DEA%20agents%201980s%20crime%20drama%20poster&width=300&height=450&seq=narcos1&orientation=portrait",
            rating: 8.8,
            duration: "50min",
            genre: "Crime",
            year: 2015,
            description: "A verdadeira história da guerra contra as drogas, focada no infame chefe do cartel Pablo Escobar.",
            category: "Crime",
            type: "series"
          },
          {
            id: 11,
            title: "Sex Education",
            image: "https://readdy.ai/api/search-image?query=Sex%20Education%20Netflix%20teen%20comedy%20series%20high%20school%20students%20British%20coming%20of%20age%20romance%20poster&width=300&height=450&seq=sexed1&orientation=portrait",
            rating: 8.3,
            duration: "45min",
            genre: "Comédia",
            year: 2019,
            description: "Um adolescente inseguro se torna o terapeuta sexual não oficial de sua escola.",
            category: "Comédia",
            type: "series"
          },
          {
            id: 12,
            title: "The Umbrella Academy",
            image: "https://readdy.ai/api/search-image?query=The%20Umbrella%20Academy%20Netflix%20series%20dysfunctional%20family%20superpowers%20apocalypse%20umbrella%20academy%20poster&width=300&height=450&seq=umbrella1&orientation=portrait",
            rating: 8.1,
            duration: "50min",
            genre: "Ficção Científica",
            year: 2019,
            description: "Uma família disfuncional de super-heróis adotivos se reúne para resolver o mistério da morte de seu pai.",
            category: "Ficção Científica",
            type: "series"
          }
        ],
        showAll: true
      },
      {
        id: 3,
        name: "Tendências",
        movies: [
          {
            id: 13,
            title: "Wednesday",
            image: "https://readdy.ai/api/search-image?query=Wednesday%20Addams%20Netflix%20series%20Jenna%20Ortega%20gothic%20school%20Nevermore%20Academy%20supernatural%20mystery%20dark%20comedy%20poster&width=300&height=450&seq=wed1&orientation=portrait",
            rating: 8.9,
            duration: "45min",
            genre: "Comédia",
            year: 2022,
            description: "Wednesday Addams navega por seus anos na Academia Nevermore.",
            category: "Comédia",
            type: "series"
          },
          {
            id: 14,
            title: "Ginny & Georgia",
            image: "https://readdy.ai/api/search-image?query=Ginny%20and%20Georgia%20Netflix%20family%20drama%20series%20mother%20daughter%20relationship%20small%20town%20secrets%20poster&width=300&height=450&seq=ginny1&orientation=portrait",
            rating: 7.9,
            duration: "50min",
            genre: "Drama",
            year: 2021,
            description: "Uma mãe jovem e livre-espírito e sua filha adolescente intelectual chegam a uma nova cidade.",
            category: "Drama",
            type: "series"
          },
          {
            id: 15,
            title: "You",
            image: "https://readdy.ai/api/search-image?query=You%20Netflix%20psychological%20thriller%20series%20Penn%20Badgley%20stalker%20obsession%20social%20media%20dark%20romance%20poster&width=300&height=450&seq=you1&orientation=portrait",
            rating: 8.4,
            duration: "45min",
            genre: "Thriller",
            year: 2018,
            description: "Um gerente de livraria apaixonado usa a internet e as redes sociais para se aproximar de seu interesse amoroso.",
            category: "Thriller",
            type: "series"
          },
          {
            id: 16,
            title: "Cobra Kai",
            image: "https://readdy.ai/api/search-image?query=Cobra%20Kai%20Netflix%20series%20Karate%20Kid%20sequel%20martial%20arts%20dojo%20rivalry%20Johnny%20Lawrence%20Daniel%20LaRusso%20poster&width=300&height=450&seq=cobra1&orientation=portrait",
            rating: 8.7,
            duration: "30min",
            genre: "Drama",
            year: 2018,
            description: "Décadas após o torneio que mudou suas vidas, a rivalidade entre Johnny e Daniel é reacendida.",
            category: "Drama",
            type: "series"
          },
          {
            id: 17,
            title: "Outer Banks",
            image: "https://readdy.ai/api/search-image?query=Outer%20Banks%20Netflix%20teen%20adventure%20series%20treasure%20hunt%20beach%20North%20Carolina%20summer%20romance%20poster&width=300&height=450&seq=outer1&orientation=portrait",
            rating: 8.0,
            duration: "50min",
            genre: "Aventura",
            year: 2020,
            description: "Um grupo de adolescentes nos Outer Banks da Carolina do Norte busca por um tesouro lendário.",
            category: "Aventura",
            type: "series"
          },
          {
            id: 18,
            title: "Elite",
            image: "https://readdy.ai/api/search-image?query=Elite%20Netflix%20Spanish%20teen%20drama%20series%20private%20school%20murder%20mystery%20luxury%20class%20conflict%20poster&width=300&height=450&seq=elite1&orientation=portrait",
            rating: 8.2,
            duration: "50min",
            genre: "Drama",
            year: 2018,
            description: "Quando três estudantes de classe trabalhadora se matriculam numa escola de elite da Espanha, o conflito de classes resulta em assassinato.",
            category: "Drama",
            type: "series"
          }
        ],
        showAll: true
      },
      {
        id: 4,
        name: "Séries Originais Netflix",
        movies: [
          {
            id: 19,
            title: "Black Mirror",
            image: "https://readdy.ai/api/search-image?query=Black%20Mirror%20Netflix%20anthology%20series%20technology%20dystopian%20future%20digital%20society%20sci-fi%20horror%20poster&width=300&height=450&seq=black1&orientation=portrait",
            rating: 8.8,
            duration: "1h",
            genre: "Ficção Científica",
            year: 2011,
            description: "Uma antologia de ficção científica que explora um futuro próximo onde a tecnologia revela o lado mais sombrio da natureza humana.",
            category: "Ficção Científica",
            type: "series"
          },
          {
            id: 20,
            title: "Orange Is the New Black",
            image: "https://readdy.ai/api/search-image?query=Orange%20Is%20the%20New%20Black%20Netflix%20prison%20drama%20series%20women%20inmates%20diverse%20cast%20social%20issues%20poster&width=300&height=450&seq=orange1&orientation=portrait",
            rating: 8.1,
            duration: "1h",
            genre: "Drama",
            year: 2013,
            description: "A vida de Piper Chapman é virada de cabeça para baixo quando um crime que ela cometeu uma década atrás resulta em sua prisão.",
            category: "Drama",
            type: "series"
          },
          {
            id: 21,
            title: "Mindhunter",
            image: "https://readdy.ai/api/search-image?query=Mindhunter%20Netflix%20crime%20series%20FBI%20serial%20killers%20psychological%20profiling%201970s%20crime%20investigation%20poster&width=300&height=450&seq=mind1&orientation=portrait",
            rating: 8.6,
            duration: "1h",
            genre: "Crime",
            year: 2017,
            description: "No final dos anos 1970, dois agentes do FBI expandem a psicologia criminal e realizam as primeiras investigações de serial killers.",
            category: "Crime",
            type: "series"
          },
          {
            id: 22,
            title: "Russian Doll",
            image: "https://readdy.ai/api/search-image?query=Russian%20Doll%20Netflix%20series%20Natasha%20Lyonne%20time%20loop%20dark%20comedy%20supernatural%20mystery%20New%20York%20poster&width=300&height=450&seq=russian1&orientation=portrait",
            rating: 8.2,
            duration: "30min",
            genre: "Comédia",
            year: 2019,
            description: "Uma mulher fica presa em um loop temporal, morrendo repetidamente na noite de seu 36º aniversário.",
            category: "Comédia",
            type: "series"
          },
          {
            id: 23,
            title: "The Queen's Gambit",
            image: "https://readdy.ai/api/search-image?query=The%20Queens%20Gambit%20Netflix%20chess%20prodigy%20Anya%20Taylor-Joy%201960s%20addiction%20talent%20competition%20poster&width=300&height=450&seq=queen1&orientation=portrait",
            rating: 8.5,
            duration: "1h",
            genre: "Drama",
            year: 2020,
            description: "Uma jovem órfã se torna um prodígio do xadrez enquanto luta contra o vício em drogas e álcool.",
            category: "Drama",
            type: "series"
          },
          {
            id: 24,
            title: "Stranger Things 4",
            image: "https://readdy.ai/api/search-image?query=Stranger%20Things%20season%204%20Netflix%20series%20Upside%20Down%20Vecna%20horror%20supernatural%201980s%20teens%20poster&width=300&height=450&seq=st4&orientation=portrait",
            rating: 9.0,
            duration: "1h",
            genre: "Horror",
            year: 2022,
            description: "A quarta temporada de Stranger Things traz novos horrores do Mundo Invertido.",
            category: "Horror",
            type: "series"
          }
        ],
        showAll: true
      },
      {
        id: 5,
        name: "Baseado em uma História Real",
        movies: [
          {
            id: 25,
            title: "Tiger King",
            image: "https://readdy.ai/api/search-image?query=Tiger%20King%20Netflix%20true%20crime%20documentary%20Joe%20Exotic%20big%20cats%20zoo%20eccentric%20character%20poster&width=300&height=450&seq=tiger1&orientation=portrait",
            rating: 7.8,
            duration: "45min",
            genre: "Documentário",
            year: 2020,
            description: "A história bizarra de Joe Exotic, proprietário de um zoológico de grandes felinos no Oklahoma.",
            category: "Documentário",
            type: "series"
          },
          {
            id: 26,
            title: "Making a Murderer",
            image: "https://readdy.ai/api/search-image?query=Making%20a%20Murderer%20Netflix%20true%20crime%20documentary%20Steven%20Avery%20wrongful%20conviction%20justice%20system%20poster&width=300&height=450&seq=murder1&orientation=portrait",
            rating: 8.6,
            duration: "1h",
            genre: "Documentário",
            year: 2015,
            description: "A história de Steven Avery, condenado por estupro e posteriormente inocentado, apenas para ser acusado de assassinato.",
            category: "Documentário",
            type: "series"
          },
          {
            id: 27,
            title: "The Keepers",
            image: "https://readdy.ai/api/search-image?query=The%20Keepers%20Netflix%20true%20crime%20documentary%20Catholic%20Church%20nun%20murder%20Baltimore%20investigation%20poster&width=300&height=450&seq=keep1&orientation=portrait",
            rating: 8.2,
            duration: "1h",
            genre: "Documentário",
            year: 2017,
            description: "A investigação não resolvida do assassinato de uma freira católica expõe segredos e traumas em uma comunidade de Baltimore.",
            category: "Documentário",
            type: "series"
          },
          {
            id: 28,
            title: "Wild Wild Country",
            image: "https://readdy.ai/api/search-image?query=Wild%20Wild%20Country%20Netflix%20documentary%20cult%20Oregon%20Rajneesh%20community%201980s%20controversial%20religious%20movement%20poster&width=300&height=450&seq=wild1&orientation=portrait",
            rating: 8.4,
            duration: "1h",
            genre: "Documentário",
            year: 2018,
            description: "A história controversa de um guru indiano e sua utopia no Oregon nos anos 1980.",
            category: "Documentário",
            type: "series"
          },
          {
            id: 29,
            title: "Evil Genius",
            image: "https://readdy.ai/api/search-image?query=Evil%20Genius%20Netflix%20true%20crime%20documentary%20pizza%20bomber%20Pennsylvania%20bank%20robbery%20twisted%20crime%20poster&width=300&height=450&seq=evil1&orientation=portrait",
            rating: 7.9,
            duration: "45min",
            genre: "Documentário",
            year: 2018,
            description: "A história bizarra e trágica do 'Pizza Bomber' e o esquema criminoso por trás dele.",
            category: "Documentário",
            type: "series"
          },
          {
            id: 30,
            title: "The Staircase",
            image: "https://readdy.ai/api/search-image?query=The%20Staircase%20Netflix%20true%20crime%20documentary%20Michael%20Peterson%20murder%20trial%20justice%20system%20stairs%20poster&width=300&height=450&seq=stair1&orientation=portrait",
            rating: 8.1,
            duration: "1h",
            genre: "Documentário",
            year: 2018,  
            description: "O julgamento de Michael Peterson pelo assassinato de sua esposa na escada de sua casa.",
            category: "Documentário",
            type: "series"
          }
        ],
        showAll: true
      },
      {
        id: 6,
        name: "Comédia",
        movies: [
          {
            id: 31,
            title: "The Good Place",
            image: "https://readdy.ai/api/search-image?query=The%20Good%20Place%20Netflix%20comedy%20series%20afterlife%20ethics%20philosophy%20Kristen%20Bell%20Ted%20Danson%20heaven%20poster&width=300&height=450&seq=good1&orientation=portrait",
            rating: 8.8,
            duration: "22min",
            genre: "Comédia",
            year: 2016,
            description: "Uma mulher luta para se tornar uma pessoa melhor no pós-vida.",
            category: "Comédia",
            type: "series"
          },
          {
            id: 32,
            title: "Brooklyn Nine-Nine",
            image: "https://readdy.ai/api/search-image?query=Brooklyn%20Nine-Nine%20comedy%20series%20police%20precinct%20Andy%20Samberg%20workplace%20comedy%20diverse%20cast%20poster&width=300&height=450&seq=b99&orientation=portrait",
            rating: 8.4,
            duration: "22min",
            genre: "Comédia",
            year: 2013,
            description: "A história hilária de um grupo de detetives em um distrito policial do Brooklyn.",
            category: "Comédia",
            type: "series"
          },
          {
            id: 33,
            title: "Schitt's Creek",
            image: "https://readdy.ai/api/search-image?query=Schitts%20Creek%20comedy%20series%20wealthy%20family%20loses%20money%20small%20town%20Canadian%20comedy%20poster&width=300&height=450&seq=schitt1&orientation=portrait",
            rating: 8.7,
            duration: "22min",
            genre: "Comédia",
            year: 2015,
            description: "Uma família rica perde tudo e é forçada a viver em uma pequena cidade que comprou como piada.",
            category: "Comédia",
            type: "series"
          },
          {
            id: 34,
            title: "Never Have I Ever",
            image: "https://readdy.ai/api/search-image?query=Never%20Have%20I%20Ever%20Netflix%20teen%20comedy%20series%20Indian%20American%20high%20school%20coming%20of%20age%20Mindy%20Kaling%20poster&width=300&height=450&seq=never1&orientation=portrait",
            rating: 8.0,
            duration: "30min",
            genre: "Comédia",
            year: 2020,
            description: "Uma estudante do ensino médio lida com a perda de seu pai enquanto navega pela adolescência.",
            category: "Comédia",
            type: "series"
          },
          {
            id: 35,
            title: "Space Force",
            image: "https://readdy.ai/api/search-image?query=Space%20Force%20Netflix%20comedy%20series%20Steve%20Carell%20military%20space%20program%20government%20satire%20poster&width=300&height=450&seq=space1&orientation=portrait",
            rating: 7.2,
            duration: "30min",
            genre: "Comédia",
            year: 2020,
            description: "Um general decorado é encarregado de estabelecer a sexta divisão das Forças Armadas dos EUA: a Força Espacial.",
            category: "Comédia",
            type: "series"
          },
          {
            id: 36,
            title: "Dead to Me",
            image: "https://readdy.ai/api/search-image?query=Dead%20to%20Me%20Netflix%20dark%20comedy%20series%20Christina%20Applegate%20Linda%20Cardellini%20friendship%20grief%20secrets%20poster&width=300&height=450&seq=dead1&orientation=portrait",
            rating: 8.0,
            duration: "30min",
            genre: "Comédia",
            year: 2019,
            description: "Uma viúva poderosa e uma mulher de espírito livre formam uma amizade improvável após se conhecerem em um grupo de apoio.",
            category: "Comédia",
            type: "series"
          }
        ],
        showAll: true
      },
      {
        id: 7,
        name: "Drama",
        movies: [
          {
            id: 37,
            title: "This Is Us",
            image: "https://readdy.ai/api/search-image?query=This%20Is%20Us%20family%20drama%20series%20multiple%20generations%20emotional%20storylines%20Mandy%20Moore%20Sterling%20K%20Brown%20poster&width=300&height=450&seq=this1&orientation=portrait",
            rating: 8.7,
            duration: "42min",
            genre: "Drama",
            year: 2016,
            description: "A vida de uma família única ao longo de várias décadas.",
            category: "Drama",
            type: "series"
          },
          {
            id: 38,
            title: "The Handmaid's Tale",
            image: "https://readdy.ai/api/search-image?query=The%20Handmaids%20Tale%20dystopian%20drama%20series%20Elisabeth%20Moss%20red%20robes%20white%20bonnets%20totalitarian%20regime%20poster&width=300&height=450&seq=hand1&orientation=portrait",
            rating: 8.4,
            duration: "52min",
            genre: "Drama",
            year: 2017,
            description: "Em uma sociedade distópica, mulheres férteis são forçadas a dar à luz para a elite governante.",
            category: "Drama",
            type: "series"
          },
          {
            id: 39,
            title: "Big Little Lies",
            image: "https://readdy.ai/api/search-image?query=Big%20Little%20Lies%20HBO%20drama%20series%20Reese%20Witherspoon%20Nicole%20Kidman%20wealthy%20mothers%20dark%20secrets%20poster&width=300&height=450&seq=big1&orientation=portrait",
            rating: 8.5,
            duration: "50min",
            genre: "Drama",
            year: 2017,
            description: "As aparentemente perfeitas vidas de três mães da Califórnia se desenrolam até o ponto de assassinato.",
            category: "Drama",
            type: "series"
          },
          {
            id: 40,
            title: "Succession",
            image: "https://readdy.ai/api/search-image?query=Succession%20HBO%20drama%20series%20media%20empire%20family%20dynasty%20power%20struggle%20corporate%20politics%20poster&width=300&height=450&seq=succ1&orientation=portrait",
            rating: 9.0,
            duration: "1h",
            genre: "Drama",
            year: 2018,
            description: "A família Roy controla um dos maiores conglomerados de mídia e entretenimento do mundo.",
            category: "Drama",
            type: "series"
          },
          {
            id: 41,
            title: "Mare of Easttown",
            image: "https://readdy.ai/api/search-image?query=Mare%20of%20Easttown%20HBO%20crime%20drama%20series%20Kate%20Winslet%20detective%20small%20town%20murder%20investigation%20poster&width=300&height=450&seq=mare1&orientation=portrait",
            rating: 8.6,
            duration: "1h",
            genre: "Drama",
            year: 2021,
            description: "Uma detetive local investiga um assassinato em sua pequena cidade da Pensilvânia.",
            category: "Drama",
            type: "series"
          },
          {
            id: 42,
            title: "The Night Of",
            image: "https://readdy.ai/api/search-image?query=The%20Night%20Of%20HBO%20crime%20drama%20series%20murder%20trial%20justice%20system%20New%20York%20City%20legal%20thriller%20poster&width=300&height=450&seq=night1&orientation=portrait",
            rating: 8.5,
            duration: "1h",
            genre: "Drama",
            year: 2016,
            description: "Após uma noite que não consegue lembrar, um jovem pakistano-americano acorda ao lado de uma mulher morta.",
            category: "Drama",
            type: "series"
          }
        ],
        showAll: true
      },
      {
        id: 8,
        name: "Ficção Científica e Fantasia",
        movies: [
          {
            id: 43,
            title: "The Mandalorian",
            image: "https://readdy.ai/api/search-image?query=The%20Mandalorian%20Star%20Wars%20series%20Disney%20Plus%20bounty%20hunter%20Baby%20Yoda%20Grogu%20space%20western%20poster&width=300&height=450&seq=mando1&orientation=portrait",
            rating: 8.8,
            duration: "40min",
            genre: "Ficção Científica",
            year: 2019,
            description: "Um caçador de recompensas mandaloriano navega pelas franjas da galáxia, longe da autoridade da Nova República.",
            category: "Ficção Científica",
            type: "series"
          },
          {
            id: 44,
            title: "Westworld",
            image: "https://readdy.ai/api/search-image?query=Westworld%20HBO%20sci-fi%20series%20artificial%20intelligence%20robot%20hosts%20western%20theme%20park%20consciousness%20poster&width=300&height=450&seq=west1&orientation=portrait",
            rating: 8.6,
            duration: "1h",
            genre: "Ficção Científica",
            year: 2016,
            description: "Um parque temático do Velho Oeste povoado por androides permite que os visitantes vivam fantasias sem consequências.",
            category: "Ficção Científica",
            type: "series"
          },
          {
            id: 45,
            title: "The Boys",
            image: "https://readdy.ai/api/search-image?query=The%20Boys%20Amazon%20Prime%20superhero%20series%20dark%20comedy%20corrupt%20superhumans%20vigilantes%20anti-hero%20poster&width=300&height=450&seq=boys1&orientation=portrait",
            rating: 8.8,
            duration: "1h",
            genre: "Ficção Científica",
            year: 2019,
            description: "Um grupo de vigilantes combate super-heróis corruptos que abusam de seus superpoderes.",
            category: "Ficção Científica",
            type: "series"
          },
          {
            id: 46,
            title: "Lovecraft Country",
            image: "https://readdy.ai/api/search-image?query=Lovecraft%20Country%20HBO%20horror%20series%201950s%20racism%20supernatural%20cosmic%20horror%20African%20American%20family%20poster&width=300&height=450&seq=love1&orientation=portrait",
            rating: 7.8,
            duration: "1h",
            genre: "Horror",
            year: 2020,
            description: "Um jovem afro-americano embarca numa jornada através dos Estados Unidos dos anos 1950 em busca de seu pai desaparecido.",
            category: "Horror",
            type: "series"
          },
          {
            id: 47,
            title: "Raised by Wolves",
            image: "https://readdy.ai/api/search-image?query=Raised%20by%20Wolves%20HBO%20Max%20sci-fi%20series%20androids%20alien%20planet%20children%20post-apocalyptic%20future%20poster&width=300&height=450&seq=raised1&orientation=portrait",
            rating: 7.9,
            duration: "50min",
            genre: "Ficção Científica",
            year: 2020,
            description: "Dois androides são encarregados de criar crianças humanas em um planeta misterioso.",
            category: "Ficção Científica",
            type: "series"
          },
          {
            id: 48,
            title: "Shadow and Bone",
            image: "https://readdy.ai/api/search-image?query=Shadow%20and%20Bone%20Netflix%20fantasy%20series%20Grisha%20magic%20powers%20Russia-inspired%20world%20young%20adult%20adaptation%20poster&width=300&height=450&seq=shadow1&orientation=portrait",
            rating: 7.7,
            duration: "1h",
            genre: "Fantasia",
            year: 2021,
            description: "Em um mundo dilacerado pela guerra, uma jovem soldado descobre um poder mágico que pode unir seu país.",
            category: "Fantasia",
            type: "series"
          }
        ],
        showAll: true
      }
    ];

    return netflixCategories;
  };

  useEffect(() => {
    const initializeData = () => {
      setLoading(true);
      
      // Generate comprehensive Netflix-style data
      const netflixData = generateComprehensiveMovieData();
      setCategories(netflixData);
      
      setLoading(false);
    };

    initializeData();
  }, []);

  const playMovie = async (movie: Movie) => {
    try {
      setIsPlaying(true);
      
      // Navigate to appropriate page
      setTimeout(() => {
        if (movie.type === 'movie') {
          navigate(`/movies/${movie.id}`, { state: { movieData: movie } });
        } else if (movie.type === 'series') {
          navigate(`/series/${movie.id}`, { state: { movieData: movie } });
        } else {
          navigate(`/channels/${movie.id}`, { state: { movieData: movie } });
        }
        setIsPlaying(false);
      }, 1000);
    } catch (error) {
      console.error('Erro ao carregar filme:', error);
      setIsPlaying(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-red-600 border-t-transparent rounded-full animate-spin mb-4 mx-auto"></div>
          <p className="text-xl">Carregando catálogo...</p>
        </div>
      </div>
    );
  }

  if (isMobile) {
    return (
      <div className="min-h-screen bg-black text-white">
        {/* Status Bar */}
        <div className="flex justify-between items-center px-4 py-2 text-white text-sm font-medium bg-black/95">
          <span>9:41</span>
          <div className="flex items-center space-x-1">
            <i className="ri-signal-wifi-fill text-base"></i>
            <i className="ri-battery-fill text-base"></i>
          </div>
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-black/95">
          <div className="flex items-center space-x-3">
            <div className="relative w-10 h-8 rounded-lg flex items-center justify-center">
              <img 
                src="https://static.readdy.ai/image/df8cac4e7f634df43acfe72c95200b4a/329cf79860a97269851a7897f64960f3.png"
                alt="AppPito Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <span className="text-white font-bold text-lg">AppPito</span>
          </div>
          <div className="flex items-center space-x-4">
            <button className="p-2 hover:bg-white/10 rounded-full transition-colors">
              <i className="ri-search-line text-xl text-white"></i>
            </button>
            <button className="p-2 hover:bg-white/10 rounded-full transition-colors">
              <i className="ri-notification-3-line text-xl text-white"></i>
            </button>
          </div>
        </div>

        {/* Featured Content - Full Screen Hero */}
        <div className="relative mb-6">
          <div className="relative h-screen overflow-hidden">
            <img 
              src="https://readdy.ai/api/search-image?query=Netflix%20style%20dark%20cinematic%20scene%20with%20mysterious%20atmosphere%20featuring%20Money%20Heist%20La%20Casa%20de%20Papel%20characters%20in%20red%20jumpsuits%20and%20Salvador%20Dali%20masks%2C%20dramatic%20lighting%20with%20shadows%20and%20red%20accents%2C%20professional%20movie%20poster%20quality%20with%20dark%20background%20for%20perfect%20text%20overlay&width=400&height=800&seq=mobilehero1&orientation=portrait"
              alt="Featured Content"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent"></div>
            
            {/* Genre Tags */}
            <div className="absolute top-20 left-4 flex flex-wrap gap-2">
              <span className="bg-red-600/90 text-white px-3 py-1 rounded-full text-xs font-semibold">Crime</span>
              <span className="bg-white/20 text-white px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-sm">Drama</span>
              <span className="bg-white/20 text-white px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-sm">Thriller</span>
            </div>
            
            <div className="absolute bottom-32 left-0 right-0 px-4">
              <div className="flex items-center mb-3">
                <i className="ri-star-fill text-yellow-400 text-lg mr-2"></i>
                <span className="text-yellow-400 font-bold text-lg">9.4</span>
                <span className="text-white/70 ml-2 text-sm">• 2h 6m</span>
              </div>
              
              <h1 className="text-4xl font-bold mb-3 leading-tight text-white drop-shadow-lg">
                Money Heist
              </h1>
              
              <p className="text-gray-200 text-base mb-6 leading-relaxed max-w-sm">
                Um grupo de criminosos executa o maior assalto da história da Espanha na Casa da Moeda Real.
              </p>
              
              {/* Action Buttons */}
              <div className="flex flex-col space-y-3">
                <button 
                  onClick={() => playMovie({ id: 1, title: 'Money Heist', image: '', rating: 9.4, duration: '2h 6m', genre: 'Crime', year: 2022, description: '', category: 'Crime', type: 'series' } as Movie)}
                  className="flex items-center justify-center bg-white text-black px-8 py-4 rounded-full font-bold text-lg whitespace-nowrap shadow-lg"
                >
                  <i className="ri-play-fill text-2xl mr-3"></i>
                  Assistir
                </button>
                
                <div className="flex space-x-3">
                  <button className="flex items-center justify-center bg-gray-800/80 text-white px-6 py-3 rounded-full font-semibold flex-1 backdrop-blur-sm">
                    <i className="ri-add-line text-xl mr-2"></i>
                    Minha Lista
                  </button>
                  <button className="flex items-center justify-center bg-gray-800/80 text-white px-6 py-3 rounded-full font-semibold flex-1 backdrop-blur-sm">
                    <i className="ri-information-line text-xl mr-2"></i>
                    Detalhes
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Content Categories with Rounded Carousels */}
        <div className="px-4 space-y-8 mb-24">
          {categories.filter(category => 
            category && 
            category.movies && 
            Array.isArray(category.movies) && 
            category.movies.length > 0
          ).slice(0, 6).map((category) => (
            <div key={category.id} className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-white text-xl font-bold flex items-center">
                  {category.name.includes("📺") && (
                    <i className="ri-tv-fill text-red-500 mr-3"></i>
                  )}
                  {category.name.includes("🔥") && (
                    <i className="ri-fire-fill text-red-500 mr-3"></i>
                  )}
                  {category.name.includes("😂") && (
                    <i className="ri-emotion-laugh-fill text-white mr-3"></i>
                  )}
                  {category.name.includes("⚡") && (
                    <i className="ri-flashlight-fill text-red-500 mr-3"></i>
                  )}
                  {category.name.includes("🔍") && (
                    <i className="ri-search-eye-fill text-white mr-3"></i>
                  )}
                  {category.name.includes("👻") && (
                    <i className="ri-ghost-fill text-white mr-3"></i>
                  )}
                  {category.name.includes("🚀") && (
                    <i className="ri-rocket-fill text-red-500 mr-3"></i>
                  )}
                  {category.name.includes("🎨") && (
                    <i className="ri-palette-fill text-red-500 mr-3"></i>
                  )}
                  {category.name.includes("📚") && (
                    <i className="ri-book-fill text-white mr-3"></i>
                  )}
                  {category.name.includes("👮") && (
                    <i className="ri-police-badge-fill text-red-500 mr-3"></i>
                  )}
                  {category.name.includes("🇧🇷") && (
                    <i className="ri-flag-fill text-red-500 mr-3"></i>
                  )}
                  {category.name.includes("🇰🇷") && (
                    <i className="ri-heart-fill text-red-500 mr-3"></i>
                  )}
                  {category.name === "Filmes Populares" && (
                    <i className="ri-movie-fill text-red-500 mr-3"></i>
                  )}
                  {category.name}
                </h2>
                {category.showAll && (
                  <button className="text-red-500 text-sm font-semibold">Ver Todos</button>
                )}
              </div>
              
              {/* Rounded Carousel */}
              <div 
                ref={(el) => scrollRefs.current[`category-${category.id}`] = el}
                className="flex space-x-4 overflow-x-auto scrollbar-hide pb-2"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              >
                {category.movies.filter(movie => movie && movie.id && movie.title).slice(0, 10).map((movie, index) => (
                  <div 
                    key={movie.id}
                    className="flex-shrink-0 group cursor-pointer"
                    onClick={() => playMovie(movie)}
                  >
                    {/* Rounded Cover Cards */}
                    <div className="relative w-36 h-52 rounded-2xl overflow-hidden shadow-lg">
                      <img 
                        src={movie.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(movie.title)}&background=dc2626&color=fff&size=400`}
                        alt={movie.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      
                      {/* Hover Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <div className="absolute bottom-0 left-0 right-0 p-3">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center bg-black/60 rounded-full px-2 py-1">
                              <i className="ri-star-fill text-yellow-400 text-xs mr-1"></i>
                              <span className="text-white text-xs font-semibold">{movie.rating?.toFixed(1) || '8.5'}</span>
                            </div>
                            <button className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center">
                              <i className="ri-play-fill text-white text-sm"></i>
                            </button>
                          </div>
                          <h3 className="text-white text-sm font-semibold line-clamp-2 leading-tight">
                            {movie.title}
                          </h3>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {/* Trending Section with Horizontal Cards */}
          <div className="space-y-4">
            <h2 className="text-white text-xl font-bold flex items-center">
              <i className="ri-fire-fill text-red-500 mr-3"></i>
              Em Alta Agora
            </h2>
            
            <div className="space-y-3">
              {categories.length > 0 && categories[0]?.movies?.filter(movie => movie && movie.id && movie.title).slice(0, 5).map((movie, index) => (
                <div 
                  key={movie.id}
                  className="flex items-center space-x-4 bg-gray-900/50 backdrop-blur-sm rounded-2xl p-3 cursor-pointer hover:bg-gray-800/60 transition-colors"
                  onClick={() => playMovie(movie)}
                >
                  <div className="relative w-16 h-24 rounded-xl overflow-hidden flex-shrink-0">
                    <img 
                      src={movie.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(movie.title)}&background=dc2626&color=fff&size=400`}
                      alt={movie.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-red-500 font-bold text-lg">#{index + 1}</span>
                      <div className="flex items-center bg-black/60 rounded-full px-2 py-1">
                        <i className="ri-star-fill text-yellow-400 text-xs mr-1"></i>
                        <span className="text-white text-xs font-semibold">{movie.rating?.toFixed(1) || '8.5'}</span>
                      </div>
                    </div>
                    <h3 className="text-white font-semibold line-clamp-1 mb-1">{movie.title}</h3>
                    <p className="text-gray-400 text-sm">{movie.genre || 'Drama'} • {movie.duration || '45min'}</p>
                  </div>
                  
                  <button className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <i className="ri-play-fill text-white text-lg"></i>
                  </button>
                </div>
              )) || null}
            </div>
          </div>
        </div>

        {/* Fixed Bottom Navigation - Netflix Style */}
        <nav className="fixed bottom-0 left-0 right-0 bg-black/95 backdrop-blur-md border-t border-gray-800/50">
          <div className="flex items-center justify-around py-3 px-2 safe-area-bottom">
            <button className="flex flex-col items-center space-y-1 p-2 rounded-xl transition-all duration-300 text-white bg-red-600/20">
              <i className="ri-home-5-fill text-xl"></i>
              <span className="text-xs font-semibold">Início</span>
            </button>
            
            <button 
              onClick={() => navigate('/mobile/search')}
              className="flex flex-col items-center space-y-1 p-2 rounded-xl transition-all duration-300 text-gray-400 hover:text-white hover:bg-white/10"
            >
              <i className="ri-search-line text-xl"></i>
              <span className="text-xs font-medium">Buscar</span>
            </button>
            
            <button 
              onClick={() => navigate('/channels')}
              className="flex flex-col items-center space-y-1 p-2 rounded-xl transition-all duration-300 text-gray-400 hover:text-white hover:bg-white/10"
            >
              <i className="ri-tv-line text-xl"></i>
              <span className="text-xs font-medium">TV</span>
            </button>
            
            <button 
              onClick={() => navigate('/mobile/downloads')}
              className="flex flex-col items-center space-y-1 p-2 rounded-xl transition-all duration-300 text-gray-400 hover:text-white hover:bg-white/10"
            >
              <i className="ri-download-line text-xl"></i>
              <span className="text-xs font-medium">Downloads</span>
            </button>
            
            <button 
              onClick={() => navigate('/mobile/menu')}
              className="flex flex-col items-center space-y-1 p-2 rounded-xl transition-all duration-300 text-gray-400 hover:text-white hover:bg-white/10"
            >
              <i className="ri-menu-line text-xl"></i>
              <span className="text-xs font-medium">Menu</span>
            </button>
          </div>
        </nav>

        {/* Playing Overlay */}
        {isPlaying && (
          <div className="fixed inset-0 bg-black/95 flex items-center justify-center z-50">
            <div className="text-center">
              <div className="w-20 h-20 bg-red-600 rounded-full flex items-center justify-center mb-6 mx-auto animate-pulse">
                <i className="ri-play-fill text-white text-3xl"></i>
              </div>
              <p className="text-white text-xl font-semibold">Carregando...</p>
              <p className="text-gray-400 text-sm mt-2">Preparando o conteúdo</p>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Desktop Version - 100% faithful to the image
  return (
    <div className="min-h-screen bg-black text-white">
      {/* Netflix Header - Exactly like the image */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-b from-black via-black/90 to-transparent">
        <div className="px-12 py-4">
          <div className="flex items-center justify-between">
            {/* Logo and Navigation */}
            <div className="flex items-center">
              <div className="text-red-600 text-3xl font-black mr-8">
                LUPIN
              </div>
              
              <nav className="flex items-center space-x-6">
                <a href="#" className="text-white hover:text-gray-300 transition-colors font-medium">Início</a>
                <a href="#" className="text-white hover:text-gray-300 transition-colors font-medium">Séries</a>
                <a href="#" className="text-white hover:text-gray-300 transition-colors font-medium">Filmes</a>
                <a href="#" className="text-white hover:text-gray-300 transition-colors font-medium">Bombando</a>
                <a href="#" className="text-white hover:text-gray-300 transition-colors font-medium">Minha lista</a>
                <a href="#" className="text-white hover:text-gray-300 transition-colors font-medium">Navegar por idiomas</a>
              </nav>
            </div>

            {/* Right Controls */}
            <div className="flex items-center space-x-4">
              <button className="text-white hover:text-gray-300 transition-colors">
                <i className="ri-search-line text-xl"></i>
              </button>
              <span className="text-white text-sm">Infantil</span>
              <button className="text-white hover:text-gray-300 transition-colors">
                <i className="ri-notification-3-line text-xl"></i>
              </button>
              <div className="w-8 h-8 bg-blue-600 rounded overflow-hidden">
                <img src="https://ui-avatars.com/api/?name=User&background=1e40af&color=fff&size=32" alt="Profile" className="w-full h-full object-cover" />
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Banner - Lupin exactly like the image */}
      <div className="relative h-screen w-full overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src="https://readdy.ai/api/search-image?query=Lupin%20Netflix%20series%20hero%20banner%20Omar%20Sy%20elegant%20gentleman%20thief%20Paris%20heist%20dramatic%20cinematic%20lighting%20dark%20moody%20atmosphere%20perfect%20for%20text%20overlay%20left%20side&width=1920&height=1080&seq=lupinhero3&orientation=landscape"
            alt="Lupin"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/60 to-transparent"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/20"></div>
        </div>

        <div className="relative z-10 h-full flex items-center">
          <div className="px-12 max-w-2xl">
            <div className="mb-4">
              <span className="text-white/80 text-lg font-semibold tracking-widest">SÉRIE</span>
            </div>
            
            <h1 className="text-7xl font-black text-white mb-6 leading-none">
              LUPIN
            </h1>
            
            <p className="text-white text-xl mb-8 leading-relaxed">
              Inspirado pelas aventuras de Arsène Lupin, o ladrão cavalheiro Assane Diop pretende vingar seu pai por uma injustiça infligida por uma família rica.
            </p>
            
            <div className="flex items-center space-x-4">
              <button 
                onClick={() => playMovie({ id: 'lupin', title: 'Lupin', image: '', rating: 8.7, duration: '1h', genre: 'Crime', year: 2024, description: '', category: 'Crime', type: 'series' } as Movie)}
                className="bg-white text-black px-8 py-4 rounded font-bold text-lg hover:bg-gray-200 transition-colors flex items-center"
              >
                <i className="ri-play-fill text-2xl mr-3"></i>
                Assistir
              </button>
              
              <button className="bg-gray-600/70 text-white px-8 py-4 rounded font-bold text-lg hover:bg-gray-600/90 transition-colors flex items-center">
                <i className="ri-information-line text-2xl mr-3"></i>
                Mais informações
              </button>
            </div>

            <div className="flex items-center space-x-6 mt-8 text-white/80">
              <span className="bg-white/20 px-2 py-1 text-sm font-bold">97% Relevante</span>
              <span className="border border-white/40 px-2 py-1 text-sm font-bold">2021</span>
              <span className="border border-white/40 px-2 py-1 text-sm font-bold">A16</span>
              <span className="text-sm">3 Temporadas</span>
            </div>
          </div>
        </div>
      </div>

      {/* Content Grid - Exactly like Netflix with horizontal scroll */}
      <div className="relative -mt-32 z-20 pb-20">
        <div className="space-y-8">
          {categories.filter(category => 
            category && 
            category.name && 
            Array.isArray(category.movies) && 
            category.movies.length > 0
          ).map((category) => (
            <div key={category.id} className="px-12">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-white text-xl font-semibold">{category.name}</h2>
                <button className="text-blue-400 text-sm hover:text-blue-300 transition-colors">
                  Ver tudo
                </button>
              </div>
              
              <div 
                className="flex space-x-2 overflow-x-auto scrollbar-hide pb-2"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              >
                {category.movies.filter(movie => movie && movie.id && movie.title).map((movie) => (
                  <div 
                    key={movie.id}
                    className="flex-shrink-0 group cursor-pointer transform transition-all duration-300 hover:scale-110 hover:z-10"
                    onClick={() => playMovie(movie)}
                  >
                    <div className="relative w-44 h-64 rounded overflow-hidden">
                      <img 
                        src={movie.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(movie.title)}&background=dc2626&color=fff&size=400`}
                        alt={movie.title}
                        className="w-full h-full object-cover"
                      />
                      
                      {/* Hover overlay with play button */}
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                        <div className="w-12 h-12 bg-white/90 rounded-full flex items-center justify-center">
                          <i className="ri-play-fill text-black text-xl ml-1"></i>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer - Simple like Netflix */}
      <footer className="bg-black text-white py-16 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-12">
          <div className="grid grid-cols-4 gap-8 mb-8">
            <div>
              <ul className="space-y-3">
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors text-sm">Idioma e legendas</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors text-sm">Dispositivos compatíveis</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors text-sm">Imprensa</a></li>
              </ul>
            </div>
            <div>
              <ul className="space-y-3">
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors text-sm">Relações com investidores</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors text-sm">Carreiras</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors text-sm">Resgatar cartão pré-pago</a></li>
              </ul>
            </div>
            <div>
              <ul className="space-y-3">
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors text-sm">Centro de Ajuda</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors text-sm">Comprar cartão pré-pago</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors text-sm">Teste de velocidade</a></li>
              </ul>
            </div>
            <div>
              <ul className="space-y-3">
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors text-sm">Conta</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors text-sm">Formas de assistir</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors text-sm">Informações corporativas</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 pt-6">
            <div className="flex justify-between items-center">
              <p className="text-gray-500 text-sm">
                © 2024 AppPito Brasil. Todos os direitos reservados.
              </p>
              <a 
                href="https://readdy.ai/?origin=logo" 
                className="text-gray-500 hover:text-red-500 transition-colors text-sm"
                target="_blank"
                rel="noopener noreferrer"
              >
                Made with Readdy
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Playing Overlay */}
      {isPlaying && (
        <div className="fixed inset-0 bg-black/95 flex items-center justify-center z-50">
          <div className="text-center">
            <div className="w-20 h-20 bg-red-600 rounded-full flex items-center justify-center mb-6 mx-auto animate-pulse">
              <i className="ri-play-fill text-white text-3xl"></i>
            </div>
            <p className="text-white text-xl font-semibold">Carregando...</p>
            <p className="text-gray-400 text-sm mt-2">Preparando o conteúdo</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default HomePage;
