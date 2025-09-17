import { useState } from 'react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const menuItems = [
    { id: 'overview', label: 'Visão Geral', icon: 'ri-dashboard-line' },
    { id: 'content', label: 'Conteúdo', icon: 'ri-file-text-line' },
    { id: 'cms', label: 'CMS', icon: 'ri-pages-line' },
    { id: 'channels', label: 'Canais', icon: 'ri-tv-line' },
    { id: 'movies', label: 'Filmes', icon: 'ri-movie-line' },
    { id: 'lists', label: 'Listas', icon: 'ri-list-unordered' },
    { id: 'banners', label: 'Banners', icon: 'ri-image-line' },
    { id: 'media', label: 'Mídia', icon: 'ri-folder-line' },
    { id: 'page-images', label: 'Imagens das Páginas', icon: 'ri-gallery-line' },
    { id: 'analytics', label: 'Analytics', icon: 'ri-bar-chart-line' },
    { id: 'resellers', label: 'Revendedores', icon: 'ri-group-line' },
    { id: 'theme', label: 'Tema', icon: 'ri-palette-line' },
    { id: 'settings', label: 'Configurações', icon: 'ri-settings-line' }
  ];

  return (
    <aside className={`${isCollapsed ? 'w-16' : 'w-64'} bg-gray-900/90 backdrop-blur-xl border-r border-gray-700/50 min-h-[calc(100vh-80px)] transition-all duration-300 relative`}>
      {/* Botão de Encolher */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3 top-6 w-6 h-6 bg-gray-800 hover:bg-gray-700 border border-gray-600 rounded-full flex items-center justify-center transition-colors cursor-pointer z-10"
      >
        <i className={`${isCollapsed ? 'ri-arrow-right-s-line' : 'ri-arrow-left-s-line'} text-gray-300 text-sm`}></i>
      </button>

      <nav className="p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center ${isCollapsed ? 'justify-center px-2' : 'justify-start px-4'} py-3 rounded-lg transition-all duration-300 cursor-pointer group relative ${
                  activeTab === item.id
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                    : 'text-gray-300 hover:bg-gray-800/50 hover:text-white'
                }`}
                title={isCollapsed ? item.label : ''}
              >
                <i className={`${item.icon} text-lg ${isCollapsed ? '' : 'mr-3'}`}></i>
                {!isCollapsed && (
                  <span className="whitespace-nowrap">{item.label}</span>
                )}
                
                {/* Tooltip para modo colapsado */}
                {isCollapsed && (
                  <div className="absolute left-full ml-2 px-2 py-1 bg-gray-800 text-white text-sm rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-20">
                    {item.label}
                  </div>
                )}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
