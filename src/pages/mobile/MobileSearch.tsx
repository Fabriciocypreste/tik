
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

interface SearchResult {
  id: string;
  title: string;
  type: 'movie' | 'series' | 'documentary';
  year: number;
  rating: number;
  image: string;
  genre: string[];
}

const MobileSearch: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [recentSearches] = useState([
    'Stranger Things',
    'The Witcher',
    'Breaking Bad',
    'La Casa de Papel',
    'Wednesday'
  ]);

  const popularContent = [
    {
      id: '1',
      title: 'Wednesday',
      type: 'series' as const,
      year: 2022,
      rating: 8.1,
      image: 'https://readdy.ai/api/search-image?query=Wednesday%20Netflix%20series%20poster%20with%20gothic%20dark%20theme%2C%20Wednesday%20Addams%20character%2C%20mysterious%20school%20setting%2C%20Tim%20Burton%20style&width=200&height=300&seq=search-wednesday&orientation=portrait',
      genre: ['Comédia', 'Terror', 'Sobrenatural']
    },
    {
      id: '2',
      title: 'The Crown',
      type: 'series' as const,
      year: 2023,
      rating: 8.7,
      image: 'https://readdy.ai/api/search-image?query=The%20Crown%20Netflix%20series%20poster%20with%20royal%20British%20theme%2C%20Queen%20Elizabeth%20character%2C%20elegant%20palace%20setting%2C%20historical%20drama%20style&width=200&height=300&seq=search-crown&orientation=portrait',
      genre: ['Drama', 'História', 'Biografia']
    },
    {
      id: '3',
      title: 'Squid Game',
      type: 'series' as const,
      year: 2021,
      rating: 8.0,
      image: 'https://readdy.ai/api/search-image?query=Squid%20Game%20Netflix%20series%20poster%20with%20Korean%20survival%20thriller%20theme%2C%20colorful%20playground%20games%2C%20dark%20psychological%20drama&width=200&height=300&seq=search-squid&orientation=portrait',
      genre: ['Thriller', 'Drama', 'Ação']
    },
    {
      id: '4',
      title: 'Ozark',
      type: 'series' as const,
      year: 2022,
      rating: 8.4,
      image: 'https://readdy.ai/api/search-image?query=Ozark%20Netflix%20series%20poster%20with%20crime%20thriller%20theme%2C%20money%20laundering%20story%2C%20dark%20dramatic%20atmosphere%2C%20Missouri%20setting&width=200&height=300&seq=search-ozark&orientation=portrait',
      genre: ['Crime', 'Drama', 'Thriller']
    }
  ];

  useEffect(() => {
    if (searchQuery.trim()) {
      setIsSearching(true);
      // Simular busca
      const timer = setTimeout(() => {
        const filtered = popularContent.filter(item =>
          item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.genre.some(g => g.toLowerCase().includes(searchQuery.toLowerCase()))
        );
        setSearchResults(filtered);
        setIsSearching(false);
      }, 500);

      return () => clearTimeout(timer);
    } else {
      setSearchResults([]);
      setIsSearching(false);
    }
  }, [searchQuery]);

  const handleGoBack = () => {
    navigate(-1);
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header com busca */}
      <div className="sticky top-0 bg-black/95 backdrop-blur-sm border-b border-gray-800 z-10">
        <div className="flex items-center space-x-4 p-4">
          <button
            onClick={handleGoBack}
            className="w-10 h-10 flex items-center justify-center"
          >
            <i className="ri-arrow-left-line text-white text-xl"></i>
          </button>
          
          <div className="flex-1 relative">
            <div className="relative">
              <i className="ri-search-line absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar filmes, séries e muito mais..."
                className="w-full bg-gray-800 text-white pl-10 pr-4 py-3 rounded-lg border-none outline-none focus:ring-2 focus:ring-red-500 text-sm"
                autoFocus
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                >
                  <i className="ri-close-line text-lg"></i>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 py-6">
        {/* Buscas Recentes */}
        {!searchQuery && (
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-white mb-4">Buscas Recentes</h2>
            <div className="space-y-3">
              {recentSearches.map((search, index) => (
                <button
                  key={index}
                  onClick={() => setSearchQuery(search)}
                  className="flex items-center space-x-3 w-full text-left"
                >
                  <i className="ri-history-line text-gray-400"></i>
                  <span className="text-gray-300">{search}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Resultados da Busca */}
        {searchQuery && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white">
                {isSearching ? 'Buscando...' : `Resultados para "${searchQuery}"`}
              </h2>
              {!isSearching && searchResults.length > 0 && (
                <span className="text-sm text-gray-400">{searchResults.length} resultados</span>
              )}
            </div>

            {isSearching ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"></div>
              </div>
            ) : searchResults.length > 0 ? (
              <div className="space-y-4">
                {searchResults.map((item) => (
                  <div key={item.id} className="flex space-x-4 p-3 bg-gray-900/50 rounded-lg">
                    <div className="w-20 h-28 bg-gray-800 rounded-lg overflow-hidden flex-shrink-0">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-white font-medium text-sm mb-1">{item.title}</h3>
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="text-xs text-gray-400 bg-gray-800 px-2 py-1 rounded">
                          {item.type === 'series' ? 'Série' : 'Filme'}
                        </span>
                        <span className="text-xs text-gray-400">{item.year}</span>
                        <div className="flex items-center">
                          <i className="ri-star-fill text-yellow-400 text-xs mr-1"></i>
                          <span className="text-xs text-gray-400">{item.rating}</span>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {item.genre.slice(0, 3).map((genre, genreIndex) => (
                          <span key={genreIndex} className="text-xs text-gray-400">
                            {genre}{genreIndex < Math.min(item.genre.length, 3) - 1 ? ' • ' : ''}
                          </span>
                        ))}
                      </div>
                    </div>
                    <button className="w-8 h-8 flex items-center justify-center">
                      <i className="ri-play-circle-line text-white text-2xl"></i>
                    </button>
                  </div>
                ))}
              </div>
            ) : searchQuery && !isSearching ? (
              <div className="text-center py-12">
                <i className="ri-search-line text-gray-600 text-6xl mb-4"></i>
                <h3 className="text-white text-lg font-medium mb-2">Nenhum resultado encontrado</h3>
                <p className="text-gray-400 text-sm">
                  Tente buscar por outro termo ou verifique a ortografia
                </p>
              </div>
            ) : null}
          </div>
        )}

        {/* Conteúdo Popular (quando não há busca) */}
        {!searchQuery && (
          <div>
            <h2 className="text-lg font-semibold text-white mb-4">Popular no Netflix</h2>
            <div className="grid grid-cols-2 gap-4">
              {popularContent.map((item) => (
                <div key={item.id} className="space-y-2">
                  <div className="relative bg-gray-800 rounded-lg overflow-hidden aspect-[2/3]">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    <div className="absolute top-2 right-2">
                      <div className="flex items-center bg-black/70 rounded px-2 py-1">
                        <i className="ri-star-fill text-yellow-400 text-xs mr-1"></i>
                        <span className="text-white text-xs">{item.rating}</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-white text-sm font-medium truncate">{item.title}</h3>
                    <p className="text-gray-400 text-xs">{item.year} • {item.type === 'series' ? 'Série' : 'Filme'}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom padding para navegação */}
      <div className="h-20"></div>
    </div>
  );
};

export default MobileSearch;
