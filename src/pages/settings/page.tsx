
import { useState, useEffect } from 'react';
import Header from '../../components/feature/Header';
import { useFavorites } from '../../hooks/useFavorites';
import Footer from '../../components/feature/Footer';
import MobileNavigation from '../../components/feature/MobileNavigation';

export default function SettingsPage() {
  const [isMenuCollapsed, setIsMenuCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [showImporter, setShowImporter] = useState(false);
  const [settings, setSettings] = useState({
    autoplay: true,
    quality: 'auto',
    language: 'pt-BR',
    notifications: true,
    darkMode: true,
    volume: 80,
    subtitles: false,
    parentalControl: false,
    streamingBuffer: 'medium',
    downloadQuality: 'hd',
  });

  const { favorites } = useFavorites();

  // Detectar dispositivo móvel de forma segura (evita erro em SSR)
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Categorias disponíveis e handlers
  const availableCategories = ['Filmes', 'Séries', 'Esportes', 'Notícias'];

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('');
    setShowFavoritesOnly(false);
  };

  const handleSettingChange = (key: string, value: any) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const stats = {
    total: 0,
    filtered: 0,
    categories: 0,
    hls: 0,
    direct: 0,
    favorites: favorites.length,
  };

  const tabs = [
    { id: 'general', label: 'Geral', icon: 'ri-settings-3-line', color: 'from-blue-600 to-purple-600' },
    { id: 'playback', label: 'Reprodução', icon: 'ri-play-circle-line', color: 'from-green-600 to-blue-600' },
    { id: 'audio', label: 'Áudio e Vídeo', icon: 'ri-volume-up-line', color: 'from-purple-600 to-pink-600' },
    { id: 'account', label: 'Conta', icon: 'ri-user-3-line', color: 'from-orange-600 to-red-600' },
    { id: 'privacy', label: 'Privacidade', icon: 'ri-shield-check-line', color: 'from-indigo-600 to-purple-600' },
    { id: 'about', label: 'Sobre', icon: 'ri-information-line', color: 'from-teal-600 to-green-600' },
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'general':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Card Idioma */}
            <div className="group bg-gradient-to-br from-black/80 to-red-900/20 backdrop-blur-sm rounded-2xl p-8 border border-red-600/30 hover:border-red-400/50 transition-all duration-500 hover:shadow-2xl hover:shadow-red-500/10 transform hover:scale-105">
              <div className="flex items-center space-x-4 mb-6">
                <div className="bg-gradient-to-r from-red-600 to-red-700 p-3 rounded-xl group-hover:scale-110 transition-transform duration-300">
                  <i className="ri-global-line text-white text-2xl"></i>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Idioma da Interface</h3>
                  <p className="text-gray-400">Escolha o idioma do aplicativo</p>
                </div>
              </div>
              <select
                value={settings.language}
                onChange={(e) => handleSettingChange('language', e.target.value)}
                className="w-full bg-black/30 border border-red-600/30 rounded-xl px-6 py-4 text-white focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all duration-300 backdrop-blur-sm pr-8"
              >
                <option value="pt-BR" className="bg-black">
                  Português (Brasil)
                </option>
                <option value="en-US" className="bg-black">
                  English (US)
                </option>
                <option value="es-ES" className="bg-black">
                  Español
                </option>
              </select>
            </div>

            {/* Card Tema Escuro */}
            <div className="group bg-gradient-to-br from-purple-900/20 via-indigo-900/20 to-blue-900/20 backdrop-blur-sm rounded-2xl p-8 border border-white/10 hover:border-purple-400/30 transition-all duration-500 hover:shadow-2xl hover:shadow-purple-500/10 transform hover:scale-105">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-3 rounded-xl group-hover:scale-110 transition-transform duration-300">
                    <i className="ri-moon-line text-white text-2xl"></i>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">Tema Escuro</h3>
                    <p className="text-gray-400">Interface com cores escuras</p>
                  </div>
                </div>
                <button
                  onClick={() => handleSettingChange('darkMode', !settings.darkMode)}
                  className={`relative inline-flex h-8 w-16 items-center rounded-full transition-all duration-300 transform hover:scale-110 ${
                    settings.darkMode ? 'bg-red-600 hover:bg-red-700 shadow-lg' : 'bg-gray-600'
                  }`}
                >
                  <span
                    className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform duration-300 shadow-lg ${
                      settings.darkMode ? 'translate-x-9' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Card Notificações */}
            <div className="group bg-gradient-to-br from-green-900/20 via-teal-900/20 to-blue-900/20 backdrop-blur-sm rounded-2xl p-8 border border-white/10 hover:border-green-400/30 transition-all duration-500 hover:shadow-2xl hover:shadow-green-500/10 transform hover:scale-105">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="bg-gradient-to-r from-green-600 to-teal-600 p-3 rounded-xl group-hover:scale-110 transition-transform duration-300">
                    <i className="ri-notification-3-line text-white text-2xl"></i>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">Notificações</h3>
                    <p className="text-gray-400">Receber alertas de novos conteúdos</p>
                  </div>
                </div>
                <button
                  onClick={() => handleSettingChange('notifications', !settings.notifications)}
                  className={`relative inline-flex h-8 w-16 items-center rounded-full transition-all duration-300 transform hover:scale-110 ${
                    settings.notifications ? 'bg-red-600 hover:bg-red-700 shadow-lg' : 'bg-gray-600'
                  }`}
                >
                  <span
                    className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform duration-300 shadow-lg ${
                      settings.notifications ? 'translate-x-9' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Card Estatísticas */}
            <div className="group bg-gradient-to-br from-orange-900/20 via-red-900/20 to-pink-900/20 backdrop-blur-sm rounded-2xl p-8 border border-white/10 hover:border-orange-400/30 transition-all duration-500 hover:shadow-2xl hover:shadow-orange-500/10 transform hover:scale-105">
              <div className="flex items-center space-x-4 mb-6">
                <div className="bg-gradient-to-r from-orange-600 to-red-600 p-3 rounded-xl group-hover:scale-110 transition-transform duration-300">
                  <i className="ri-bar-chart-line text-white text-2xl"></i>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Estatísticas</h3>
                  <p className="text-gray-400">Seus dados de uso</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/5 rounded-xl p-4 text-center">
                  <p className="text-2xl font-bold text-red-400">{favorites.length}</p>
                  <p className="text-gray-400 text-sm">Favoritos</p>
                </div>
                <div className="bg-white/5 rounded-xl p-4 text-center">
                  <p className="text-2xl font-bold text-red-400">127h</p>
                  <p className="text-gray-400 text-sm">Assistidas</p>
                </div>
              </div>
            </div>
          </div>
        );

      case 'playback':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Card Reprodução Automática */}
            <div className="group bg-gradient-to-br from-green-900/20 via-blue-900/20 to-teal-900/20 backdrop-blur-sm rounded-2xl p-8 border border-white/10 hover:border-green-400/30 transition-all duration-500 hover:shadow-2xl hover:shadow-green-500/10 transform hover:scale-105">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="bg-gradient-to-r from-green-600 to-blue-600 p-3 rounded-xl group-hover:scale-110 transition-transform duration-300">
                    <i className="ri-play-circle-line text-white text-2xl"></i>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">Reprodução Automática</h3>
                    <p className="text-gray-400">Iniciar vídeos automaticamente</p>
                  </div>
                </div>
                <button
                  onClick={() => handleSettingChange('autoplay', !settings.autoplay)}
                  className={`relative inline-flex h-8 w-16 items-center rounded-full transition-all duration-300 transform hover:scale-110 ${
                    settings.autoplay ? 'bg-red-600 hover:bg-red-700 shadow-lg' : 'bg-gray-600'
                  }`}
                >
                  <span
                    className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform duration-300 shadow-lg ${
                      settings.autoplay ? 'translate-x-9' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Card Qualidade */}
            <div className="group bg-gradient-to-br from-purple-900/20 via-pink-900/20 to-red-900/20 backdrop-blur-sm rounded-2xl p-8 border border-white/10 hover:border-purple-400/30 transition-all duration-500 hover:shadow-2xl hover:shadow-purple-500/10 transform hover:scale-105">
              <div className="flex items-center space-x-4 mb-6">
                <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-3 rounded-xl group-hover:scale-110 transition-transform duration-300">
                  <i className="ri-hd-line text-white text-2xl"></i>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Qualidade Padrão</h3>
                  <p className="text-gray-400">Qualidade de vídeo preferida</p>
                </div>
              </div>
              <select
                value={settings.quality}
                onChange={(e) => handleSettingChange('quality', e.target.value)}
                className="w-full bg-white/10 border border-white/20 rounded-xl px-6 py-4 text-white focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all duration-300 pr-8"
              >
                <option value="auto" className="bg-gray-800">
                  Automática
                </option>
                <option value="4k" className="bg-gray-800">
                  4K (Ultra HD)
                </option>
                <option value="1080p" className="bg-gray-800">
                  1080p (Full HD)
                </option>
                <option value="720p" className="bg-gray-800">
                  720p (HD)
                </option>
                <option value="480p" className="bg-gray-800">
                  480p
                </option>
              </select>
            </div>

            {/* Card Buffer */}
            <div className="lg:col-span-2 group bg-gradient-to-br from-indigo-900/20 via-purple-900/20 to-blue-900/20 backdrop-blur-sm rounded-2xl p-8 border border-white/10 hover:border-indigo-400/30 transition-all duration-500 hover:shadow-2xl hover:shadow-indigo-500/10 transform hover:scale-[1.02]">
              <div className="flex items-center space-x-4 mb-6">
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-3 rounded-xl group-hover:scale-110 transition-transform duration-300">
                  <i className="ri-refresh-line text-white text-2xl"></i>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Buffer de Streaming</h3>
                  <p className="text-gray-400">Tempo de pré-carregamento para melhor qualidade</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                {['low', 'medium', 'high'].map((level) => (
                  <button
                    key={level}
                    onClick={() => handleSettingChange('streamingBuffer', level)}
                    className={`p-4 rounded-xl transition-all duration-300 transform hover:scale-105 ${
                      settings.streamingBuffer === level
                        ? 'bg-red-600 hover:bg-red-700 text-white shadow-lg'
                        : 'bg-white/5 text-gray-300 hover:bg-white/10'
                    }`}
                  >
                    <div className="text-center">
                      <div className="text-lg font-bold mb-1">
                        {level === 'low' ? 'Baixo' : level === 'medium' ? 'Médio' : 'Alto'}
                      </div>
                      <div className="text-sm opacity-80">
                        {level === 'low' ? '1s' : level === 'medium' ? '3s' : '5s'}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        );

      case 'audio':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Card Volume */}
            <div className="lg:col-span-2 group bg-gradient-to-br from-purple-900/20 via-pink-900/20 to-red-900/20 backdrop-blur-sm rounded-2xl p-8 border border-white/10 hover:border-purple-400/30 transition-all duration-500 hover:shadow-2xl hover:shadow-purple-500/10 transform hover:scale-[1.02]">
              <div className="flex items-center space-x-4 mb-8">
                <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-3 rounded-xl group-hover:scale-110 transition-transform duration-300">
                  <i className="ri-volume-up-line text-white text-2xl"></i>
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xl font-bold text-white">Volume Padrão</h3>
                    <span className="text-2xl font-bold text-purple-400">{settings.volume}%</span>
                  </div>
                  <p className="text-gray-400">Ajuste o volume inicial dos vídeos</p>
                </div>
              </div>
              <div className="relative">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={settings.volume}
                  onChange={(e) => handleSettingChange('volume', parseInt(e.target.value, 10))}
                  className="w-full h-3 bg-gray-700 rounded-full appearance-none cursor-pointer slider"
                />
                <div className="flex justify-between text-xs text-gray-400 mt-2">
                  <span>0%</span>
                  <span>25%</span>
                  <span>50%</span>
                  <span>75%</span>
                  <span>100%</span>
                </div>
              </div>
            </div>

            {/* Card Legendas */}
            <div className="group bg-gradient-to-br from-blue-900/20 via-indigo-900/20 to-purple-900/20 backdrop-blur-sm rounded-2xl p-8 border border-white/10 hover:border-blue-400/30 transition-all duration-500 hover:shadow-2xl hover:shadow-blue-500/10 transform hover:scale-105">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-3 rounded-xl group-hover:scale-110 transition-transform duration-300">
                    <i className="ri-closed-captioning-line text-white text-2xl"></i>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">Legendas Automáticas</h3>
                    <p className="text-gray-400">Ativar legendas quando disponíveis</p>
                  </div>
                </div>
                <button
                  onClick={() => handleSettingChange('subtitles', !settings.subtitles)}
                  className={`relative inline-flex h-8 w-16 items-center rounded-full transition-all duration-300 transform hover:scale-110 ${
                    settings.subtitles ? 'bg-red-600 hover:bg-red-700 shadow-lg' : 'bg-gray-600'
                  }`}
                >
                  <span
                    className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform duration-300 shadow-lg ${
                      settings.subtitles ? 'translate-x-9' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        );

      case 'account':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Card Perfil */}
            <div className="lg:col-span-2 group bg-gradient-to-br from-blue-900/20 via-purple-900/20 to-indigo-900/20 backdrop-blur-sm rounded-2xl p-8 border border-white/10 hover:border-blue-400/30 transition-all duration-500 hover:shadow-2xl hover:shadow-blue-500/10 transform hover:scale-[1.02]">
              <div className="flex items-center space-x-6 mb-8">
                <div className="relative">
                  <div className="w-20 h-20 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <i className="ri-user-line text-white text-3xl"></i>
                  </div>
                  <div className="absolute -top-2 -right-2 bg-green-500 w-6 h-6 rounded-full border-2 border-white flex items-center justify-center">
                    <i className="ri-vip-crown-fill text-white text-xs"></i>
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-white mb-2">Usuário IPTV Premium</h3>
                  <p className="text-gray-400 mb-1">usuario@exemplo.com</p>
                  <div className="flex items-center space-x-2">
                    <span className="bg-gradient-to-r from-green-500 to-emerald-500 text-white text-sm px-3 py-1 rounded-full font-bold">
                      Plano Premium Ativo
                    </span>
                    <span className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white text-sm px-3 py-1 rounded-full font-bold">
                      Válido até 2025
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-white/5 rounded-xl p-4 text-center group-hover:bg-white/10 transition-colors duration-300">
                  <i className="ri-heart-fill text-red-400 text-2xl mb-2"></i>
                  <p className="text-xl font-bold text-white">{favorites.length}</p>
                  <p className="text-gray-400 text-sm">Favoritos</p>
                </div>
                <div className="bg-white/5 rounded-xl p-4 text-center group-hover:bg-white/10 transition-colors duration-300">
                  <i className="ri-time-line text-red-400 text-2xl mb-2"></i>
                  <p className="text-xl font-bold text-white">127h</p>
                  <p className="text-gray-400 text-sm">Assistidas</p>
                </div>
                <div className="bg-white/5 rounded-xl p-4 text-center group-hover:bg-white/10 transition-colors duration-300">
                  <i className="ri-download-line text-red-400 text-2xl mb-2"></i>
                  <p className="text-xl font-bold text-white">45</p>
                  <p className="text-gray-400 text-sm">Downloads</p>
                </div>
                <div className="bg-white/5 rounded-xl p-4 text-center group-hover:bg-white/10 transition-colors duration-300">
                  <i className="ri-star-fill text-red-400 text-2xl mb-2"></i>
                  <p className="text-xl font-bold text-white">4.9</p>
                  <p className="text-gray-400 text-sm">Avaliação</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button className="bg-red-600 hover:bg-red-700 text-white py-4 px-6 rounded-xl transition-all duration-300 transform hover:scale-105 font-semibold">
                  <i className="ri-lock-password-line mr-2"></i>
                  Alterar Senha
                </button>
                <button className="bg-white/10 hover:bg-white/20 text-white py-4 px-6 rounded-xl transition-all duration-300 border border-white/20 hover:border-white/40 transform hover:scale-105 font-semibold">
                  <i className="ri-settings-line mr-2"></i>
                  Gerenciar Assinatura
                </button>
              </div>
            </div>
          </div>
        );

      case 'privacy':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Card Controle Parental */}
            <div className="group bg-gradient-to-br from-red-900/20 via-orange-900/20 to-yellow-900/20 backdrop-blur-sm rounded-2xl p-8 border border-white/10 hover:border-red-400/30 transition-all duration-500 hover:shadow-2xl hover:shadow-red-500/10 transform hover:scale-105">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="bg-gradient-to-r from-red-600 to-orange-600 p-3 rounded-xl group-hover:scale-110 transition-transform duration-300">
                    <i className="ri-parent-line text-white text-2xl"></i>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">Controle Parental</h3>
                    <p className="text-gray-400">Restringir conteúdo para menores</p>
                  </div>
                </div>
                <button
                  onClick={() => handleSettingChange('parentalControl', !settings.parentalControl)}
                  className={`relative inline-flex h-8 w-16 items-center rounded-full transition-all duration-300 transform hover:scale-110 ${
                    settings.parentalControl ? 'bg-red-600 hover:bg-red-700 shadow-lg' : 'bg-gray-600'
                  }`}
                >
                  <span
                    className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform duration-300 shadow-lg ${
                      settings.parentalControl ? 'translate-x-9' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Card Política de Privacidade */}
            <div className="group bg-gradient-to-br from-yellow-900/20 via-green-900/20 to-teal-900/20 backdrop-blur-sm rounded-2xl p-8 border border-white/10 hover:border-yellow-400/30 transition-all duration-500 hover:shadow-2xl hover:shadow-yellow-500/10 transform hover:scale-105">
              <div className="flex items-center space-x-4 mb-6">
                <div className="bg-gradient-to-r from-yellow-600 to-green-600 p-3 rounded-xl group-hover:scale-110 transition-transform duration-300">
                  <i className="ri-shield-check-line text-white text-2xl"></i>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Privacidade Protegida</h3>
                  <p className="text-gray-400">Seus dados estão seguros</p>
                </div>
              </div>
              <p className="text-yellow-200 text-sm leading-relaxed">
                Seus dados são criptografados e nunca compartilhados com terceiros. Respeitamos sua privacidade e
                seguimos as melhores práticas de segurança.
              </p>
            </div>

            {/* Card Ações de Privacidade */}
            <div className="lg:col-span-2 group bg-gradient-to-br from-indigo-900/20 via-purple-900/20 to-pink-900/20 backdrop-blur-sm rounded-2xl p-8 border border-white/10 hover:border-indigo-400/30 transition-all duration-500 hover:shadow-2xl hover:shadow-indigo-500/10 transform hover:scale-[1.02]">
              <div className="flex items-center space-x-4 mb-8">
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-3 rounded-xl group-hover:scale-110 transition-transform duration-300">
                  <i className="ri-database-2-line text-white text-2xl"></i>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Gerenciar Dados</h3>
                  <p className="text-gray-400">Controle total sobre suas informações</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button className="bg-white/10 hover:bg-white/20 text-white py-4 px-6 rounded-xl transition-all duration-300 border border-white/20 hover:border-white/40 transform hover:scale-105 text-left">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold mb-1">Limpar Histórico</div>
                      <div className="text-xs text-gray-400">Remover dados de visualização</div>
                    </div>
                    <i className="ri-delete-bin-line text-red-400"></i>
                  </div>
                </button>
                <button className="bg-white/10 hover:bg-white/20 text-white py-4 px-6 rounded-xl transition-all duration-300 border border-white/20 hover:border-white/40 transform hover:scale-105 text-left">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold mb-1">Exportar Dados</div>
                      <div className="text-xs text-gray-400">Download das informações</div>
                    </div>
                    <i className="ri-download-line text-red-400"></i>
                  </div>
                </button>
                <button className="bg-white/10 hover:bg-white/20 text-white py-4 px-6 rounded-xl transition-all duration-300 border border-white/20 hover:border-white/40 transform hover:scale-105 text-left">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold mb-1">Política</div>
                      <div className="text-xs text-gray-400">Termos e condições</div>
                    </div>
                    <i className="ri-file-text-line text-red-400"></i>
                  </div>
                </button>
              </div>
            </div>
          </div>
        );

      case 'about':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Card Aplicativo */}
            <div className="lg:col-span-2 group bg-gradient-to-br from-blue-900/20 via-purple-900/20 to-indigo-900/20 backdrop-blur-sm rounded-2xl p-8 border border-white/10 hover:border-blue-400/30 transition-all duration-500 hover:shadow-2xl hover:shadow-blue-500/10 transform hover:scale-[1.02]">
              <div className="text-center mb-8">
                <div className="relative mx-auto mb-6">
                  <div className="w-24 h-24 mx-auto bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-2xl">
                    <img
                      src="https://rmjconcept.com/logotipo.png"
                      alt="RMJ Concept"
                      className="w-full h-full object-contain rounded-2xl"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                        const fallback = target.nextElementSibling as HTMLElement;
                        if (fallback) fallback.style.display = 'flex';
                      }}
                    />
                    <i className="ri-tv-line text-blue-400 text-3xl hidden"></i>
                  </div>
                  <div className="absolute -top-2 -right-2 bg-gradient-to-r from-red-500 to-red-500 text-white text-xs px-2 py-1 rounded-full font-bold animate-pulse">
                    v2.1.0
                  </div>
                </div>
                <h3 className="text-3xl font-bold bg-gradient-to-r from-red-400 to-red-400 bg-clip-text text-transparent mb-4">
                  IPTV Premium
                </h3>
                <p className="text-gray-400 text-lg">A melhor plataforma de streaming do Brasil</p>
              </div>
            </div>

            {/* Card Desenvolvedor */}
            <div className="group bg-gradient-to-br from-purple-900/20 via-pink-900/20 to-red-900/20 backdrop-blur-sm rounded-2xl p-8 border border-white/10 hover:border-purple-400/30 transition-all duration-500 hover:shadow-2xl hover:shadow-purple-500/10 transform hover:scale-105">
              <div className="flex items-center space-x-4 mb-6">
                <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-3 rounded-xl group-hover:scale-110 transition-transform duration-300">
                  <i className="ri-code-line text-white text-2xl"></i>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Desenvolvido por</h3>
                  <p className="text-gray-400">Equipe especializada</p>
                </div>
              </div>
              <div className="space-y-3">
                <p className="text-purple-200 font-semibold">RMJ Concept</p>
                <p className="text-pink-200 font-semibold">Cypreste Designer</p>
              </div>
            </div>

            {/* Card Tecnologias */}
            <div className="group bg-gradient-to-br from-green-900/20 via-teal-900/20 to-blue-900/20 backdrop-blur-sm rounded-2xl p-8 border border-white/10 hover:border-green-400/30 transition-all duration-500 hover:shadow-2xl hover:shadow-green-500/10 transform hover:scale-105">
              <div className="flex items-center space-x-4 mb-6">
                <div className="bg-gradient-to-r from-green-600 to-teal-600 p-3 rounded-xl group-hover:scale-110 transition-transform duration-300">
                  <i className="ri-stack-line text-white text-2xl"></i>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Tecnologias</h3>
                  <p className="text-gray-400">Stack moderno e confiável</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="bg-red-600/20 text-red-300 px-3 py-2 rounded-lg text-sm font-semibold border border-red-400/30">
                  React
                </span>
                <span className="bg-red-600/20 text-red-300 px-3 py-2 rounded-lg text-sm font-semibold border border-red-400/30">
                  TypeScript
                </span>
                <span className="bg-red-600/20 text-red-300 px-3 py-2 rounded-lg text-sm font-semibold border border-red-400/30">
                  Tailwind
                </span>
                <span className="bg-red-600/20 text-red-300 px-3 py-2 rounded-lg text-sm font-semibold border border-red-400/30">
                  Supabase
                </span>
              </div>
            </div>

            {/* Card Links */}
            <div className="lg:col-span-2 group bg-gradient-to-br from-orange-900/20 via-red-900/20 to-pink-900/20 backdrop-blur-sm rounded-2xl p-8 border border-white/10 hover:border-orange-400/30 transition-all duration-500 hover:shadow-2xl hover:shadow-orange-500/10 transform hover:scale-[1.02]">
              <div className="flex items-center space-x-4 mb-8">
                <div className="bg-gradient-to-r from-orange-600 to-red-600 p-3 rounded-xl group-hover:scale-110 transition-transform duration-300">
                  <i className="ri-links-line text-white text-2xl"></i>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Links Importantes</h3>
                  <p className="text-gray-400">Documentação e suporte</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button className="bg-white/10 hover:bg-white/20 text-white py-4 px-6 rounded-xl transition-all duration-300 border border-white/20 hover:border-white/40 transform hover:scale-105 text-left">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold mb-1">Termos de Uso</div>
                      <div className="text-xs text-gray-400">Condições do serviço</div>
                    </div>
                    <i className="ri-file-text-line text-orange-400"></i>
                  </div>
                </button>
                <button className="bg-white/10 hover:bg-white/20 text-white py-4 px-6 rounded-xl transition-all duration-300 border border-white/20 hover:border-white/40 transform hover:scale-105 text-left">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold mb-1">Política de Privacidade</div>
                      <div className="text-xs text-gray-400">Como protegemos seus dados</div>
                    </div>
                    <i className="ri-shield-check-line text-red-400"></i>
                  </div>
                </button>
                <button className="bg-white/10 hover:bg-white/20 text-white py-4 px-6 rounded-xl transition-all duration-300 border border-white/20 hover:border-white/40 transform hover:scale-105 text-left">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold mb-1">Reportar Problema</div>
                      <div className="text-xs text-gray-400">Fale com o suporte</div>
                    </div>
                    <i className="ri-customer-service-line text-red-400"></i>
                  </div>
                </button>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  // Mobile view rendering
  if (isMobile) {
    return (
      <div className="min-h-screen bg-black text-white">
        <div className="mobile-content pb-20">
          <div className="p-4 space-y-6">
            {tabs.map((tab) => (
              <div
                key={tab.id}
                className="bg-gradient-to-br from-black/80 to-red-900/20 backdrop-blur-sm rounded-2xl p-6 border border-red-600/30"
              >
                <div className="flex items-center space-x-4 mb-4">
                  <div className={`bg-gradient-to-r ${tab.color} p-3 rounded-xl`}>
                    <i className={`${tab.icon} text-white text-xl`}></i>
                  </div>
                  <h3 className="text-lg font-bold text-white">{tab.label}</h3>
                </div>

                {tab.id === 'general' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-300">Tema Escuro</span>
                      <button
                        onClick={() => handleSettingChange('darkMode', !settings.darkMode)}
                        className={`relative inline-flex h-6 w-12 items-center rounded-full transition-colors ${
                          settings.darkMode ? 'bg-red-600' : 'bg-gray-600'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            settings.darkMode ? 'translate-x-7' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-gray-300">Notificações</span>
                      <button
                        onClick={() => handleSettingChange('notifications', !settings.notifications)}
                        className={`relative inline-flex h-6 w-12 items-center rounded-full transition-colors ${
                          settings.notifications ? 'bg-red-600' : 'bg-gray-600'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            settings.notifications ? 'translate-x-7' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                )}

                {/* Placeholder for other tabs – can be expanded as needed */}
                {tab.id !== 'general' && (
                  <div className="text-gray-400 text-sm">
                    Conteúdo da aba {tab.label} (a ser implementado).
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <Footer />
        <MobileNavigation />
      </div>
    );
  }

  // Desktop view (original layout)
  return (
    <div className="min-h-screen bg-black text-white">
      <Header />
      <div className="flex">
        {/* Sidebar de Navegação de Tabs */}
        <nav className="w-64 bg-gray-900 p-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center w-full mb-4 p-2 rounded-xl transition-colors ${
                activeTab === tab.id ? 'bg-gray-700' : 'hover:bg-gray-800'
              }`}
            >
              <div className={`bg-gradient-to-r ${tab.color} p-2 rounded-lg mr-3`}>
                <i className={`${tab.icon} text-white`}></i>
              </div>
              <span className="text-white">{tab.label}</span>
            </button>
          ))}
        </nav>

        {/* Conteúdo da Tab Ativa */}
        <main className="flex-1 p-8">{renderTabContent()}</main>
      </div>
      <Footer />
    </div>
  );
}
