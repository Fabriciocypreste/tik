
import { useLocation, Link } from 'react-router-dom';
import { useState } from 'react';

interface MobileNavigationProps {
  onNavClick?: (path: string) => void;
}

export const MobileNavigation: React.FC<MobileNavigationProps> = ({ onNavClick }) => {
  const location = useLocation();
  const [showMenu, setShowMenu] = useState(false);
  
  const navItems = [
    { path: '/', icon: 'ri-home-line', activeIcon: 'ri-home-fill', label: 'Início' },
    { path: '/mobile/search', icon: 'ri-search-line', activeIcon: 'ri-search-fill', label: 'Buscar' },
    { path: '/mobile/downloads', icon: 'ri-download-line', activeIcon: 'ri-download-fill', label: 'Downloads' },
    { path: '/mobile/menu', icon: 'ri-menu-line', activeIcon: 'ri-menu-fill', label: 'Menu' },
  ];

  const handleNavClick = (path: string) => {
    setShowMenu(false);
    if (onNavClick) {
      onNavClick(path);
    }
  };

  return (
    <>
      <nav className="mobile-nav md:hidden bg-gray-900/95 backdrop-blur-sm border-t border-gray-700 fixed bottom-0 left-0 right-0 z-50">
        <div className="flex justify-around items-center py-3 safe-area-bottom">
          {navItems.map((item, index) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path!}
                onClick={() => handleNavClick(item.path!)}
                className="flex flex-col items-center space-y-1 p-2 transition-all duration-200"
              >
                <i className={`${isActive ? item.activeIcon : item.icon} text-2xl ${
                  isActive ? 'text-white' : 'text-gray-400'
                }`}></i>
                <span className={`text-xs font-medium whitespace-nowrap ${
                  isActive ? 'text-white' : 'text-gray-400'
                }`}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
};

export default MobileNavigation;
