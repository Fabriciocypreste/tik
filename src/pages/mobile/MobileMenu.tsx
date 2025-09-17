
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function MobileMenu() {
  const [user] = useState({
    name: 'Andrew Ainsley',
    email: 'andrew@example.com',
    plan: 'Premium Member',
    avatar: 'https://readdy.ai/api/search-image?query=professional%20young%20man%20avatar%20profile%20picture%20modern%20stylish%20casual%20friendly%20smile%20high%20quality%20portrait&width=80&height=80&seq=profile2&orientation=squarish'
  });
  
  const navigate = useNavigate();

  const menuItems = [
    { icon: 'ri-user-line', label: 'Edit Profile', path: '/mobile/profile' },
    { icon: 'ri-notification-2-line', label: 'Notification', path: '/mobile/notifications' },
    { icon: 'ri-download-2-line', label: 'Download', path: '/mobile/downloads' },
    { icon: 'ri-shield-check-line', label: 'Security', path: '/mobile/security' },
    { icon: 'ri-global-line', label: 'Language', path: '/mobile/language', info: 'English (US)' },
    { icon: 'ri-eye-line', label: 'Dark Mode', path: '/mobile/theme', toggle: true },
    { icon: 'ri-question-line', label: 'Help Center', path: '/mobile/help' },
    { icon: 'ri-information-line', label: 'Privacy Policy', path: '/mobile/privacy' },
  ];

  const handleItemClick = (path: string) => {
    navigate(path);
  };

  const handleLogout = () => {
    navigate('/mobile/auth');
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="flex items-center justify-between px-6 pt-14 pb-6">
        <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
        <button className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
          <i className="ri-more-2-line text-gray-700 text-xl"></i>
        </button>
      </div>

      <div className="px-6 space-y-8">
        {/* User Profile */}
        <div className="flex items-center space-x-4 p-6 bg-gray-50 rounded-3xl">
          <div className="w-20 h-20 rounded-full overflow-hidden">
            <img
              src={user.avatar}
              alt={user.name}
              className="w-full h-full object-cover"
            />
          </div>
          
          <div className="flex-1">
            <h2 className="text-gray-900 font-bold text-xl">{user.name}</h2>
            <p className="text-gray-500 text-sm mb-2">{user.email}</p>
            <div className="bg-red-500 text-white text-xs px-3 py-1 rounded-full font-bold inline-block">
              {user.plan}
            </div>
          </div>
        </div>

        {/* Menu Items */}
        <div className="space-y-2">
          {menuItems.map((item, index) => (
            <button
              key={index}
              onClick={() => handleItemClick(item.path)}
              className="w-full flex items-center justify-between p-5 bg-gray-50 rounded-2xl hover:bg-gray-100 transition-colors"
            >
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center">
                  <i className={`${item.icon} text-gray-700 text-xl`}></i>
                </div>
                <span className="text-gray-900 font-medium text-lg">{item.label}</span>
              </div>
              
              <div className="flex items-center space-x-2">
                {item.info && (
                  <span className="text-gray-500 text-sm">{item.info}</span>
                )}
                {item.toggle ? (
                  <div className="w-12 h-6 bg-red-500 rounded-full p-1">
                    <div className="w-4 h-4 bg-white rounded-full ml-auto"></div>
                  </div>
                ) : (
                  <i className="ri-arrow-right-s-line text-gray-400 text-xl"></i>
                )}
              </div>
            </button>
          ))}
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center space-x-3 p-5 bg-red-50 text-red-500 rounded-2xl hover:bg-red-100 transition-colors font-semibold"
        >
          <i className="ri-logout-box-line text-xl"></i>
          <span>Logout</span>
        </button>
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 safe-area-bottom">
        <div className="flex justify-around items-center py-4">
          {[
            { icon: 'ri-home-5-line', label: 'Home', path: '/mobile/home' },
            { icon: 'ri-compass-3-line', label: 'Explore', path: '/mobile/search' },
            { icon: 'ri-bookmark-line', label: 'My List', path: '/mobile/favorites' },
            { icon: 'ri-download-2-line', label: 'Download', path: '/mobile/downloads' },
            { icon: 'ri-user-fill', label: 'Profile', path: '/mobile/menu', active: true }
          ].map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className="flex flex-col items-center space-y-1"
            >
              <i className={`${item.icon} text-2xl ${
                item.active ? 'text-red-500' : 'text-gray-400'
              }`}></i>
              <span className={`text-xs font-medium ${
                item.active ? 'text-red-500' : 'text-gray-400'
              }`}>
                {item.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Bottom padding */}
      <div className="h-24"></div>
    </div>
  );
}
