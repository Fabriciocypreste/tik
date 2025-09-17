import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

const Header: React.FC = () => {
  const location = useLocation();
  const [searchExpanded, setSearchExpanded] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const menuItems = [
    { name: 'Início', path: '/' },
    { name: 'Filmes', path: '/movies' },
    { name: 'Séries', path: '/series' },
    { name: 'Canais', path: '/channels' },
    { name: 'Esportes', path: '/sports' },
    { name: 'Notícias', path: '/news' },
    { name: 'Infantil', path: '/kids' },
    { name: 'Recentes', path: '/recent' },
    { name: 'Configurações', path: '/settings' }
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-b from-black/80 to-transparent">
      <div className="px-4 lg:px-12 py-4 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center space-x-8">
          <img 
            src="https://static.readdy.ai/image/df8cac4e7f634df43acfe72c95200b4a/329cf79860a97269851a7897f64960f3.png" 
            alt="Logo" 
            className="w-24 h-16 object-contain"
          />
          
          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-6">
            {menuItems.map((item) => (
              <Link 
                key={item.path}
                to={item.path} 
                className={`text-sm font-medium hover:text-gray-300 transition-colors whitespace-nowrap ${isActive(item.path) ? 'text-white' : 'text-gray-300'}`}
              >
                {item.name}
              </Link>
            ))}
          </nav>
        </div>

        {/* Right Side Controls */}
        <div className="flex items-center space-x-4">
          {/* Search */}
          <div className="relative">
            {searchExpanded ? (
              <div className="flex items-center">
                <input
                  type="text"
                  placeholder="Títulos, pessoas, gêneros"
                  className="bg-black/50 border border-white/20 text-white px-4 py-1 pr-8 text-sm focus:outline-none focus:border-white/40 w-64"
                  autoFocus
                />
                <button
                  onClick={() => setSearchExpanded(false)}
                  className="absolute right-2 text-white hover:text-gray-300 cursor-pointer"
                >
                  <i className="ri-close-line text-lg"></i>
                </button>
              </div>
            ) : (
              <button
                onClick={() => setSearchExpanded(true)}
                className="text-white hover:text-gray-300 transition-colors cursor-pointer"
              >
                <i className="ri-search-line text-xl"></i>
              </button>
            )}
          </div>

          {/* Notifications */}
          <button className="text-white hover:text-gray-300 transition-colors cursor-pointer">
            <i className="ri-notification-line text-xl"></i>
          </button>

          {/* Profile */}
          <Link 
            to="/settings" 
            className="w-8 h-8 bg-red-600 rounded flex items-center justify-center text-white hover:bg-red-700 transition-colors cursor-pointer"
          >
            <i className="ri-user-line text-sm"></i>
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Header;
