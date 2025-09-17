
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/feature/Header';
import { movieCategories } from '../../mocks/movieCategories';

const GeralPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  // Get all content from multiple categories for general viewing
  const allGeneralContent = [
    ...movieCategories.comedy.movies,
    ...movieCategories.romance.movies,
    ...movieCategories.drama.movies,
    ...movieCategories.thriller.movies,
    ...movieCategories.musical.movies
  ].map(movie => ({
    ...movie,
    categoryName: movie.genre
  }));

  const categories = ['all', 'Comédia', 'Romance', 'Drama', 'Thriller', 'Musical'];

  const filteredContent = allGeneralContent.filter(content => {
    const matchesSearch = content.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         content.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || content.genre === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const stats = {
    total: allGeneralContent.length,
    filtered: filteredContent.length,
    categories: categories.length - 1,
    hls: Math.floor(allGeneralContent.length * 0.7),
    direct: Math.floor(allGeneralContent.length * 0.3),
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
    const content = allGeneralContent.find(c => c.id === contentId);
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
    <div className="min-h-screen bg-black">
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
              backgroundImage: `linear-gradient(135deg, rgba(168, 85, 247, 0.8), rgba(59, 130, 246, 0.6)), url('https://readdy.ai/api/search-image?query=entertainment%20general%20movies%20cinema%20popcorn%20theater%20seats%20lights%20colorful%20diverse%20genres%20film%20reels%20Hollywood%20entertainment%20industry&width=1200&height=400&seq=general_hero&orientation=landscape')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-transparent to-purple-900/40"></div>
            <div className="relative h-full flex items-center justify-center text-center">
              <div className="max-w-4xl mx-auto px-4">
                <h1 className="text-5xl font-bold text-white mb-4">
                  <i className="ri-movie-2-line text-purple-400 mr-4"></i>
                  Geral
                </h1>
                <p className="text-xl text-gray-200 mb-8">
                  Uma seleção diversificada dos melhores filmes de todos os gêneros
                </p>
                <div className="flex items-center justify-center space-x-6 text-sm text-gray-300">
                  <div className="flex items-center">
                    <i className="ri-emotion-laugh-line text-yellow-400 mr-2"></i>
                    Comédia
                  </div>
                  <div className="flex items-center">
                    <i className="ri-heart-line text-pink-400 mr-2"></i>
                    Romance
                  </div>
                  <div className="flex items-center">
                    <i className="ri-music-line text-green-400 mr-2"></i>
                    Musical
                  </div>
                  <div className="flex items-center">
                    <i className="ri-drama-masks-line text-blue-400 mr-2"></i>
                    Drama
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
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  {category === 'all' ? 'Todos os Gêneros' : category}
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
                <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-gray-800">
                  <img
                    src={content.poster}
                    alt={content.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  
                  {/* Overlay */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <button className="bg-purple-600 hover:bg-purple-700 text-white p-3 rounded-full transition-colors">
                      <i className="ri-play-fill text-xl"></i>
                    </button>
                  </div>

                  {/* Rating Badge */}
                  <div className="absolute top-2 right-2 bg-black/80 text-yellow-400 px-2 py-1 rounded text-xs font-medium">
                    <i className="ri-star-fill mr-1"></i>
                    {content.rating}
                  </div>

                  {/* Genre Badge */}
                  <div className={`absolute top-2 left-2 text-white px-2 py-1 rounded text-xs font-medium ${
                    content.genre === 'Comédia' ? 'bg-yellow-600' :
                    content.genre === 'Romance' ? 'bg-pink-600' :
                    content.genre === 'Drama' ? 'bg-blue-600' :
                    content.genre === 'Thriller' ? 'bg-red-600' :
                    content.genre === 'Musical' ? 'bg-green-600' :
                    'bg-purple-600'
                  }`}>
                    {content.genre.toUpperCase()}
                  </div>
                </div>

                {/* Content Info */}
                <div className="mt-3">
                  <h3 className="text-white font-medium text-sm line-clamp-2 group-hover:text-purple-400 transition-colors">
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
              <div className="text-6xl text-gray-600 mb-4">
                <i className="ri-movie-2-line"></i>
              </div>
              <h3 className="text-xl font-medium text-white mb-2">Nenhum conteúdo encontrado</h3>
              <p className="text-gray-400 mb-6">Tente ajustar os filtros ou termos de busca</p>
              <button
                onClick={handleClearFilters}
                className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg transition-colors whitespace-nowrap"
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

export default GeralPage;
