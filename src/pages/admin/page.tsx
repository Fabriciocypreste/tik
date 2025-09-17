
import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import DashboardOverview from './components/DashboardOverview';
import ContentManager from './components/ContentManager';
import CMSManager from './components/CMSManager';
import ChannelManager from './components/ChannelManager';
import ListManager from './components/ListManager';
import BannerManager from './components/BannerManager';
import MediaLibrary from './components/MediaLibrary';
import PageImageManager from './components/PageImageManager';
import AnalyticsPanel from './components/AnalyticsPanel';
import ResellerManager from './components/ResellerManager';
import ThemeCustomizer from './components/ThemeCustomizer';
import SettingsPanel from './components/SettingsPanel';
import MovieManager from './components/MovieManager';

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState('overview');
  
  // Verificar se o usuário está logado (implementar lógica real)
  const isAuthenticated = true; // Temporário - implementar verificação real
  
  if (!isAuthenticated) {
    return <Navigate to="/auth/login" replace />;
  }

  const renderActiveComponent = () => {
    switch (activeTab) {
      case 'overview':
        return <DashboardOverview />;
      case 'content':
        return <ContentManager />;
      case 'cms':
        return <CMSManager />;
      case 'channels':
        return <ChannelManager />;
      case 'lists':
        return <ListManager />;
      case 'banners':
        return <BannerManager />;
      case 'media':
        return <MediaLibrary />;
      case 'page-images':
        return <PageImageManager />;
      case 'analytics':
        return <AnalyticsPanel />;
      case 'resellers':
        return <ResellerManager />;
      case 'theme':
        return <ThemeCustomizer />;
      case 'settings':
        return <SettingsPanel />;
      case 'movies':
        return <MovieManager />;
      default:
        return <DashboardOverview />;
    }
  };

  return (
    <div 
      className="min-h-screen text-white relative"
      style={{
        backgroundImage: 'url(https://readdy.ai/api/search-image?query=modern%20dark%20background%20abstract%20geometric%20patterns%20professional%20dashboard%20interface%20deep%20blue%20purple%20gradient%20sleek%20technology%20design&width=1920&height=1080&seq=admin-bg&orientation=landscape)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed'
      }}
    >
      {/* Background Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-black/70 via-purple-900/30 to-black/70 backdrop-blur-sm"></div>
      
      <div className="flex relative z-10">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
        
        <main className="flex-1">
          <div className="p-6">
            <div className="mb-6">
              <h1 className="text-3xl font-bold text-white">Painel Administrativo</h1>
              <p className="text-gray-300 mt-1">Gerencie todo o conteúdo da sua plataforma IPTV</p>
            </div>
            
            {renderActiveComponent()}
          </div>
        </main>
      </div>
    </div>
  );
}
