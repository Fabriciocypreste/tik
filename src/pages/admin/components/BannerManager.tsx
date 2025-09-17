import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';

interface Banner {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  buttonText: string;
  buttonLink: string;
  position: 'hero' | 'middle' | 'footer';
  active: boolean;
  order: number;
  created_at: string;
}

export default function BannerManager() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [newBanner, setNewBanner] = useState({
    title: '',
    subtitle: '',
    description: '',
    image: '',
    buttonText: 'Saiba Mais',
    buttonLink: '#',
    position: 'hero' as 'hero' | 'middle' | 'footer',
    active: true,
    order: 1
  });

  useEffect(() => {
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    try {
      // Mock data para demonstração com imagens responsivas
      const mockBanners: Banner[] = [
        {
          id: '1',
          title: 'RMJ IPTV Premium',
          subtitle: 'Streaming de Alta Qualidade',
          description: 'Acesse milhares de canais e conteúdos em Full HD com nossa plataforma premium',
          image: 'https://readdy.ai/api/search-image?query=streaming%20platform%20banner%20modern%20design%20dark%20theme%20television%20entertainment%20premium%20quality%20professional%20cinema%20experience&width=1920&height=600&seq=hero-banner&orientation=landscape',
          buttonText: 'Assine Agora',
          buttonLink: '/auth/register',
          position: 'hero',
          active: true,
          order: 1,
          created_at: new Date().toISOString()
        },
        {
          id: '2',
          title: 'Filmes e Séries',
          subtitle: 'Catálogo Exclusivo',
          description: 'Desfrute dos melhores filmes e séries do momento em nossa plataforma',
          image: 'https://readdy.ai/api/search-image?query=movie%20theater%20cinema%20popcorn%20entertainment%20streaming%20platform%20banner%20modern%20design%20professional%20movie%20collection&width=1920&height=400&seq=movies-banner&orientation=landscape',
          buttonText: 'Ver Catálogo',
          buttonLink: '/movies',
          position: 'middle',
          active: true,
          order: 2,
          created_at: new Date().toISOString()
        },
        {
          id: '3',
          title: 'Esportes ao Vivo',
          subtitle: '24 Horas de Transmissão',
          description: 'Acompanhe todos os jogos e eventos esportivos ao vivo',
          image: 'https://readdy.ai/api/search-image?query=sports%20stadium%20live%20broadcast%20football%20soccer%20streaming%20platform%20banner%20modern%20design%20professional%20sports%20entertainment&width=1920&height=400&seq=sports-banner&orientation=landscape',
          buttonText: 'Ver Esportes',
          buttonLink: '/sports',
          position: 'middle',
          active: true,
          order: 3,
          created_at: new Date().toISOString()
        }
      ];

      setBanners(mockBanners);
    } catch (error) {
      console.error('Erro ao buscar banners:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddBanner = async () => {
    try {
      const banner: Banner = {
        id: Date.now().toString(),
        ...newBanner,
        created_at: new Date().toISOString()
      };

      setBanners([...banners, banner]);
      setShowAddModal(false);
      setNewBanner({
        title: '',
        subtitle: '',
        description: '',
        image: '',
        buttonText: 'Saiba Mais',
        buttonLink: '#',
        position: 'hero',
        active: true,
        order: 1
      });
    } catch (error) {
      console.error('Erro ao adicionar banner:', error);
    }
  };

  const handleEditBanner = async () => {
    if (!editingBanner) return;

    try {
      const updatedBanners = banners.map(banner => 
        banner.id === editingBanner.id ? editingBanner : banner
      );
      setBanners(updatedBanners);
      setEditingBanner(null);
    } catch (error) {
      console.error('Erro ao editar banner:', error);
    }
  };

  const handleDeleteBanner = async (bannerId: string) => {
    if (window.confirm('Tem certeza que deseja deletar este banner?')) {
      try {
        setBanners(banners.filter(banner => banner.id !== bannerId));
      } catch (error) {
        console.error('Erro ao deletar banner:', error);
      }
    }
  };

  const toggleBannerStatus = async (bannerId: string) => {
    try {
      const updatedBanners = banners.map(banner => 
        banner.id === bannerId ? { ...banner, active: !banner.active } : banner
      );
      setBanners(updatedBanners);
    } catch (error) {
      console.error('Erro ao alterar status do banner:', error);
    }
  };

  const moveBanner = (bannerId: string, direction: 'up' | 'down') => {
    const banner = banners.find(b => b.id === bannerId);
    if (!banner) return;

    const newOrder = direction === 'up' ? banner.order - 1 : banner.order + 1;
    const updatedBanners = banners.map(b => {
      if (b.id === bannerId) return { ...b, order: newOrder };
      if (b.order === newOrder) return { ...b, order: banner.order };
      return b;
    });

    setBanners(updatedBanners);
  };

  const getPositionColor = (position: string) => {
    switch (position) {
      case 'hero': return 'bg-red-500/20 text-red-400';
      case 'middle': return 'bg-blue-500/20 text-blue-400';
      case 'footer': return 'bg-green-500/20 text-green-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const getPositionLabel = (position: string) => {
    switch (position) {
      case 'hero': return 'Hero';
      case 'middle': return 'Meio';
      case 'footer': return 'Rodapé';
      default: return position;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <i className="ri-loader-4-line animate-spin text-4xl text-white"></i>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white">Gerenciar Banners</h2>
          <p className="text-gray-300 mt-1 text-sm sm:text-base">Crie e organize banners para diferentes seções do site</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center"
        >
          <i className="ri-add-line mr-2"></i>
          Criar Banner
        </button>
      </div>

      {/* Banners List - Responsivo */}
      <div className="space-y-4">
        {banners.sort((a, b) => a.order - b.order).map((banner) => (
          <div key={banner.id} className="bg-white/10 backdrop-blur-xl rounded-2xl overflow-hidden border border-white/20">
            <div className="flex flex-col lg:flex-row">
              <div className="w-full lg:w-80 h-48 lg:h-48 relative">
                <img
                  src={banner.image}
                  alt={banner.title}
                  className="w-full h-full object-cover object-center"
                  loading="lazy"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://readdy.ai/api/search-image?query=streaming%20platform%20banner%20professional%20design&width=640&height=400&seq=fallback-banner&orientation=landscape';
                  }}
                />
                <div className="absolute top-2 left-2 flex flex-wrap gap-2">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getPositionColor(banner.position)}`}>
                    {getPositionLabel(banner.position)}
                  </span>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    banner.active ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                  }`}>
                    {banner.active ? 'ATIVO' : 'INATIVO'}
                  </span>
                </div>
              </div>

              <div className="flex-1 p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row justify-between items-start mb-4 gap-4">
                  <div className="flex-1">
                    <h3 className="text-lg sm:text-xl font-bold text-white mb-1">{banner.title}</h3>
                    <p className="text-blue-300 font-medium mb-2 text-sm sm:text-base">{banner.subtitle}</p>
                    <p className="text-gray-300 text-xs sm:text-sm leading-relaxed">{banner.description}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => moveBanner(banner.id, 'up')}
                      className="bg-gray-500/20 text-gray-400 p-2 rounded-lg hover:bg-gray-500/30 transition-colors cursor-pointer"
                    >
                      <i className="ri-arrow-up-line"></i>
                    </button>
                    <button
                      onClick={() => moveBanner(banner.id, 'down')}
                      className="bg-gray-500/20 text-gray-400 p-2 rounded-lg hover:bg-gray-500/30 transition-colors cursor-pointer"
                    >
                      <i className="ri-arrow-down-line"></i>
                    </button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-4">
                    <span className="text-xs sm:text-sm text-gray-400">Botão: "{banner.buttonText}"</span>
                    <span className="text-xs sm:text-sm text-gray-400">Link: {banner.buttonLink}</span>
                    <span className="text-xs sm:text-sm text-gray-400">Ordem: {banner.order}</span>
                  </div>

                  <div className="flex space-x-2">
                    <button
                      onClick={() => setEditingBanner(banner)}
                      className="bg-blue-500/20 text-blue-400 p-2 rounded-lg hover:bg-blue-500/30 transition-colors cursor-pointer"
                    >
                      <i className="ri-edit-line"></i>
                    </button>
                    <button
                      onClick={() => toggleBannerStatus(banner.id)}
                      className={`p-2 rounded-lg transition-colors cursor-pointer ${
                        banner.active 
                          ? 'bg-orange-500/20 text-orange-400 hover:bg-orange-500/30' 
                          : 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                      }`}
                    >
                      <i className={banner.active ? 'ri-pause-line' : 'ri-play-line'}></i>
                    </button>
                    <button
                      onClick={() => handleDeleteBanner(banner.id)}
                      className="bg-red-500/20 text-red-400 p-2 rounded-lg hover:bg-red-500/30 transition-colors cursor-pointer"
                    >
                      <i className="ri-delete-bin-line"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Banner Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 w-full max-w-2xl my-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Criar Banner</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-300 hover:text-white cursor-pointer"
              >
                <i className="ri-close-line text-2xl"></i>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Título</label>
                <input
                  type="text"
                  value={newBanner.title}
                  onChange={(e) => setNewBanner({...newBanner, title: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  placeholder="Ex: RMJ IPTV Premium"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Subtítulo</label>
                <input
                  type="text"
                  value={newBanner.subtitle}
                  onChange={(e) => setNewBanner({...newBanner, subtitle: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  placeholder="Ex: Streaming de Alta Qualidade"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">Descrição</label>
                <textarea
                  value={newBanner.description}
                  onChange={(e) => setNewBanner({...newBanner, description: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  rows={3}
                  placeholder="Descrição do banner..."
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">Imagem (URL)</label>
                <input
                  type="url"
                  value={newBanner.image}
                  onChange={(e) => setNewBanner({...newBanner, image: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  placeholder="https://example.com/banner.jpg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Texto do Botão</label>
                <input
                  type="text"
                  value={newBanner.buttonText}
                  onChange={(e) => setNewBanner({...newBanner, buttonText: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  placeholder="Ex: Assine Agora"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Link do Botão</label>
                <input
                  type="text"
                  value={newBanner.buttonLink}
                  onChange={(e) => setNewBanner({...newBanner, buttonLink: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  placeholder="/auth/register"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Posição</label>
                <select
                  value={newBanner.position}
                  onChange={(e) => setNewBanner({...newBanner, position: e.target.value as 'hero' | 'middle' | 'footer'})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white pr-8 backdrop-blur-sm"
                >
                  <option value="hero">Hero (Topo)</option>
                  <option value="middle">Meio da Página</option>
                  <option value="footer">Rodapé</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Ordem</label>
                <input
                  type="number"
                  value={newBanner.order}
                  onChange={(e) => setNewBanner({...newBanner, order: parseInt(e.target.value)})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  min="1"
                />
              </div>
            </div>

            <div className="flex space-x-3 pt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 bg-white/10 text-white py-2 rounded-lg hover:bg-white/20 transition-colors cursor-pointer whitespace-nowrap backdrop-blur-sm"
              >
                Cancelar
              </button>
              <button
                onClick={handleAddBanner}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-2 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                Criar Banner
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Banner Modal */}
      {editingBanner && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 w-full max-w-2xl my-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Editar Banner</h3>
              <button
                onClick={() => setEditingBanner(null)}
                className="text-gray-300 hover:text-white cursor-pointer"
              >
                <i className="ri-close-line text-2xl"></i>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Título</label>
                <input
                  type="text"
                  value={editingBanner.title}
                  onChange={(e) => setEditingBanner({...editingBanner, title: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Subtítulo</label>
                <input
                  type="text"
                  value={editingBanner.subtitle}
                  onChange={(e) => setEditingBanner({...editingBanner, subtitle: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">Descrição</label>
                <textarea
                  value={editingBanner.description}
                  onChange={(e) => setEditingBanner({...editingBanner, description: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  rows={3}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">Imagem (URL)</label>
                <input
                  type="url"
                  value={editingBanner.image}
                  onChange={(e) => setEditingBanner({...editingBanner, image: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Texto do Botão</label>
                <input
                  type="text"
                  value={editingBanner.buttonText}
                  onChange={(e) => setEditingBanner({...editingBanner, buttonText: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Link do Botão</label>
                <input
                  type="text"
                  value={editingBanner.buttonLink}
                  onChange={(e) => setEditingBanner({...editingBanner, buttonLink: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Posição</label>
                <select
                  value={editingBanner.position}
                  onChange={(e) => setEditingBanner({...editingBanner, position: e.target.value as 'hero' | 'middle' | 'footer'})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white pr-8 backdrop-blur-sm"
                >
                  <option value="hero">Hero (Topo)</option>
                  <option value="middle">Meio da Página</option>
                  <option value="footer">Rodapé</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Ordem</label>
                <input
                  type="number"
                  value={editingBanner.order}
                  onChange={(e) => setEditingBanner({...editingBanner, order: parseInt(e.target.value)})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  min="1"
                />
              </div>
            </div>

            <div className="flex space-x-3 pt-6">
              <button
                onClick={() => setEditingBanner(null)}
                className="flex-1 bg-white/10 text-white py-2 rounded-lg hover:bg-white/20 transition-colors cursor-pointer whitespace-nowrap backdrop-blur-sm"
              >
                Cancelar
              </button>
              <button
                onClick={handleEditBanner}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-2 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}