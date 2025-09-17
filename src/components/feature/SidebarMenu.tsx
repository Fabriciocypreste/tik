
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

const SidebarMenu: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const location = useLocation();

  const menuItems = [
    { path: '/', icon: 'ri-home-fill', label: 'Início' },
    { path: '/movies', icon: 'ri-movie-fill', label: 'Filmes' },
    { path: '/series', icon: 'ri-tv-fill', label: 'Séries' },
    { path: '/channels', icon: 'ri-live-fill', label: 'Canais' },
    { path: '/sports', icon: 'ri-football-fill', label: 'Esportes' },
    { path: '/news', icon: 'ri-newspaper-fill', label: 'Notícias' },
    { path: '/kids', icon: 'ri-bear-smile-fill', label: 'Infantil' },
    { path: '/recent', icon: 'ri-time-fill', label: 'Recentes' },
    { path: '/settings', icon: 'ri-settings-fill', label: 'Configurações' },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <div 
      className={`fixed left-0 top-0 h-full bg-black/95 border-r border-gray-800 z-50 transition-all duration-300 flex flex-col ${
        isExpanded ? 'w-64' : 'w-16'
      }`}
      onMouseEnter={() => setIsExpanded(true)}
      onMouseLeave={() => setIsExpanded(false)}
    >
      {/* Header */}
      <div className="p-4 border-b border-gray-800">
        <div className="flex items-center">
          <div className="w-8 h-8 flex items-center justify-center">
            <i className="ri-tv-2-fill text-red-500 text-xl"></i>
          </div>
          <span 
            className={`ml-3 text-white font-bold text-lg transition-opacity duration-300 ${
              isExpanded ? 'opacity-100' : 'opacity-0'
            }`}
            style={{ fontFamily: '"Pacifico", serif' }}
          >
            AppPito
          </span>
        </div>
      </div>

      {/* Menu Items */}
      <div className="flex-1 py-4">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center px-4 py-3 text-gray-300 hover:text-white hover:bg-gray-800/50 transition-all duration-200 relative group ${
              isActive(item.path) ? 'text-white bg-gray-800/30 border-r-2 border-red-500' : ''
            }`}
          >
            <div className="w-8 h-8 flex items-center justify-center">
              <i className={`${item.icon} text-xl`}></i>
            </div>
            <span 
              className={`ml-3 transition-opacity duration-300 whitespace-nowrap ${
                isExpanded ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {item.label}
            </span>
            
            {/* Tooltip quando fechado */}
            {!isExpanded && (
              <div className="absolute left-16 bg-gray-900 text-white px-2 py-1 rounded text-sm opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
                {item.label}
              </div>
            )}
          </Link>
        ))}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-800">
        <div className="flex items-center">
          <div className="w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center">
            <i className="ri-user-fill text-gray-300"></i>
          </div>
          <div 
            className={`ml-3 transition-opacity duration-300 ${
              isExpanded ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <p className="text-white text-sm">Usuário</p>
            <button className="text-gray-400 text-xs hover:text-white">
              Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SidebarMenu;
