import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';

interface Movie {
  id: number;
  title: string;
  description: string;
  poster_url: string;
  backdrop_url: string;
  video_url: string;
  trailer_url: string;
  duration_minutes: number;
  release_year: number;
  rating: number;
  imdb_rating: number;
  genre_id: number;
  platform_id: number;
  is_featured: boolean;
  is_premium: boolean;
  status: string;
  age_rating: string;
  country: string;
  language: string;
  view_count: number;
  tmdb_id: number;
  created_at: string;
  updated_at: string;
  genre?: { name: string; color: string };
  platform?: { name: string; logo_url: string };
}

interface Genre {
  id: number;
  name: string;
  slug: string;
  color: string;
  icon: string;
}

interface Platform {
  id: number;
  name: string;
  slug: string;
  logo_url: string;
  brand_color: string;
}

export default function MovieManager() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [platforms, setPlatforms] = useState<Platform[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingMovie, setEditingMovie] = useState<Movie | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    poster_url: '',
    backdrop_url: '',
    video_url: '',
    trailer_url: '',
    duration_minutes: 0,
    release_year: new Date().getFullYear(),
    rating: 0,
    imdb_rating: 0,
    genre_id: '',
    platform_id: '',
    is_featured: false,
    is_premium: false,
    status: 'active',
    age_rating: 'L',
    country: 'Brasil',
    language: 'Português',
    tmdb_id: 0
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // Carregar filmes com relacionamentos
      const { data: moviesData, error: moviesError } = await supabase
        .from('movies')
        .select(`
          *,
          genre:movie_genres(name, color),
          platform:streaming_platforms(name, logo_url)
        `)
        .order('created_at', { ascending: false });

      if (moviesError) throw moviesError;

      // Carregar gêneros
      const { data: genresData, error: genresError } = await supabase
        .from('movie_genres')
        .select('*')
        .eq('is_active', true)
        .order('sort_order');

      if (genresError) throw genresError;

      // Carregar plataformas
      const { data: platformsData, error: platformsError } = await supabase
        .from('streaming_platforms')
        .select('*')
        .eq('is_active', true)
        .order('sort_order');

      if (platformsError) throw platformsError;

      setMovies(moviesData || []);
      setGenres(genresData || []);
      setPlatforms(platformsData || []);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      const movieData = {
        ...formData,
        duration_minutes: parseInt(formData.duration_minutes.toString()),
        release_year: parseInt(formData.release_year.toString()),
        rating: parseFloat(formData.rating.toString()),
        imdb_rating: parseFloat(formData.imdb_rating.toString()),
        genre_id: formData.genre_id ? parseInt(formData.genre_id.toString()) : null,
        platform_id: formData.platform_id ? parseInt(formData.platform_id.toString()) : null,
        tmdb_id: formData.tmdb_id ? parseInt(formData.tmdb_id.toString()) : null,
        updated_at: new Date().toISOString()
      };

      let error;
      
      if (editingMovie) {
        const { error: updateError } = await supabase
          .from('movies')
          .update(movieData)
          .eq('id', editingMovie.id);
        error = updateError;
      } else {
        const { error: insertError } = await supabase
          .from('movies')
          .insert([movieData]);
        error = insertError;
      }

      if (error) throw error;

      setShowModal(false);
      setEditingMovie(null);
      resetForm();
      loadData();
    } catch (error) {
      console.error('Erro ao salvar filme:', error);
      alert('Erro ao salvar filme');
    }
  };

  const handleEdit = (movie: Movie) => {
    setEditingMovie(movie);
    setFormData({
      title: movie.title || '',
      description: movie.description || '',
      poster_url: movie.poster_url || '',
      backdrop_url: movie.backdrop_url || '',
      video_url: movie.video_url || '',
      trailer_url: movie.trailer_url || '',
      duration_minutes: movie.duration_minutes || 0,
      release_year: movie.release_year || new Date().getFullYear(),
      rating: movie.rating || 0,
      imdb_rating: movie.imdb_rating || 0,
      genre_id: movie.genre_id?.toString() || '',
      platform_id: movie.platform_id?.toString() || '',
      is_featured: movie.is_featured || false,
      is_premium: movie.is_premium || false,
      status: movie.status || 'active',
      age_rating: movie.age_rating || 'L',
      country: movie.country || 'Brasil',
      language: movie.language || 'Português',
      tmdb_id: movie.tmdb_id || 0
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Tem certeza que deseja excluir este filme?')) return;

    try {
      const { error } = await supabase
        .from('movies')
        .delete()
        .eq('id', id);

      if (error) throw error;
      loadData();
    } catch (error) {
      console.error('Erro ao excluir filme:', error);
      alert('Erro ao excluir filme');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      poster_url: '',
      backdrop_url: '',
      video_url: '',
      trailer_url: '',
      duration_minutes: 0,
      release_year: new Date().getFullYear(),
      rating: 0,
      imdb_rating: 0,
      genre_id: '',
      platform_id: '',
      is_featured: false,
      is_premium: false,
      status: 'active',
      age_rating: 'L',
      country: 'Brasil',
      language: 'Português',
      tmdb_id: 0
    });
  };

  const handleVisualEdit = (pageType: 'movies' | 'series') => {
    // Abrir a página em uma nova aba com o editor visual
    const url = pageType === 'movies' ? '/movies?editor=true' : '/series?editor=true';
    window.open(url, '_blank');
  };

  const generatePosterUrl = (title: string, genre: string) => {
    return `https://readdy.ai/api/search-image?query=movie%20poster%20$%7Btitle%7D%20$%7Bgenre%7D%20high%20quality%20cinematic%20professional%20film%20poster&width=400&height=600&seq=${Date.now()}&orientation=portrait`;
  };

  const generateBackdropUrl = (title: string, genre: string) => {
    return `https://readdy.ai/api/search-image?query=movie%20scene%20$%7Btitle%7D%20$%7Bgenre%7D%20cinematic%20wide%20shot%20film%20scene%20high%20quality&width=1920&height=1080&seq=${Date.now()}&orientation=landscape`;
  };

  // Filtrar filmes
  const filteredMovies = movies.filter(movie => {
    const matchesSearch = movie.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         movie.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesGenre = !selectedGenre || movie.genre_id?.toString() === selectedGenre;
    const matchesPlatform = !selectedPlatform || movie.platform_id?.toString() === selectedPlatform;
    const matchesStatus = !selectedStatus || movie.status === selectedStatus;
    
    return matchesSearch && matchesGenre && matchesPlatform && matchesStatus;
  });

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <i className="ri-loader-line animate-spin text-4xl text-white mb-4"></i>
          <p className="text-white">Carregando filmes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center">
            <i className="ri-movie-fill text-red-500 mr-3"></i>
            Gerenciar Filmes
          </h2>
          <p className="text-gray-400 mt-1">Adicione e gerencie o catálogo de filmes da plataforma</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => handleVisualEdit('movies')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center"
          >
            <i className="ri-drag-drop-line mr-2"></i>
            Editar Página Filmes
          </button>
          <button
            onClick={() => handleVisualEdit('series')}
            className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center"
          >
            <i className="ri-drag-drop-line mr-2"></i>
            Editar Página Séries
          </button>
          <button
            onClick={() => {
              setEditingMovie(null);
              resetForm();
              setShowModal(true);
            }}
            className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center"
          >
            <i className="ri-add-line mr-2"></i>
            Adicionar Filme
          </button>
        </div>
      </div>

      {/* Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400">Total de Filmes</p>
              <p className="text-2xl font-bold text-white">{movies.length}</p>
            </div>
            <i className="ri-movie-line text-3xl text-red-500"></i>
          </div>
        </div>
        <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400">Filmes em Destaque</p>
              <p className="text-2xl font-bold text-white">{movies.filter(m => m.is_featured).length}</p>
            </div>
            <i className="ri-star-line text-3xl text-yellow-500"></i>
          </div>
        </div>
        <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400">Filmes Premium</p>
              <p className="text-2xl font-bold text-white">{movies.filter(m => m.is_premium).length}</p>
            </div>
            <i className="ri-vip-crown-line text-3xl text-purple-500"></i>
          </div>
        </div>
        <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400">Visualizações</p>
              <p className="text-2xl font-bold text-white">{movies.reduce((acc, m) => acc + (m.view_count || 0), 0)}</p>
            </div>
            <i className="ri-eye-line text-3xl text-blue-500"></i>
          </div>
        </div>
      </div>

      {/* Filtros */}
      <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div>
            <label className="block text-gray-300 text-sm font-medium mb-2">Buscar</label>
            <div className="relative">
              <i className="ri-search-line absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Digite o nome do filme..."
                className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-red-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-gray-300 text-sm font-medium mb-2">Gênero</label>
            <select
              value={selectedGenre}
              onChange={(e) => setSelectedGenre(e.target.value)}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-red-500"
            >
              <option value="">Todos os gêneros</option>
              {genres.map((genre) => (
                <option key={genre.id} value={genre.id.toString()}>{genre.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-gray-300 text-sm font-medium mb-2">Plataforma</label>
            <select
              value={selectedPlatform}
              onChange={(e) => setSelectedPlatform(e.target.value)}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-red-500"
            >
              <option value="">Todas as plataformas</option>
              {platforms.map((platform) => (
                <option key={platform.id} value={platform.id.toString()}>{platform.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-gray-300 text-sm font-medium mb-2">Status</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-red-500"
            >
              <option value="">Todos os status</option>
              <option value="active">Ativo</option>
              <option value="inactive">Inativo</option>
              <option value="coming_soon">Em Breve</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedGenre('');
                setSelectedPlatform('');
                setSelectedStatus('');
              }}
              className="w-full bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
              Limpar Filtros
            </button>
          </div>
        </div>
      </div>

      {/* Lista de Filmes */}
      <div className="bg-gray-800/50 rounded-lg border border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-700/50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Filme</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Gênero</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Plataforma</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Avaliação</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-600">
              {filteredMovies.map((movie) => (
                <tr key={movie.id} className="hover:bg-gray-700/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <img 
                        src={movie.poster_url || `https://readdy.ai/api/search-image?query=movie%20poster%20$%7Bmovie.title%7D%20high%20quality&width=100&height=150&seq=${movie.id}&orientation=portrait`}
                        alt={movie.title}
                        className="w-12 h-18 object-cover rounded mr-4"
                      />
                      <div>
                        <div className="text-sm font-medium text-white">{movie.title}</div>
                        <div className="text-sm text-gray-400">
                          {movie.release_year} • {formatDuration(movie.duration_minutes || 0)}
                        </div>
                        <div className="flex items-center mt-1">
                          {movie.is_featured && (
                            <span className="bg-yellow-600/20 text-yellow-400 px-2 py-1 rounded text-xs mr-2">
                              Destaque
                            </span>
                          )}
                          {movie.is_premium && (
                            <span className="bg-purple-600/20 text-purple-400 px-2 py-1 rounded text-xs">
                              Premium
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {movie.genre && (
                      <span 
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium text-white"
                        style={{ backgroundColor: movie.genre.color + '40', color: movie.genre.color }}
                      >
                        {movie.genre.name}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {movie.platform && (
                      <div className="flex items-center">
                        <img 
                          src={movie.platform.logo_url}
                          alt={movie.platform.name}
                          className="w-8 h-6 object-cover rounded mr-2"
                        />
                        <span className="text-sm text-gray-300">{movie.platform.name}</span>
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <i className="ri-star-fill text-yellow-400 mr-1"></i>
                      <span className="text-white font-medium">{movie.rating?.toFixed(1) || '0.0'}</span>
                      {movie.imdb_rating && (
                        <span className="text-gray-400 text-sm ml-2">
                          (IMDb: {movie.imdb_rating.toFixed(1)})
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      movie.status === 'active' 
                        ? 'bg-green-100 text-green-800'
                        : movie.status === 'inactive'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {movie.status === 'active' ? 'Ativo' : movie.status === 'inactive' ? 'Inativo' : 'Em Breve'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleEdit(movie)}
                        className="text-blue-400 hover:text-blue-300 transition-colors"
                        title="Editar"
                      >
                        <i className="ri-edit-line text-lg"></i>
                      </button>
                      <button
                        onClick={() => handleDelete(movie.id)}
                        className="text-red-400 hover:text-red-300 transition-colors"
                        title="Excluir"
                      >
                        <i className="ri-delete-bin-line text-lg"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredMovies.length === 0 && (
          <div className="text-center py-12">
            <i className="ri-movie-line text-4xl text-gray-500 mb-4"></i>
            <h3 className="text-lg font-medium text-gray-300 mb-2">Nenhum filme encontrado</h3>
            <p className="text-gray-400">Tente ajustar os filtros ou adicione um novo filme</p>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-white">
                  {editingMovie ? 'Editar Filme' : 'Adicionar Filme'}
                </h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  <i className="ri-close-line text-2xl"></i>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">Título *</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-red-500"
                    placeholder="Nome do filme"
                  />
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">Ano de Lançamento</label>
                  <input
                    type="number"
                    value={formData.release_year}
                    onChange={(e) => setFormData({ ...formData, release_year: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-red-500"
                    min="1900"
                    max="2030"
                  />
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">Gênero</label>
                  <select
                    value={formData.genre_id}
                    onChange={(e) => setFormData({ ...formData, genre_id: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-red-500"
                  >
                    <option value="">Selecione um gênero</option>
                    {genres.map((genre) => (
                      <option key={genre.id} value={genre.id.toString()}>{genre.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">Plataforma</label>
                  <select
                    value={formData.platform_id}
                    onChange={(e) => setFormData({ ...formData, platform_id: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-red-500"
                  >
                    <option value="">Selecione uma plataforma</option>
                    {platforms.map((platform) => (
                      <option key={platform.id} value={platform.id.toString()}>{platform.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">Duração (minutos)</label>
                  <input
                    type="number"
                    value={formData.duration_minutes}
                    onChange={(e) => setFormData({ ...formData, duration_minutes: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-red-500"
                    min="0"
                  />
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">Avaliação</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    value={formData.rating}
                    onChange={(e) => setFormData({ ...formData, rating: parseFloat(e.target.value) })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">Avaliação IMDb</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    value={formData.imdb_rating}
                    onChange={(e) => setFormData({ ...formData, imdb_rating: parseFloat(e.target.value) })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">Classificação Etária</label>
                  <select
                    value={formData.age_rating}
                    onChange={(e) => setFormData({ ...formData, age_rating: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-red-500"
                  >
                    <option value="L">Livre</option>
                    <option value="10">10 anos</option>
                    <option value="12">12 anos</option>
                    <option value="14">14 anos</option>
                    <option value="16">16 anos</option>
                    <option value="18">18 anos</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-red-500"
                  >
                    <option value="active">Ativo</option>
                    <option value="inactive">Inativo</option>
                    <option value="coming_soon">Em Breve</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">País</label>
                  <input
                    type="text"
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">Idioma</label>
                  <input
                    type="text"
                    value={formData.language}
                    onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">ID TMDB</label>
                  <input
                    type="number"
                    value={formData.tmdb_id}
                    onChange={(e) => setFormData({ ...formData, tmdb_id: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div className="mt-6">
                <label className="block text-gray-300 text-sm font-medium mb-2">Descrição</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-red-500"
                  placeholder="Descrição do filme"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">URL do Poster</label>
                  <div className="flex space-x-2">
                    <input
                      type="url"
                      value={formData.poster_url}
                      onChange={(e) => setFormData({ ...formData, poster_url: e.target.value })}
                      className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-red-500"
                      placeholder="https://..."
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const genreName = genres.find(g => g.id.toString() === formData.genre_id)?.name || 'drama';
                        setFormData({ ...formData, poster_url: generatePosterUrl(formData.title, genreName) });
                      }}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap"
                    >
                      Gerar
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">URL do Backdrop</label>
                  <div className="flex space-x-2">
                    <input
                      type="url"
                      value={formData.backdrop_url}
                      onChange={(e) => setFormData({ ...formData, backdrop_url: e.target.value })}
                      className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-red-500"
                      placeholder="https://..."
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const genreName = genres.find(g => g.id.toString() === formData.genre_id)?.name || 'drama';
                        setFormData({ ...formData, backdrop_url: generateBackdropUrl(formData.title, genreName) });
                      }}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap"
                    >
                      Gerar
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">URL do Vídeo *</label>
                  <input
                    type="url"
                    value={formData.video_url}
                    onChange={(e) => setFormData({ ...formData, video_url: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-red-500"
                    placeholder="https://..."
                  />
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">URL do Trailer</label>
                  <input
                    type="url"
                    value={formData.trailer_url}
                    onChange={(e) => setFormData({ ...formData, trailer_url: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-red-500"
                    placeholder="https://..."
                  />
                </div>
              </div>

              <div className="flex items-center space-x-6 mt-6">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.is_featured}
                    onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                    className="rounded border-gray-600 text-red-600 focus:ring-red-500"
                  />
                  <span className="ml-2 text-gray-300">Filme em Destaque</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.is_premium}
                    onChange={(e) => setFormData({ ...formData, is_premium: e.target.checked })}
                    className="rounded border-gray-600 text-purple-600 focus:ring-purple-500"
                  />
                  <span className="ml-2 text-gray-300">Conteúdo Premium</span>
                </label>
              </div>

              <div className="flex justify-end space-x-4 mt-8">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-6 py-2 text-gray-300 hover:text-white transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSave}
                  disabled={!formData.title || !formData.video_url}
                  className="bg-red-600 hover:bg-red-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white px-6 py-2 rounded-lg font-semibold transition-colors"
                >
                  {editingMovie ? 'Salvar Alterações' : 'Adicionar Filme'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}