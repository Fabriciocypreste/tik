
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
  metadata: any;
  is_active: boolean;
  order: number;
  created_at: string;
}

export default function CMSManager() {
  const [content, setContent] = useState<CMSContent[]>([]);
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
    category: 'Filmes',
    metadata: {},
    is_active: true,
    order: 1
  });

  const contentTypes = [
    { value: 'movie', label: 'Filme', icon: 'ri-movie-line' },
    { value: 'series', label: 'Série', icon: 'ri-tv-line' },
    { value: 'channel', label: 'Canal', icon: 'ri-live-line' },
    { value: 'banner', label: 'Banner', icon: 'ri-image-line' },
    { value: 'config', label: 'Configuração', icon: 'ri-settings-line' }
  ];

  const categories = [
    'Filmes', 'Séries', 'Terror', 'Ação', 'Drama', 'Comédia', 'Ficção Científica',
    'Documentários', 'Esportes', 'Notícias', 'Infantil', 'Canais Abertos',
    'Séries Japonesas', 'Lançamentos', 'Branding'
  ];

  useEffect(() => {
    fetchContent();
  }, []);

  const fetchContent = async () => {
    try {
      const { data, error } = await supabase
        .from('cms_content')
        .select('*')
        .order('order', { ascending: true });

      if (error) throw error;
      setContent(data || []);
    } catch (error) {
      console.error('Erro ao buscar conteúdo:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddContent = async () => {
    try {
      const { data, error } = await supabase
        .from('cms_content')
        .insert([{
          ...newContent,
          metadata: JSON.stringify(newContent.metadata)
        }])
        .select()
        .single();

      if (error) throw error;

      setContent([...content, data]);
      setShowAddModal(false);
      resetNewContent();
    } catch (error) {
      console.error('Erro ao adicionar conteúdo:', error);
      alert('Erro ao adicionar conteúdo');
    }
  };

  const handleEditContent = async () => {
    if (!editingContent) return;

    try {
      const { data, error } = await supabase
        .from('cms_content')
        .update({
          content_type: editingContent.content_type,
          title: editingContent.title,
          subtitle: editingContent.subtitle,
          description: editingContent.description,
          image_url: editingContent.image_url,
          logo_url: editingContent.logo_url,
          category: editingContent.category,
          metadata: JSON.stringify(editingContent.metadata),
          is_active: editingContent.is_active,
          order: editingContent.order
        })
        .eq('id', editingContent.id)
        .select()
        .single();

      if (error) throw error;

      setContent(content.map(item => item.id === editingContent.id ? data : item));
      setEditingContent(null);
    } catch (error) {
      console.error('Erro ao editar conteúdo:', error);
      alert('Erro ao editar conteúdo');
    }
  };

  const handleDeleteContent = async (id: number) => {
    if (window.confirm('Tem certeza que deseja deletar este conteúdo?')) {
      try {
        const { error } = await supabase
          .from('cms_content')
          .delete()
          .eq('id', id);

        if (error) throw error;

        setContent(content.filter(item => item.id !== id));
      } catch (error) {
        console.error('Erro ao deletar conteúdo:', error);
        alert('Erro ao deletar conteúdo');
      }
    }
  };

  const toggleContentStatus = async (id: number) => {
    try {
      const item = content.find(c => c.id === id);
      if (!item) return;

      const { data, error } = await supabase
        .from('cms_content')
        .update({ is_active: !item.is_active })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      setContent(content.map(c => c.id === id ? data : c));
    } catch (error) {
      console.error('Erro ao alterar status:', error);
    }
  };

  const resetNewContent = () => {
    setNewContent({
      content_type: 'movie',
      title: '',
      subtitle: '',
      description: '',
      image_url: '',
      logo_url: '',
      category: 'Filmes',
      metadata: {},
      is_active: true,
      order: 1
    });
  };

  const filteredContent = selectedType === 'all' 
    ? content 
    : content.filter(item => item.content_type === selectedType);

  const getTypeIcon = (type: string) => {
    const typeObj = contentTypes.find(t => t.value === type);
    return typeObj?.icon || 'ri-file-line';
  };

  const getTypeLabel = (type: string) => {
    const typeObj = contentTypes.find(t => t.value === type);
    return typeObj?.label || type;
  };

  const generateImageSuggestion = (title: string, type: string, category: string) => {
    const baseQuery = title.toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ').trim();
    const typeQuery = type === 'movie' ? 'movie poster' : type === 'series' ? 'tv series poster' : 'channel logo';
    const categoryQuery = category.toLowerCase();
    
    return `https://readdy.ai/api/search-image?query=$%7BencodeURIComponent%28%60$%7BbaseQuery%7D%20$%7BtypeQuery%7D%20$%7BcategoryQuery%7D%20vertical%20poster%20professional%20cinema%60%29%7D&width=400&height=600&seq=cms-${Date.now()}&orientation=portrait`;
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
          <h2 className="text-xl sm:text-2xl font-bold text-white">Gerenciar Conteúdo CMS</h2>
          <p className="text-gray-300 mt-1 text-sm sm:text-base">Gerencie filmes, séries, canais e configurações</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center"
        >
          <i className="ri-add-line mr-2"></i>
          Adicionar Conteúdo
        </button>
      </div>

      {/* Filter */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={() => setSelectedType('all')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
            selectedType === 'all' 
              ? 'bg-blue-600 text-white' 
              : 'bg-white/10 text-gray-300 hover:bg-white/20'
          }`}
        >
          Todos ({content.length})
        </button>
        {contentTypes.map((type) => {
          const count = content.filter(item => item.content_type === type.value).length;
          return (
            <button
              key={type.value}
              onClick={() => setSelectedType(type.value)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap flex items-center ${
                selectedType === type.value 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-white/10 text-gray-300 hover:bg-white/20'
              }`}
            >
              <i className={`${type.icon} mr-2`}></i>
              {type.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredContent.map((item) => (
          <div key={item.id} className="bg-white/10 backdrop-blur-xl rounded-2xl overflow-hidden border border-white/20 hover:border-white/40 transition-all duration-300">
            <div className="aspect-[2/3] relative">
              <img
                src={item.image_url}
                alt={item.title}
                className="w-full h-full object-cover object-top"
                loading="lazy"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = generateImageSuggestion(item.title, item.content_type, item.category);
                }}
              />
              <div className="absolute top-2 left-2 flex flex-wrap gap-1">
                <span className="bg-black/60 text-white text-xs px-2 py-1 rounded-full backdrop-blur-sm">
                  <i className={`${getTypeIcon(item.content_type)} mr-1`}></i>
                  {getTypeLabel(item.content_type)}
                </span>
                <span className={`text-xs px-2 py-1 rounded-full backdrop-blur-sm ${
                  item.is_active ? 'bg-green-500/60 text-white' : 'bg-red-500/60 text-white'
                }`}>
                  {item.is_active ? 'ATIVO' : 'INATIVO'}
                </span>
              </div>
              <div className="absolute top-2 right-2">
                <span className="bg-blue-500/60 text-white text-xs px-2 py-1 rounded-full backdrop-blur-sm">
                  #{item.order}
                </span>
              </div>
            </div>

            <div className="p-4">
              <div className="mb-3">
                <h3 className="text-white font-bold text-lg truncate">{item.title}</h3>
                {item.subtitle && (
                  <p className="text-blue-300 text-sm truncate">{item.subtitle}</p>
                )}
                <p className="text-gray-300 text-xs mt-1 line-clamp-2">{item.description}</p>
              </div>

              <div className="flex items-center justify-between text-xs text-gray-400 mb-4">
                <span>{item.category}</span>
                <span>{new Date(item.created_at).toLocaleDateString()}</span>
              </div>

              {/* Logo URL se existir */}
              {item.logo_url && (
                <div className="mb-3 p-2 bg-black/30 rounded-lg">
                  <p className="text-xs text-gray-400 mb-1">Logo:</p>
                  <img 
                    src={item.logo_url} 
                    alt="Logo" 
                    className="h-8 w-auto object-contain"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                </div>
              )}

              <div className="flex space-x-2">
                <button
                  onClick={() => setEditingContent(item)}
                  className="flex-1 bg-blue-500/20 text-blue-400 py-2 px-3 rounded-lg hover:bg-blue-500/30 transition-colors cursor-pointer text-sm"
                >
                  <i className="ri-edit-line mr-1"></i>
                  Editar
                </button>
                <button
                  onClick={() => toggleContentStatus(item.id)}
                  className={`px-3 py-2 rounded-lg transition-colors cursor-pointer text-sm ${
                    item.is_active 
                      ? 'bg-orange-500/20 text-orange-400 hover:bg-orange-500/30' 
                      : 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                  }`}
                >
                  <i className={item.is_active ? 'ri-pause-line' : 'ri-play-line'}></i>
                </button>
                <button
                  onClick={() => handleDeleteContent(item.id)}
                  className="px-3 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors cursor-pointer text-sm"
                >
                  <i className="ri-delete-bin-line"></i>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredContent.length === 0 && (
        <div className="text-center py-12">
          <i className="ri-file-list-line text-6xl text-gray-400 mb-4"></i>
          <p className="text-gray-400 text-lg">Nenhum conteúdo encontrado</p>
        </div>
      )}

      {/* Add Content Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 w-full max-w-3xl my-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Adicionar Conteúdo</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-300 hover:text-white cursor-pointer"
              >
                <i className="ri-close-line text-2xl"></i>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Tipo de Conteúdo</label>
                <select
                  value={newContent.content_type}
                  onChange={(e) => setNewContent({...newContent, content_type: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white pr-8 backdrop-blur-sm"
                >
                  {contentTypes.map((type) => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Categoria</label>
                <select
                  value={newContent.category}
                  onChange={(e) => setNewContent({...newContent, category: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white pr-8 backdrop-blur-sm"
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">Título</label>
                <input
                  type="text"
                  value={newContent.title}
                  onChange={(e) => setNewContent({...newContent, title: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  placeholder="Nome do filme, série ou canal"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">Subtítulo (Opcional)</label>
                <input
                  type="text"
                  value={newContent.subtitle}
                  onChange={(e) => setNewContent({...newContent, subtitle: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  placeholder="Subtítulo ou gênero"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">Descrição</label>
                <textarea
                  value={newContent.description}
                  onChange={(e) => setNewContent({...newContent, description: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  rows={3}
                  placeholder="Descrição do conteúdo..."
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  URL da Imagem/Capa (Vertical - 2:3)
                  <button
                    type="button"
                    onClick={() => {
                      if (newContent.title) {
                        const suggestion = generateImageSuggestion(newContent.title, newContent.content_type, newContent.category);
                        setNewContent({...newContent, image_url: suggestion});
                      }
                    }}
                    className="ml-2 text-xs bg-blue-500/20 text-blue-400 px-2 py-1 rounded cursor-pointer"
                  >
                    Gerar Sugestão
                  </button>
                </label>
                <input
                  type="url"
                  value={newContent.image_url}
                  onChange={(e) => setNewContent({...newContent, image_url: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  placeholder="https://example.com/poster.jpg"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">URL da Logo (Opcional)</label>
                <input
                  type="url"
                  value={newContent.logo_url}
                  onChange={(e) => setNewContent({...newContent, logo_url: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  placeholder="https://example.com/logo.png"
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

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={newContent.is_active}
                  onChange={(e) => setNewContent({...newContent, is_active: e.target.checked})}
                  className="mr-2"
                />
                <label htmlFor="is_active" className="text-sm text-gray-300">Ativo</label>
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
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-2 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-colors cursor-pointer whitesome-nowrap"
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
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 w-full max-w-3xl my-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Editar Conteúdo</h3>
              <button
                onClick={() => setEditingContent(null)}
                className="text-gray-300 hover:text-white cursor-pointer"
              >
                <i className="ri-close-line text-2xl"></i>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Tipo de Conteúdo</label>
                <select
                  value={editingContent.content_type}
                  onChange={(e) => setEditingContent({...editingContent, content_type: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white pr-8 backdrop-blur-sm"
                >
                  {contentTypes.map((type) => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Categoria</label>
                <select
                  value={editingContent.category}
                  onChange={(e) => setEditingContent({...editingContent, category: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white pr-8 backdrop-blur-sm"
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">Título</label>
                <input
                  type="text"
                  value={editingContent.title}
                  onChange={(e) => setEditingContent({...editingContent, title: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">Subtítulo (Opcional)</label>
                <input
                  type="text"
                  value={editingContent.subtitle || ''}
                  onChange={(e) => setEditingContent({...editingContent, subtitle: e.target.value})}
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
                <label className="block text-sm font-medium text-gray-300 mb-2">URL da Imagem/Capa</label>
                <input
                  type="url"
                  value={editingContent.image_url}
                  onChange={(e) => setEditingContent({...editingContent, image_url: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">URL da Logo (Opcional)</label>
                <input
                  type="url"
                  value={editingContent.logo_url || ''}
                  onChange={(e) => setEditingContent({...editingContent, logo_url: e.target.value})}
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

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="edit_is_active"
                  checked={editingContent.is_active}
                  onChange={(e) => setEditingContent({...editingContent, is_active: e.target.checked})}
                  className="mr-2"
                />
                <label htmlFor="edit_is_active" className="text-sm text-gray-300">Ativo</label>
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
