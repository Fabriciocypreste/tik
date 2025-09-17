import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/feature/Header';
import { movieCategories } from '../../mocks/movieCategories';

const KidsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  // Get kids content
  const allKidsContent = movieCategories.family.movies.map(movie => ({
    ...movie,
    categoryName: 'Infantojuvenil'
  }));

  const categories = ['all', 'Animação', 'Musical', 'Aventura', 'Família', 'Comédia'];

  const filteredContent = allKidsContent.filter(content => {
    const matchesSearch = content.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         content.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || content.genre === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const stats = {
    total: allKidsContent.length,
    filtered: filteredContent.length,
    categories: categories.length - 1,
    hls: Math.floor(allKidsContent.length * 0.9),
    direct: Math.floor(allKidsContent.length * 0.1),
    favorites: 0
  };

  const handleImportClick = () => {
    // Handle import functionality
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setShowFavoritesOnly(false);
  };

  const handleContentClick = (contentId: string) => {
    const content = allKidsContent.find(c => c.id === contentId);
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black">
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        categories={categories}
        onImportClick={handleImportClick}
        onClearFilters={handleClearFilters}
        showFavoritesOnly={showFavoritesOnly}
        onToggleFavorites={setShowFavoritesOnly}
        stats={stats}
      />

      <div className="pt-24 ml-20">
        <div className="container mx-auto px-4">
          {/* Hero Section */}
          <div 
            className="relative h-96 rounded-2xl overflow-hidden mb-8"
            style={{
              backgroundImage: `linear-gradient(135deg, rgba(139, 69, 19, 0.8), rgba(255, 165, 0, 0.6)), url('https://readdy.ai/api/search-image?query=kids%20children%20playground%20colorful%20fun%20happy%20family%20animated%20characters%20toys%20rainbow%20bright%20magical%20fantasy%20adventure&width=1200&height=400&seq=kids_hero&orientation=landscape')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-purple-900/80 via-transparent to-blue-900/60"></div>
            <div className="relative h-full flex items-center justify-center text-center">
              <div className="max-w-4xl mx-auto px-4">
                <h1 className="text-5xl font-bold text-white mb-4">
                  <i className="ri-bear-smile-line text-yellow-400 mr-4"></i>
                  Infantil
                </h1>
                <p className="text-xl text-gray-200 mb-8">
                  Diversão garantida para toda a família com os melhores filmes infantis
                </p>
                <div className="flex items-center justify-center space-x-6 text-sm text-gray-300">
                  <div className="flex items-center">
                    <i className="ri-heart-line text-pink-400 mr-2"></i>
                    Conteúdo Seguro
                  </div>
                  <div className="flex items-center">
                    <i className="ri-magic-line text-purple-400 mr-2"></i>
                    Histórias Mágicas
                  </div>
                  <div className="flex items-center">
                    <i className="ri-emotion-happy-line text-yellow-400 mr-2"></i>
                    Diversão em Família
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Category Filter */}
          <div className="mb-8">
            <div className="flex flex-wrap gap-3">
              {categories.map(category => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 whitespace-nowrap ${
                    selectedCategory === category
                      ? 'bg-red-600 text-white'
                      : 'bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm'
                  }`}
                >
                  {category === 'all' ? 'Todos' : category}
                </button>
              ))}
            </div>
          </div>

          {/* Content Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {filteredContent.map((content) => (
              <div
                key={content.id}
                onClick={() => handleContentClick(content.id)}
                className="group cursor-pointer transition-all duration-300 hover:scale-105"
              >
                <div className="relative aspect-[2/3] rounded-xl overflow-hidden bg-gradient-to-br from-red-400 to-red-600 shadow-lg">
                  <img
                    src={content.poster}
                    alt={content.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  
                  {/* Overlay */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <button className="bg-red-600 hover:bg-red-700 text-white p-3 rounded-full transition-colors shadow-lg">
                      <i className="ri-play-fill text-xl"></i>
                    </button>
                  </div>

                  {/* Rating Badge */}
                  <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded-full text-xs font-medium">
                    <i className="ri-star-fill mr-1"></i>
                    {content.rating}
                  </div>

                  {/* Kids Badge */}
                  <div className="absolute top-2 left-2 bg-red-400 text-white px-2 py-1 rounded-full text-xs font-medium">
                    <i className="ri-bear-smile-line mr-1"></i>
                    KIDS
                  </div>
                </div>

                {/* Content Info */}
                <div className="mt-3">
                  <h3 className="text-white font-medium text-sm line-clamp-2 group-hover:text-red-300 transition-colors">
                    {content.title}
                  </h3>
                  <p className="text-gray-300 text-xs mt-1">{content.genre}</p>
                </div>
              </div>
            ))}
          </div>

          {/* No Results */}
          {filteredContent.length === 0 && (
            <div className="text-center py-16">
              <div className="text-6xl text-purple-400 mb-4">
                <i className="ri-bear-smile-line"></i>
              </div>
              <h3 className="text-xl font-medium text-white mb-2">Nenhum conteúdo infantil encontrado</h3>
              <p className="text-gray-300 mb-6">Tente ajustar os filtros ou termos de busca</p>
              <button
                onClick={handleClearFilters}
                className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg transition-colors whitespace-nowrap shadow-lg"
              >
                Limpar Filtros
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default KidsPage;
