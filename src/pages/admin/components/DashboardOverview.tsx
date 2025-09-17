import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';

interface DashboardOverviewProps {
  users?: any[];
  getActiveSubscriptions?: () => number;
  getTotalRevenue?: () => number;
}

interface CMSContent {
  id: number;
  content_type: string;
  title: string;
  description: string;
  image_url: string;
  is_active: boolean;
}

export default function DashboardOverview({ users = [], getActiveSubscriptions = () => 0, getTotalRevenue = () => 0 }: DashboardOverviewProps) {
  const [cmsContent, setCmsContent] = useState<CMSContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddContent, setShowAddContent] = useState(false);
  const [newContent, setNewContent] = useState({
    content_type: 'movie',
    title: '',
    description: '',
    image_url: ''
  });

  useEffect(() => {
    fetchCMSContent();
  }, []);

  const fetchCMSContent = async () => {
    try {
      const { data, error } = await supabase
        .from('cms_content')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCmsContent(data || []);
    } catch (error) {
      console.error('Erro ao buscar conteúdo:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddContent = async () => {
    try {
      const { error } = await supabase
        .from('cms_content')
        .insert([{
          ...newContent,
          metadata: {},
          is_active: true
        }]);

      if (error) throw error;

      setNewContent({
        content_type: 'movie',
        title: '',
        description: '',
        image_url: ''
      });
      setShowAddContent(false);
      fetchCMSContent();
    } catch (error) {
      console.error('Erro ao adicionar conteúdo:', error);
    }
  };

  const handleToggleActive = async (id: number, isActive: boolean) => {
    try {
      const { error } = await supabase
        .from('cms_content')
        .update({ is_active: !isActive })
        .eq('id', id);

      if (error) throw error;
      fetchCMSContent();
    } catch (error) {
      console.error('Erro ao atualizar conteúdo:', error);
    }
  };

  const handleDeleteContent = async (id: number) => {
    if (!confirm('Tem certeza que deseja deletar este conteúdo?')) return;

    try {
      const { error } = await supabase
        .from('cms_content')
        .delete()
        .eq('id', id);

      if (error) throw error;
      fetchCMSContent();
    } catch (error) {
      console.error('Erro ao deletar conteúdo:', error);
    }
  };

  return (
    <div className="space-y-8">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium">Total de Usuários</p>
              <p className="text-3xl font-bold">{users?.length || 0}</p>
            </div>
            <div className="bg-white/20 rounded-full p-3">
              <i className="ri-user-line text-2xl"></i>
            </div>
          </div>
          <div className="mt-4">
            <span className="text-green-200 text-sm">
              <i className="ri-arrow-up-line mr-1"></i>
              +12% este mês
            </span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-600 to-green-700 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-medium">Assinaturas Ativas</p>
              <p className="text-3xl font-bold">{getActiveSubscriptions?.() || 0}</p>
            </div>
            <div className="bg-white/20 rounded-full p-3">
              <i className="ri-vip-crown-line text-2xl"></i>
            </div>
          </div>
          <div className="mt-4">
            <span className="text-green-200 text-sm">
              <i className="ri-arrow-up-line mr-1"></i>
              +8% este mês
            </span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-600 to-purple-700 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm font-medium">Receita Mensal</p>
              <p className="text-3xl font-bold">R$ {(getTotalRevenue?.() || 0).toLocaleString()}</p>
            </div>
            <div className="bg-white/20 rounded-full p-3">
              <i className="ri-money-dollar-circle-line text-2xl"></i>
            </div>
          </div>
          <div className="mt-4">
            <span className="text-purple-200 text-sm">
              <i className="ri-arrow-up-line mr-1"></i>
              +15% este mês
            </span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-red-600 to-red-700 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-red-100 text-sm font-medium">Conteúdos CMS</p>
              <p className="text-3xl font-bold">{cmsContent?.length || 0}</p>
            </div>
            <div className="bg-white/20 rounded-full p-3">
              <i className="ri-movie-line text-2xl"></i>
            </div>
          </div>
          <div className="mt-4">
            <span className="text-red-200 text-sm">
              <i className="ri-arrow-up-line mr-1"></i>
              Gerenciável
            </span>
          </div>
        </div>
      </div>

      {/* CMS Content Management */}
      <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden">
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white">Gerenciamento de Conteúdo CMS</h2>
              <p className="text-gray-300 mt-1">Gerencie filmes, séries, banners e logos da plataforma</p>
            </div>
            <button
              onClick={() => setShowAddContent(true)}
              className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-4 py-2 rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              <i className="ri-add-line mr-2"></i>
              Adicionar Conteúdo
            </button>
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center">
            <i className="ri-loader-4-line animate-spin text-2xl text-gray-400 mb-4"></i>
            <p className="text-gray-300">Carregando conteúdo...</p>
          </div>
        ) : (
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {cmsContent.map((content) => (
                <div key={content.id} className="bg-black/30 rounded-xl overflow-hidden border border-white/10">
                  <div className="aspect-[16/9] relative">
                    <img
                      src={content.image_url}
                      alt={content.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = `https://readdy.ai/api/search-image?query=$%7Bcontent.title%7D%20$%7Bcontent.content_type%7D%20poster%20professional%20design&width=400&height=300&seq=${content.id}&orientation=landscape`;
                      }}
                    />
                    <div className="absolute top-2 right-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                        content.is_active 
                          ? 'bg-green-500 text-white' 
                          : 'bg-red-500 text-white'
                      }`}>
                        {content.is_active ? 'Ativo' : 'Inativo'}
                      </span>
                    </div>
                  </div>
                  
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="bg-purple-500/20 text-purple-300 px-2 py-1 rounded text-xs font-medium">
                        {content.content_type}
                      </span>
                    </div>
                    
                    <h3 className="text-white font-semibold mb-2 truncate">{content.title}</h3>
                    <p className="text-gray-400 text-sm mb-4 line-clamp-2">{content.description}</p>
                    
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleToggleActive(content.id, content.is_active)}
                        className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          content.is_active 
                            ? 'bg-yellow-500/20 text-yellow-300 hover:bg-yellow-500/30' 
                            : 'bg-green-500/20 text-green-300 hover:bg-green-500/30'
                        }`}
                      >
                        {content.is_active ? 'Desativar' : 'Ativar'}
                      </button>
                      
                      <button
                        onClick={() => handleDeleteContent(content.id)}
                        className="bg-red-500/20 text-red-300 py-2 px-3 rounded-lg hover:bg-red-500/30 transition-colors cursor-pointer"
                      >
                        <i className="ri-delete-bin-line"></i>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {cmsContent.length === 0 && (
              <div className="text-center py-12">
                <i className="ri-movie-line text-4xl text-gray-400 mb-4"></i>
                <h3 className="text-xl font-semibold text-gray-300 mb-2">Nenhum conteúdo adicionado</h3>
                <p className="text-gray-400 mb-6">Comece adicionando filmes, séries ou banners</p>
                <button
                  onClick={() => setShowAddContent(true)}
                  className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-6 py-3 rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <i className="ri-add-line mr-2"></i>
                  Adicionar Primeiro Conteúdo
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add Content Modal */}
      {showAddContent && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Adicionar Conteúdo</h3>
              <button
                onClick={() => setShowAddContent(false)}
                className="text-gray-300 hover:text-white cursor-pointer"
              >
                <i className="ri-close-line text-2xl"></i>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Tipo de Conteúdo
                </label>
                <select
                  value={newContent.content_type}
                  onChange={(e) => setNewContent({...newContent, content_type: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white pr-8 backdrop-blur-sm"
                >
                  <option value="movie">Filme</option>
                  <option value="series">Série</option>
                  <option value="banner">Banner</option>
                  <option value="logo">Logo</option>
                  <option value="sports">Esporte</option>
                  <option value="kids">Infantil</option>
                  <option value="news">Notícias</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Título
                </label>
                <input
                  type="text"
                  value={newContent.title}
                  onChange={(e) => setNewContent({...newContent, title: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  placeholder="Nome do conteúdo"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Descrição
                </label>
                <textarea
                  value={newContent.description}
                  onChange={(e) => setNewContent({...newContent, description: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  rows={3}
                  placeholder="Descrição do conteúdo"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  URL da Imagem
                </label>
                <input
                  type="url"
                  value={newContent.image_url}
                  onChange={(e) => setNewContent({...newContent, image_url: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  placeholder="https://exemplo.com/imagem.jpg"
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => setShowAddContent(false)}
                  className="flex-1 bg-white/10 text-white py-2 rounded-lg hover:bg-white/20 transition-colors cursor-pointer whitespace-nowrap backdrop-blur-sm"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleAddContent}
                  className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 text-white py-2 rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Adicionar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden">
        <div className="p-6 border-b border-white/10">
          <h2 className="text-xl font-bold text-white">Ações Rápidas</h2>
          <p className="text-gray-300 mt-1">Gerenciamento rápido da plataforma</p>
        </div>
        
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-300 cursor-pointer group">
              <div className="flex items-center space-x-3">
                <i className="ri-settings-line text-2xl group-hover:rotate-90 transition-transform duration-300"></i>
                <div className="text-left">
                  <h3 className="font-semibold">Configurações</h3>
                  <p className="text-sm text-blue-100">Ajustar sistema</p>
                </div>
              </div>
            </button>

            <button className="bg-gradient-to-r from-green-600 to-green-700 text-white p-4 rounded-xl hover:from-green-700 hover:to-green-800 transition-all duration-300 cursor-pointer group">
              <div className="flex items-center space-x-3">
                <i className="ri-upload-line text-2xl group-hover:translate-y-1 transition-transform duration-300"></i>
                <div className="text-left">
                  <h3 className="font-semibold">Upload</h3>
                  <p className="text-sm text-green-100">Enviar conteúdo</p>
                </div>
              </div>
            </button>

            <button className="bg-gradient-to-r from-purple-600 to-purple-700 text-white p-4 rounded-xl hover:from-purple-700 hover:to-purple-800 transition-all duration-300 cursor-pointer group">
              <div className="flex items-center space-x-3">
                <i className="ri-bar-chart-line text-2xl group-hover:scale-110 transition-transform duration-300"></i>
                <div className="text-left">
                  <h3 className="font-semibold">Analytics</h3>
                  <p className="text-sm text-purple-100">Ver estatísticas</p>
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
