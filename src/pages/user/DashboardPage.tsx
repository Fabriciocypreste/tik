
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';

interface UserData {
  id: string;
  email: string;
  user_metadata: {
    full_name: string;
  };
}

interface SubscriptionData {
  id: number;
  start_date: string;
  end_date: string;
  status: string;
  payment_status: string;
  subscription_plans: {
    name: string;
    price: number;
    duration_months: number;
  };
}

interface WatchHistory {
  id: string;
  title: string;
  category: string;
  duration: string;
  watched_at: string;
  progress: number;
  thumbnail: string;
}

interface Favorite {
  id: string;
  title: string;
  category: string;
  thumbnail: string;
  added_at: string;
}

export default function DashboardPage() {
  const [user, setUser] = useState<UserData | null>(null);
  const [subscription, setSubscription] = useState<SubscriptionData | null>(null);
  const [watchHistory, setWatchHistory] = useState<WatchHistory[]>([]);
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState('overview');
  const [showM3UModal, setShowM3UModal] = useState(false);
  const [m3uUrl, setM3uUrl] = useState('');
  const [m3uFile, setM3uFile] = useState<File | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Permitir acesso livre - sem necessidade de login
    const fromShow = location.state?.fromShow || sessionStorage.getItem('fromShow');

    // Sempre permitir acesso sem verificação de login para demonstração
    sessionStorage.setItem('userBypass', 'true');

    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      setLoading(true);

      // Dados mock para demonstração
      const mockUserData = {
        id: '1',
        email: 'usuario@teste.com',
        user_metadata: {
          full_name: 'João Silva'
        },
        created_at: new Date().toISOString()
      };

      const mockSubscription = {
        id: 1,
        user_id: '1',
        plan_id: 1,
        status: 'active',
        payment_status: 'paid',
        start_date: new Date().toISOString(),
        end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        subscription_plans: {
          name: 'Premium',
          price: 49.90,
          features: ['4K Ultra HD', 'Múltiplos dispositivos', 'Suporte 24/7']
        }
      };

      setUser(mockUserData);
      setSubscription(mockSubscription);
    } catch (error) {
      console.error('Erro ao buscar dados do usuário:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    // Limpar bypass e sessão
    sessionStorage.removeItem('fromShow');
    sessionStorage.removeItem('userBypass');
    await supabase.auth.signOut();
    navigate('/');
  };

  const handleM3UImport = () => {
    setShowM3UModal(true);
  };

  const handleM3USubmit = () => {
    if (m3uUrl || m3uFile) {
      // Aqui você processaria o arquivo/URL M3U
      console.log('Importando M3U:', m3uUrl || m3uFile?.name);
      setShowM3UModal(false);
      setM3uUrl('');
      setM3uFile(null);
      // Mostrar feedback de sucesso
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('pt-BR');
  };

  const getDaysRemaining = (endDate: string) => {
    const today = new Date();
    const end = new Date(endDate);
    const diffTime = end.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getTimeAgo = (dateString: string) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

    if (diffInHours < 1) return 'Agora há pouco';
    if (diffInHours < 24) return `Há ${diffInHours}h`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `Há ${diffInDays} dia${diffInDays > 1 ? 's' : ''}`;
    return formatDate(dateString);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center">
        <div className="text-white text-center">
          <i className="ri-loader-4-line animate-spin text-4xl mb-4"></i>
          <p>Carregando seu dashboard...</p>
        </div>
      </div>
    );
  }

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-8 border border-white/20">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-3xl font-bold text-white mb-2">
              Olá, {user?.user_metadata?.full_name || 'Usuário'}! 👋
            </h2>
            <p className="text-red-200 text-lg">
              Bem-vindo ao seu painel de controle. Aqui você pode gerenciar sua conta e assinatura.
            </p>
          </div>
          <div className="text-right">
            <p className="text-red-300 text-sm">Membro desde</p>
            <p className="text-white font-medium">
              {user?.email && formatDate(new Date().toISOString())}
            </p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-red-300 text-sm">Horas Assistidas</p>
              <p className="text-2xl font-bold text-white">142h</p>
            </div>
            <div className="w-12 h-12 bg-red-500/20 rounded-lg flex items-center justify-center">
              <i className="ri-time-line text-2xl text-red-400"></i>
            </div>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-red-300 text-sm">Favoritos</p>
              <p className="text-2xl font-bold text-white">{favorites.length}</p>
            </div>
            <div className="w-12 h-12 bg-red-500/20 rounded-lg flex items-center justify-center">
              <i className="ri-heart-fill text-2xl text-red-400"></i>
            </div>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-red-300 text-sm">Canais</p>
              <p className="text-2xl font-bold text-white">348</p>
            </div>
            <div className="w-12 h-12 bg-red-500/20 rounded-lg flex items-center justify-center">
              <i className="ri-tv-line text-2xl text-red-400"></i>
            </div>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-red-300 text-sm">Downloads</p>
              <p className="text-2xl font-bold text-white">23</p>
            </div>
            <div className="w-12 h-12 bg-red-500/20 rounded-lg flex items-center justify-center">
              <i className="ri-download-line text-2xl text-red-400"></i>
            </div>
          </div>
        </div>
      </div>

      {/* ... rest of the existing code with red color updates ... */}
    </div>
  );

  const renderWatchHistory = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Histórico de Visualização</h2>
        <button className="bg-red-500/20 text-red-400 px-4 py-2 rounded-lg hover:bg-red-500/30 transition-colors cursor-pointer whitespace-nowrap">
          <i className="ri-delete-bin-line mr-2"></i>
          Limpar Histórico
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {watchHistory.map((item) => (
          <div key={item.id} className="bg-white/10 backdrop-blur-xl rounded-2xl overflow-hidden border border-white/20">
            <div className="relative">
              <img
                src={item.thumbnail}
                alt={item.title}
                className="w-full h-40 object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://via.placeholder.com/300x200?text=' + encodeURIComponent(item.title);
                }}
              />
              {item.progress > 0 && (
                <div className="absolute bottom-0 left-0 right-0 bg-black/50 p-2">
                  <div className="w-full bg-gray-600 rounded-full h-1">
                    <div
                      className="bg-blue-500 h-1 rounded-full transition-all duration-300"
                      style={{ width: `${item.progress}%` }}
                    ></div>
                  </div>
                  <p className="text-xs text-white mt-1">{item.progress}% assistido</p>
                </div>
              )}
            </div>
            <div className="p-4">
              <h3 className="text-white font-medium mb-2">{item.title}</h3>
              <div className="flex items-center justify-between text-sm">
                <span className="text-blue-300">{item.category}</span>
                <span className="text-gray-400">{item.duration}</span>
              </div>
              <p className="text-xs text-gray-400 mt-2">{getTimeAgo(item.watched_at)}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderFavorites = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Meus Favoritos</h2>
        <p className="text-blue-300">{favorites.length} item{favorites.length !== 1 ? 's' : ''}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {favorites.map((item) => (
          <div key={item.id} className="bg-white/10 backdrop-blur-xl rounded-2xl overflow-hidden border border-white/20">
            <div className="relative">
              <img
                src={item.thumbnail}
                alt={item.title}
                className="w-full h-40 object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://via.placeholder.com/300x200?text=' + encodeURIComponent(item.title);
                }}
              />
              <button className="absolute top-2 right-2 bg-red-500/80 text-white p-2 rounded-full hover:bg-red-500 transition-colors cursor-pointer">
                <i className="ri-heart-fill text-sm"></i>
              </button>
            </div>
            <div className="p-4">
              <h3 className="text-white font-medium mb-2">{item.title}</h3>
              <div className="flex items-center justify-between text-sm">
                <span className="text-blue-300">{item.category}</span>
                <span className="text-gray-400">Adicionado {getTimeAgo(item.added_at)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderSettings = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-white">Configurações</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Perfil */}
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
          <h3 className="text-xl font-bold text-white mb-4">Perfil</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-blue-300 mb-2">Nome Completo</label>
              <input
                type="text"
                defaultValue={user?.user_metadata?.full_name || ''}
                className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                placeholder="Seu nome completo"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-blue-300 mb-2">Email</label>
              <input
                type="email"
                defaultValue={user?.email || ''}
                className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                disabled
              />
            </div>
            <button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-colors cursor-pointer whitespace-nowrap">
              Salvar Alterações
            </button>
          </div>
        </div>

        {/* Preferências */}
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
          <h3 className="text-xl font-bold text-white mb-4">Preferências</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-white">Reprodução automática</span>
              <button className="bg-blue-600 w-12 h-6 rounded-full p-1 cursor-pointer">
                <div className="bg-white w-4 h-4 rounded-full ml-auto"></div>
              </button>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white">Notificações por email</span>
              <button className="bg-gray-600 w-12 h-6 rounded-full p-1 cursor-pointer">
                <div className="bg-white w-4 h-4 rounded-full"></div>
              </button>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white">Modo escuro</span>
              <button className="bg-blue-600 w-12 h-6 rounded-full p-1 cursor-pointer">
                <div className="bg-white w-4 h-4 rounded-full ml-auto"></div>
              </button>
            </div>
            <div>
              <label className="block text-sm font-medium text-blue-300 mb-2">Qualidade padrão</label>
              <select className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white pr-8 backdrop-blur-sm">
                <option value="auto">Automática</option>
                <option value="1080p">1080p</option>
                <option value="720p">720p</option>
                <option value="480p">480p</option>
              </select>
            </div>
          </div>
        </div>

        {/* Segurança */}
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
          <h3 className="text-xl font-bold text-white mb-4">Segurança</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-blue-300 mb-2">Senha Atual</label>
              <input
                type="password"
                className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                placeholder="Senha atual"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-blue-300 mb-2">Nova Senha</label>
              <input
                type="password"
                className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                placeholder="Nova senha"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-blue-300 mb-2">Confirmar Senha</label>
              <input
                type="password"
                className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                placeholder="Confirmar nova senha"
              />
            </div>
            <button className="bg-gradient-to-r from-green-600 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-green-700 hover:to-blue-700 transition-colors cursor-pointer whitespace-nowrap">
              Alterar Senha
            </button>
          </div>
        </div>

        {/* Assinatura */}
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
          <h3 className="text-xl font-bold text-white mb-4">Assinatura</h3>
          {subscription ? (
            <div className="space-y-4">
              <div className="p-4 bg-blue-500/20 rounded-lg border border-blue-500/30">
                <h4 className="text-blue-300 font-medium">{subscription.subscription_plans.name}</h4>
                <p className="text-white text-2xl font-bold">R$ {subscription.subscription_plans.price}</p>
                <p className="text-blue-200 text-sm">por {subscription.subscription_plans.duration_months} mês(es)</p>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-blue-200">Próximo pagamento:</span>
                  <span className="text-white">{formatDate(subscription.end_date)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-blue-200">Status do pagamento:</span>
                  <span className={subscription.payment_status === 'paid' ? 'text-green-400' : 'text-yellow-400'}>
                    {subscription.payment_status === 'paid' ? 'Em dia' : 'Pendente'}
                  </span>
                </div>
              </div>
              <div className="flex space-x-2">
                <button className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-2 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-colors cursor-pointer whitespace-nowrap">
                  Alterar Plano
                </button>
                <button className="flex-1 bg-red-500/20 text-red-400 py-2 rounded-lg hover:bg-red-500/30 transition-colors cursor-pointer whitespace-nowrap">
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-4">
              <i className="ri-vip-crown-line text-4xl text-blue-400 mb-4"></i>
              <p className="text-blue-200 mb-4">Nenhuma assinatura ativa</p>
              <button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-colors cursor-pointer whitespace-nowrap">
                Ver Planos
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderActiveSection = () => {
    switch (activeSection) {
      case 'history':
        return renderWatchHistory();
      case 'favorites':
        return renderFavorites();
      case 'settings':
        return renderSettings();
      default:
        return renderOverview();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
      {/* Header com badge de acesso livre */}
      <header className="bg-white/5 backdrop-blur-xl border-b border-white/10 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <img
                src="https://rmjconcept.com/logotipo.png"
                alt="RMJ Concept"
                className="h-12 w-auto object-contain"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const fallback = target.nextElementSibling as HTMLElement;
                  if (fallback) fallback.style.display = 'flex';
                }}
              />
              <div className="bg-gradient-to-r from-red-600 to-red-700 w-12 h-12 rounded-xl items-center justify-center hidden">
                <i className="ri-tv-line text-white"></i>
              </div>
            </div>
            <div>
              <h1 className="text-xl font-bold text-white" style={{fontFamily: 'Pacifico, serif'}}>RMJ IPTV</h1>
              <p className="text-red-200 text-sm">Dashboard do Usuário</p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* Badge de Acesso Livre */}
            <div className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-xs font-semibold">
              <i className="ri-shield-check-line mr-1"></i>
              Acesso Livre
            </div>

            <Link
              to="/"
              className="bg-gradient-to-r from-red-600 to-red-700 text-white px-4 py-2 rounded-lg hover:from-red-700 hover:to-red-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <i className="ri-home-line mr-2"></i>
              Ver Site
            </Link>
            <button
              onClick={handleLogout}
              className="bg-white/10 text-white px-4 py-2 rounded-lg hover:bg-white/20 transition-colors cursor-pointer whitespace-nowrap backdrop-blur-sm"
            >
              <i className="ri-logout-box-line mr-2"></i>
              Sair
            </button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white/5 backdrop-blur-xl border-r border-white/10 min-h-screen">
          <div className="p-6">
            <div className="flex items-center space-x-3 mb-8">
              <div className="w-10 h-10 bg-gradient-to-r from-red-600 to-red-700 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold">
                  {user?.user_metadata?.full_name?.charAt(0) || user?.email?.charAt(0) || 'U'}
                </span>
              </div>
              <div>
                <p className="text-white font-medium">{user?.user_metadata?.full_name || 'Usuário'}</p>
                <p className="text-red-300 text-sm">{subscription?.subscription_plans.name || 'Sem plano'}</p>
              </div>
            </div>

            <nav className="space-y-2">
              {[
                { id: 'overview', icon: 'ri-dashboard-line', label: 'Visão Geral' },
                { id: 'history', icon: 'ri-history-line', label: 'Histórico' },
                { id: 'favorites', icon: 'ri-heart-line', label: 'Favoritos' },
                { id: 'settings', icon: 'ri-settings-line', label: 'Configurações' }
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 cursor-pointer ${
                    activeSection === item.id
                      ? 'bg-red-600 text-white border border-red-400 scale-105'
                      : 'text-gray-300 hover:bg-red-600 hover:text-white hover:border hover:border-red-400 hover:scale-105'
                  }`}
                >
                  <i className={`${item.icon} text-lg`}></i>
                  <span className="font-medium">{item.label}</span>
                  {activeSection === item.id && (
                    <i className="ri-arrow-right-s-line text-lg ml-auto"></i>
                  )}
                </button>
              ))}
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          {renderActiveSection()}
        </main>
      </div>

      {/* M3U Import Modal */}
      {showM3UModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Carregar Lista M3U</h3>
              <button
                onClick={() => setShowM3UModal(false)}
                className="text-gray-300 hover:text-white cursor-pointer"
              >
                <i className="ri-close-line text-2xl"></i>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-red-300 mb-2">URL da Lista M3U</label>
                <input
                  type="url"
                  value={m3uUrl}
                  onChange={(e) => setM3uUrl(e.target.value)}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  placeholder="https://exemplo.com/lista.m3u"
                />
              </div>

              <div className="text-center">
                <span className="text-gray-400">ou</span>
              </div>

              <div>
                <label className="block text-sm font-medium text-red-300 mb-2">Upload de Arquivo</label>
                <input
                  type="file"
                  accept=".m3u,.m3u8"
                  onChange={(e) => setM3uFile(e.target.files?.[0] || null)}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                />
              </div>

              <div className="bg-red-500/20 border border-red-500/30 rounded-lg p-3">
                <p className="text-red-300 text-sm">
                  <i className="ri-information-line mr-2"></i>
                  Formatos suportados: M3U e M3U8
                </p>
              </div>
            </div>

            <div className="flex space-x-3 pt-6">
              <button
                onClick={() => setShowM3UModal(false)}
                className="flex-1 bg-white/10 text-white py-2 rounded-lg hover:bg-white/20 transition-colors cursor-pointer whitespace-nowrap backdrop-blur-sm"
              >
                Cancelar
              </button>
              <button
                onClick={handleM3USubmit}
                className="flex-1 bg-gradient-to-r from-red-600 to-red-700 text-white py-2 rounded-lg hover:from-red-700 hover:to-red-800 transition-colors cursor-pointer whitespace-nowrap"
                disabled={!m3uUrl && !m3uFile}
              >
                Carregar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
