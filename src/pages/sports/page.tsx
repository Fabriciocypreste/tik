
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MobileNavigation from '../../components/feature/MobileNavigation';
import { movieCategories } from '../../mocks/movieCategories';

const SportsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Get sports movies
  const allSportsContent = movieCategories.sports.movies.map(movie => ({
    ...movie,
    categoryName: 'Esportes'
  }));

  const categories = ['all', 'Boxe', 'Corrida', 'Futebol Americano', 'Baseball', 'Basquete', 'MMA', 'Hockey', 'Rugby'];

  const filteredContent = allSportsContent.filter(content => {
    const matchesSearch = content.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         content.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || 
                           content.title.toLowerCase().includes(selectedCategory.toLowerCase()) ||
                           content.description.toLowerCase().includes(selectedCategory.toLowerCase());
    return matchesSearch && matchesCategory;
  });

  const handleContentClick = (contentId: string) => {
    const content = allSportsContent.find(c => c.id === contentId);
    if (content) {
      navigate(`/movies/${contentId}`, { 
        state: { 
          movie: {
            ...content,
            videoUrl: `https://storage.googleapis.com/gtv-videos-bucket/sample/${content.title.toLowerCase().replace(/\s+/g, '_')}.mp4`
          }
        } 
      });
    }
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
  };

  return (
    <div className="min-h-screen bg-black">
      {/* Mobile Header */}
      <div className="md:hidden bg-black text-white">
        {/* Status Bar */}
        <div className="flex justify-between items-center px-6 py-2 text-white text-sm font-medium">
          <span>{new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', hour12: false })}</span>
          <div className="flex items-center space-x-2">
            <div className="flex space-x-1">
              <div className="w-1 h-1 bg-white rounded-full"></div>
              <div className="w-1 h-1 bg-white rounded-full"></div>
              <div className="w-1 h-1 bg-white rounded-full"></div>
              <div className="w-1 h-1 bg-white/50 rounded-full"></div>
            </div>
            <i className="ri-wifi-line text-white"></i>
            <i className="ri-battery-line text-white"></i>
          </div>
        </div>

        {/* Main Header */}
        <div className="flex justify-between items-center px-6 py-4">
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => navigate(-1)}
              className="w-8 h-8 flex items-center justify-center"
            >
              <i className="ri-arrow-left-line text-white text-xl"></i>
            </button>
            <span className="text-white font-bold text-lg">Esportes</span>
          </div>
          
          <div className="flex items-center space-x-4">
            <button className="w-8 h-8 flex items-center justify-center">
              <i className="ri-cast-line text-white text-xl"></i>
            </button>
            
            <button className="w-8 h-8 flex items-center justify-center">
              <i className="ri-search-line text-white text-xl"></i>
            </button>
            
            <button className="w-8 h-8 rounded-full overflow-hidden">
              <img 
                src="https://readdy.ai/api/search-image?query=Netflix%20profile%20avatar%20user%20icon%20colorful%20simple%20modern%20design&width=32&height=32&seq=profile1&orientation=squarish"
                alt="Perfil"
                className="w-full h-full object-cover"
              />
            </button>
          </div>
        </div>
      </div>

      {/* Desktop Header */}
      <div className="hidden md:block bg-black border-b border-gray-800 fixed top-0 left-0 right-0 z-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between py-4">
            {/* Left Section */}
            <div className="flex items-center space-x-6">
              <button 
                onClick={() => navigate(-1)}
                className="flex items-center space-x-2 text-gray-300 hover:text-white transition-colors"
              >
                <i className="ri-arrow-left-line text-xl"></i>
                <span>Voltar</span>
              </button>
              
              <div className="h-6 w-px bg-gray-700"></div>
              
              <h1 className="text-white font-bold text-xl">Esportes</h1>
            </div>

            {/* Right Section */}
            <div className="flex items-center space-x-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Buscar filmes esportivos..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-gray-800 border border-gray-700 rounded-full px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:border-red-500 transition-colors text-sm w-64"
                />
                <i className="ri-search-line absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
              </div>
              
              <button className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors text-sm font-medium whitespace-nowrap">
                <i className="ri-heart-line mr-2"></i>
                Favoritos
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="md:pt-20 pb-20 md:pb-8">
        <div className="max-w-7xl mx-auto px-4">
          {/* Hero Section */}
          <div 
            className="relative h-64 md:h-96 rounded-none md:rounded-2xl overflow-hidden mb-8"
            style={{
              backgroundImage: `linear-gradient(135deg, rgba(239, 68, 68, 0.8), rgba(0, 0, 0, 0.7)), url('https://readdy.ai/api/search-image?query=sports%20stadium%20action%20packed%20athletes%20competition%20energy%20dynamic%20crowd%20cheering%20victory%20intense%20moment&width=1200&height=400&seq=sports_hero&orientation=landscape')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-transparent to-black/40"></div>
            <div className="relative h-full flex items-center justify-center text-center">
              <div className="max-w-4xl mx-auto px-4">
                <h1 className="text-3xl md:text-5xl font-bold text-white mb-4">Esportes</h1>
                <p className="text-lg md:text-xl text-gray-200 mb-8">
                  Filmes inspiradores sobre superação, vitória e o espírito esportivo
                </p>
                <div className="flex flex-wrap items-center justify-center gap-4 md:gap-6 text-sm text-gray-300">
                  <div className="flex items-center">
                    <i className="ri-trophy-line text-yellow-400 mr-2"></i>
                    Filmes Premiados
                  </div>
                  <div className="flex items-center">
                    <i className="ri-heart-pulse-line text-red-400 mr-2"></i>
                    Histórias Inspiradoras
                  </div>
                  <div className="flex items-center">
                    <i className="ri-team-line text-blue-400 mr-2"></i>
                    Espírito de Equipe
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Category Filter */}
          <div className="mb-8">
            <div className="flex flex-wrap gap-2 md:gap-3 px-2 md:px-0">
              {categories.map(category => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3 md:px-4 py-2 rounded-full text-xs md:text-sm font-medium transition-all duration-300 whitespace-nowrap ${
                    selectedCategory === category
                      ? 'bg-red-600 text-white'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  {category === 'all' ? 'Todos os Esportes' : category}
                </button>
              ))}
            </div>
          </div>

          {/* Content Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4 px-2 md:px-0">
            {filteredContent.map((content) => (
              <div
                key={content.id}
                onClick={() => handleContentClick(content.id)}
                className="group cursor-pointer transition-all duration-300 hover:scale-105"
              >
                <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-gray-800">
                  <img
                    src={content.poster}
                    alt={content.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  
                  {/* Overlay */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <button className="bg-red-600 hover:bg-red-700 text-white p-2 md:p-3 rounded-full transition-colors">
                      <i className="ri-play-fill text-lg md:text-xl"></i>
                    </button>
                  </div>

                  {/* Rating Badge */}
                  <div className="absolute top-2 right-2 bg-black/80 text-yellow-400 px-2 py-1 rounded text-xs font-medium">
                    <i className="ri-star-fill mr-1"></i>
                    {content.rating}
                  </div>

                  {/* Sports Badge */}
                  <div className="absolute top-2 left-2 bg-red-600 text-white px-2 py-1 rounded text-xs font-medium">
                    <i className="ri-trophy-line mr-1"></i>
                    ESPORTE
                  </div>
                </div>

                {/* Content Info */}
                <div className="mt-3">
                  <h3 className="text-white font-medium text-xs md:text-sm line-clamp-2 group-hover:text-red-400 transition-colors">
                    {content.title}
                  </h3>
                  <p className="text-gray-400 text-xs mt-1">{content.genre}</p>
                </div>
              </div>
            ))}
          </div>

          {/* No Results */}
          {filteredContent.length === 0 && (
            <div className="text-center py-16">
              <div className="text-4xl md:text-6xl text-gray-600 mb-4">
                <i className="ri-football-line"></i>
              </div>
              <h3 className="text-lg md:text-xl font-medium text-white mb-2">Nenhum conteúdo esportivo encontrado</h3>
              <p className="text-gray-400 mb-6">Tente ajustar os filtros ou termos de busca</p>
              <button
                onClick={handleClearFilters}
                className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg transition-colors whitespace-nowrap"
              >
                Limpar Filtros
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Navigation */}
      <MobileNavigation />
    </div>
  );
};

export default SportsPage;
