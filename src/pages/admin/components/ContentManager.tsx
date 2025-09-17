
import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';

interface CMSContent {
  id: number;
  content_type: string;
  title: string;
  subtitle?: string;
  description: string;
  image_url: string;
  logo_url?: string;
  category: string;
  button_text?: string;
  button_link?: string;
  position?: string;
  order: number;
  is_active: boolean;
  metadata: any;
  created_at: string;
  updated_at: string;
}

export default function ContentManager() {
  const [contents, setContents] = useState<CMSContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingContent, setEditingContent] = useState<CMSContent | null>(null);
  const [selectedType, setSelectedType] = useState('all');
  const [newContent, setNewContent] = useState({
    content_type: 'movie',
    title: '',
    subtitle: '',
    description: '',
    image_url: '',
    logo_url: '',
    category: '',
    button_text: '',
    button_link: '',
    position: '',
    order: 1,
    metadata: {}
  });

  useEffect(() => {
    fetchContents();
  }, []);

  const fetchContents = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('cms_content')
        .select('*')
        .order('content_type', { ascending: true })
        .order('order', { ascending: true });

      if (error) throw error;
      setContents(data || []);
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
          is_active: true,
          updated_at: new Date().toISOString()
        }]);

      if (error) throw error;

      setNewContent({
        content_type: 'movie',
        title: '',
        subtitle: '',
        description: '',
        image_url: '',
        logo_url: '',
        category: '',
        button_text: '',
        button_link: '',
        position: '',
        order: 1,
        metadata: {}
      });
      setShowAddModal(false);
      fetchContents();
    } catch (error) {
      console.error('Erro ao adicionar conteúdo:', error);
      alert('Erro ao adicionar conteúdo');
    }
  };

  const handleEditContent = async () => {
    if (!editingContent) return;

    try {
      const { error } = await supabase
        .from('cms_content')
        .update({
          ...editingContent,
          updated_at: new Date().toISOString()
        })
        .eq('id', editingContent.id);

      if (error) throw error;

      setEditingContent(null);
      fetchContents();
    } catch (error) {
      console.error('Erro ao editar conteúdo:', error);
      alert('Erro ao editar conteúdo');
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
      fetchContents();
    } catch (error) {
      console.error('Erro ao deletar conteúdo:', error);
      alert('Erro ao deletar conteúdo');
    }
  };

  const toggleContentStatus = async (id: number, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('cms_content')
        .update({ 
          is_active: !currentStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', id);

      if (error) throw error;
      fetchContents();
    } catch (error) {
      console.error('Erro ao alterar status:', error);
    }
  };

  const filteredContents = selectedType === 'all' 
    ? contents 
    : contents.filter(content => content.content_type === selectedType);

  const contentTypes = [
    { value: 'all', label: 'Todos', icon: 'ri-apps-line' },
    { value: 'banner', label: 'Banners', icon: 'ri-image-line' },
    { value: 'platform', label: 'Plataformas', icon: 'ri-tv-line' },
    { value: 'movie', label: 'Filmes', icon: 'ri-movie-line' },
    { value: 'series', label: 'Séries', icon: 'ri-film-line' },
    { value: 'channel', label: 'Canais', icon: 'ri-broadcast-line' },
    { value: 'logo', label: 'Logos', icon: 'ri-palette-line' }
  ];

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
          <h2 className="text-2xl font-bold text-white">Gerenciar Conteúdo</h2>
          <p className="text-gray-300 mt-1">Controle total sobre filmes, séries, banners e logos</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-3 rounded-lg font-medium hover:from-green-700 hover:to-emerald-700 transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center"
        >
          <i className="ri-add-line mr-2"></i>
          Adicionar Conteúdo
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6">
        <div className="flex flex-wrap gap-3">
          {contentTypes.map((type) => (
            <button
              key={type.value}
              onClick={() => setSelectedType(type.value)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                selectedType === type.value
                  ? 'bg-purple-600 text-white'
                  : 'bg-white/10 text-gray-300 hover:bg-white/20'
              }`}
            >
              <i className={type.icon}></i>
              <span>{type.label}</span>
              <span className="bg-white/20 px-2 py-1 rounded-full text-xs">
                {type.value === 'all' 
                  ? contents.length 
                  : contents.filter(c => c.content_type === type.value).length
                }
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredContents.map((content) => (
          <div
            key={content.id}
            className="bg-white/10 backdrop-blur-xl rounded-2xl overflow-hidden border border-white/20 hover:border-purple-500/50 transition-all duration-300"
          >
            <div className="aspect-[16/10] relative">
              <img
                src={content.image_url}
                alt={content.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = `https://readdy.ai/api/search-image?query=$%7Bcontent.title%7D%20$%7Bcontent.content_type%7D%20poster%20professional%20design&width=400&height=300&seq=${content.id}&orientation=landscape`;
                }}
              />
              <div className="absolute top-2 left-2 flex flex-wrap gap-2">
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  content.content_type === 'movie' ? 'bg-red-500/80 text-white' :
                  content.content_type === 'series' ? 'bg-blue-500/80 text-white' :
                  content.content_type === 'banner' ? 'bg-purple-500/80 text-white' :
                  content.content_type === 'platform' ? 'bg-green-500/80 text-white' :
                  'bg-gray-500/80 text-white'
                }`}>
                  {content.content_type}
                </span>
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  content.is_active ? 'bg-green-500/80 text-white' : 'bg-red-500/80 text-white'
                }`}>
                  {content.is_active ? 'ATIVO' : 'INATIVO'}
                </span>
              </div>
            </div>

            <div className="p-4">
              <h3 className="text-white font-semibold mb-2 truncate">{content.title}</h3>
              {content.subtitle && (
                <p className="text-purple-300 text-sm mb-2 truncate">{content.subtitle}</p>
              )}
              <p className="text-gray-400 text-sm mb-4 line-clamp-2">{content.description}</p>
              
              <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                <span>Categoria: {content.category}</span>
                <span>Ordem: {content.order}</span>
              </div>

              <div className="flex space-x-2">
                <button
                  onClick={() => setEditingContent(content)}
                  className="flex-1 bg-blue-500/20 text-blue-400 py-2 px-3 rounded-lg hover:bg-blue-500/30 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <i className="ri-edit-line mr-1"></i>
                  Editar
                </button>
                
                <button
                  onClick={() => toggleContentStatus(content.id, content.is_active)}
                  className={`flex-1 py-2 px-3 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    content.is_active 
                      ? 'bg-orange-500/20 text-orange-400 hover:bg-orange-500/30' 
                      : 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                  }`}
                >
                  <i className={content.is_active ? 'ri-pause-line mr-1' : 'ri-play-line mr-1'}></i>
                  {content.is_active ? 'Pausar' : 'Ativar'}
                </button>
                
                <button
                  onClick={() => handleDeleteContent(content.id)}
                  className="bg-red-500/20 text-red-400 py-2 px-3 rounded-lg hover:bg-red-500/30 transition-colors cursor-pointer"
                >
                  <i className="ri-delete-bin-line"></i>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredContents.length === 0 && (
        <div className="text-center py-12">
          <i className="ri-inbox-line text-4xl text-gray-400 mb-4"></i>
          <h3 className="text-xl font-semibold text-gray-300 mb-2">Nenhum conteúdo encontrado</h3>
          <p className="text-gray-400 mb-6">
            {selectedType === 'all' 
              ? 'Adicione seu primeiro conteúdo' 
              : `Não há conteúdos do tipo "${contentTypes.find(t => t.value === selectedType)?.label}"`
            }
          </p>
        </div>
      )}

      {/* Add Content Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 w-full max-w-2xl my-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Adicionar Novo Conteúdo</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-300 hover:text-white cursor-pointer"
              >
                <i className="ri-close-line text-2xl"></i>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Tipo de Conteúdo</label>
                <select
                  value={newContent.content_type}
                  onChange={(e) => setNewContent({...newContent, content_type: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white pr-8 backdrop-blur-sm"
                >
                  <option value="movie">Filme</option>
                  <option value="series">Série</option>
                  <option value="banner">Banner</option>
                  <option value="platform">Plataforma</option>
                  <option value="channel">Canal</option>
                  <option value="logo">Logo</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Título</label>
                <input
                  type="text"
                  value={newContent.title}
                  onChange={(e) => setNewContent({...newContent, title: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  placeholder="Nome do conteúdo"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Subtítulo</label>
                <input
                  type="text"
                  value={newContent.subtitle}
                  onChange={(e) => setNewContent({...newContent, subtitle: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  placeholder="Subtítulo (opcional)"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Categoria</label>
                <input
                  type="text"
                  value={newContent.category}
                  onChange={(e) => setNewContent({...newContent, category: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  placeholder="Ex: Filmes, Séries, etc."
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">Descrição</label>
                <textarea
                  value={newContent.description}
                  onChange={(e) => setNewContent({...newContent, description: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  rows={3}
                  placeholder="Descrição do conteúdo"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">URL da Imagem</label>
                <input
                  type="url"
                  value={newContent.image_url}
                  onChange={(e) => setNewContent({...newContent, image_url: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  placeholder="https://exemplo.com/imagem.jpg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Texto do Botão</label>
                <input
                  type="text"
                  value={newContent.button_text}
                  onChange={(e) => setNewContent({...newContent, button_text: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  placeholder="Ex: Assistir, Saiba Mais"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Link do Botão</label>
                <input
                  type="text"
                  value={newContent.button_link}
                  onChange={(e) => setNewContent({...newContent, button_link: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  placeholder="/movies, #, etc."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Ordem</label>
                <input
                  type="number"
                  value={newContent.order}
                  onChange={(e) => setNewContent({...newContent, order: parseInt(e.target.value)})}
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
                onClick={handleAddContent}
                className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 text-white py-2 rounded-lg hover:from-green-700 hover:to-emerald-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                Adicionar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Content Modal */}
      {editingContent && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 w-full max-w-2xl my-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Editar Conteúdo</h3>
              <button
                onClick={() => setEditingContent(null)}
                className="text-gray-300 hover:text-white cursor-pointer"
              >
                <i className="ri-close-line text-2xl"></i>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Tipo de Conteúdo</label>
                <select
                  value={editingContent.content_type}
                  onChange={(e) => setEditingContent({...editingContent, content_type: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white pr-8 backdrop-blur-sm"
                >
                  <option value="movie">Filme</option>
                  <option value="series">Série</option>
                  <option value="banner">Banner</option>
                  <option value="platform">Plataforma</option>
                  <option value="channel">Canal</option>
                  <option value="logo">Logo</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Título</label>
                <input
                  type="text"
                  value={editingContent.title}
                  onChange={(e) => setEditingContent({...editingContent, title: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Subtítulo</label>
                <input
                  type="text"
                  value={editingContent.subtitle || ''}
                  onChange={(e) => setEditingContent({...editingContent, subtitle: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Categoria</label>
                <input
                  type="text"
                  value={editingContent.category}
                  onChange={(e) => setEditingContent({...editingContent, category: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">Descrição</label>
                <textarea
                  value={editingContent.description}
                  onChange={(e) => setEditingContent({...editingContent, description: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  rows={3}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">URL da Imagem</label>
                <input
                  type="url"
                  value={editingContent.image_url}
                  onChange={(e) => setEditingContent({...editingContent, image_url: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Ordem</label>
                <input
                  type="number"
                  value={editingContent.order}
                  onChange={(e) => setEditingContent({...editingContent, order: parseInt(e.target.value)})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  min="1"
                />
              </div>
            </div>

            <div className="flex space-x-3 pt-6">
              <button
                onClick={() => setEditingContent(null)}
                className="flex-1 bg-white/10 text-white py-2 rounded-lg hover:bg-white/20 transition-colors cursor-pointer whitespace-nowrap backdrop-blur-sm"
              >
                Cancelar
              </button>
              <button
                onClick={handleEditContent}
                className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 text-white py-2 rounded-lg hover:from-green-700 hover:to-emerald-700 transition-colors cursor-pointer whitespace-nowrap"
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
