
import React, { useState } from 'react';
import Header from '../../components/feature/Header';
import MobileHeader from '../../components/feature/MobileHeader';
import Footer from '../../components/feature/Footer';
import { IPTVChannelGrid } from '../../components/feature/IPTVChannelGrid';

export const IPTVPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const categories = [
    { id: 'all', name: 'Todos', icon: 'ri-tv-line' },
    { id: 'movies', name: 'Filmes', icon: 'ri-movie-line' },
    { id: 'series', name: 'Séries', icon: 'ri-film-line' },
    { id: 'sports', name: 'Esportes', icon: 'ri-football-line' },
    { id: 'kids', name: 'Infantil', icon: 'ri-bear-smile-line' },
    { id: 'news', name: 'Notícias', icon: 'ri-newspaper-line' },
    { id: 'geral', name: 'Geral', icon: 'ri-play-circle-line' }
  ];

  // Props vazias para o Header - ele vai usar valores padrão internos
  const headerProps = {
    searchQuery: '',
    onSearchChange: () => {},
    selectedCategory: 'all',
    onCategoryChange: () => {},
    categories: [],
    onImportClick: () => {},
    onClearFilters: () => {},
    showFavoritesOnly: false,
    onToggleFavorites: () => {},
    stats: {
      total: 0,
      filtered: 0,
      categories: 0,
      hls: 0,
      direct: 0,
      favorites: 0
    }
  };

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header Desktop */}
      <div className="hidden lg:block">
        <Header {...headerProps} />
      </div>
      
      {/* Header Mobile */}
      <div className="lg:hidden">
        <MobileHeader />
      </div>

      {/* Conteúdo Principal */}
      <main className="pt-16 lg:pt-20">
        {/* Filtros */}
        <div className="container mx-auto px-4 py-6 border-b border-gray-800">
          {/* Busca */}
          <div className="mb-6">
            <div className="relative max-w-md mx-auto">
              <input
                type="text"
                placeholder="Buscar canais, filmes ou séries..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-gray-800 text-white placeholder-gray-400 px-4 py-3 pl-12 rounded-lg border border-gray-700 focus:border-red-500 focus:outline-none transition-colors"
              />
              <i className="ri-search-line absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg"></i>
            </div>
          </div>

          {/* Filtros de categoria */}
          <div className="flex flex-wrap justify-center gap-2">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full font-medium transition-all ${
                  selectedCategory === category.id
                    ? 'bg-red-600 text-white'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white'
                }`}
              >
                <i className={`${category.icon} text-lg`}></i>
                <span>{category.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Grid de conteúdo */}
        <IPTVChannelGrid 
          category={selectedCategory}
          searchTerm={searchTerm}
          title="Lista IPTV Completa"
        />
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
};
