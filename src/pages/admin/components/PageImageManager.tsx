import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';

interface PageImage {
  id: string;
  page_name: string;
  image_url: string;
  image_title: string;
  image_description: string;
  category: string;
  width: number;
  height: number;
  alt_text: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export default function PageImageManager() {
  const [pageImages, setPageImages] = useState<PageImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPage, setSelectedPage] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingImage, setEditingImage] = useState<PageImage | null>(null);
  const [newImage, setNewImage] = useState({
    page_name: 'home',
    image_url: '',
    image_title: '',
    image_description: '',
    category: 'hero',
    width: 1920,
    height: 600,
    alt_text: '',
    is_active: true
  });

  const pages = [
    { value: 'home', label: 'Página Inicial' },
    { value: 'movies', label: 'Filmes' },
    { value: 'series', label: 'Séries' },
    { value: 'sports', label: 'Esportes' },
    { value: 'news', label: 'Notícias' },
    { value: 'kids', label: 'Infantil' },
    { value: 'channels', label: 'Canais' },
    { value: 'iptv', label: 'IPTV' },
    { value: 'recent', label: 'Recentes' },
    { value: 'geral', label: 'Geral' },
    { value: 'admin', label: 'Admin' }
  ];

  const categories = [
    { value: 'hero', label: 'Banner Principal' },
    { value: 'category', label: 'Categoria' },
    { value: 'background', label: 'Fundo' },
    { value: 'poster', label: 'Poster' },
    { value: 'thumbnail', label: 'Miniatura' },
    { value: 'logo', label: 'Logo' },
    { value: 'icon', label: 'Ícone' }
  ];

  useEffect(() => {
    fetchPageImages();
  }, []);

  const fetchPageImages = async () => {
    try {
      const { data, error } = await supabase
        .from('page_images')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPageImages(data || []);
    } catch (error) {
      console.error('Erro ao buscar imagens das páginas:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddImage = async () => {
    try {
      const { error } = await supabase
        .from('page_images')
        .insert([newImage]);

      if (error) throw error;

      await fetchPageImages();
      setShowAddModal(false);
      setNewImage({
        page_name: 'home',
        image_url: '',
        image_title: '',
        image_description: '',
        category: 'hero',
        width: 1920,
        height: 600,
        alt_text: '',
        is_active: true
      });
    } catch (error) {
      console.error('Erro ao adicionar imagem:', error);
      alert('Erro ao adicionar imagem. Tente novamente.');
    }
  };

  const handleEditImage = async () => {
    if (!editingImage) return;

    try {
      const { error } = await supabase
        .from('page_images')
        .update({
          page_name: editingImage.page_name,
          image_url: editingImage.image_url,
          image_title: editingImage.image_title,
          image_description: editingImage.image_description,
          category: editingImage.category,
          width: editingImage.width,
          height: editingImage.height,
          alt_text: editingImage.alt_text,
          is_active: editingImage.is_active,
          updated_at: new Date().toISOString()
        })
        .eq('id', editingImage.id);

      if (error) throw error;

      await fetchPageImages();
      setEditingImage(null);
    } catch (error) {
      console.error('Erro ao editar imagem:', error);
      alert('Erro ao editar imagem. Tente novamente.');
    }
  };

  const handleDeleteImage = async (imageId: string) => {
    if (window.confirm('Tem certeza que deseja deletar esta imagem?')) {
      try {
        const { error } = await supabase
          .from('page_images')
          .delete()
          .eq('id', imageId);

        if (error) throw error;
        await fetchPageImages();
      } catch (error) {
        console.error('Erro ao deletar imagem:', error);
        alert('Erro ao deletar imagem. Tente novamente.');
      }
    }
  };

  const toggleImageStatus = async (imageId: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('page_images')
        .update({ 
          is_active: !currentStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', imageId);

      if (error) throw error;
      await fetchPageImages();
    } catch (error) {
      console.error('Erro ao alterar status da imagem:', error);
    }
  };

  const copyUrlToClipboard = (url: string) => {
    navigator.clipboard.writeText(url);
    alert('URL copiada para a área de transferência!');
  };

  const getPageLabel = (pageName: string) => {
    const page = pages.find(p => p.value === pageName);
    return page ? page.label : pageName;
  };

  const getCategoryLabel = (categoryName: string) => {
    const category = categories.find(c => c.value === categoryName);
    return category ? category.label : categoryName;
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'hero': return 'bg-red-500/20 text-red-400';
      case 'category': return 'bg-blue-500/20 text-blue-400';
      case 'background': return 'bg-purple-500/20 text-purple-400';
      case 'poster': return 'bg-green-500/20 text-green-400';
      case 'thumbnail': return 'bg-orange-500/20 text-orange-400';
      case 'logo': return 'bg-yellow-500/20 text-yellow-400';
      case 'icon': return 'bg-pink-500/20 text-pink-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const filteredImages = pageImages.filter(image => {
    const matchesSearch = image.image_title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         image.image_description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         image.alt_text?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPage = selectedPage === 'all' || image.page_name === selectedPage;
    const matchesCategory = selectedCategory === 'all' || image.category === selectedCategory;
    return matchesSearch && matchesPage && matchesCategory;
  });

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
          <h2 className="text-xl sm:text-2xl font-bold text-white">Imagens das Páginas</h2>
          <p className="text-gray-300 mt-1 text-sm sm:text-base">Gerencie todas as imagens utilizadas nas páginas do site</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center"
        >
          <i className="ri-add-line mr-2"></i>
          Adicionar Imagem
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-200 text-sm">Total de Imagens</p>
              <p className="text-3xl font-bold text-white">{pageImages.length}</p>
            </div>
            <div className="bg-blue-500/20 p-3 rounded-xl">
              <i className="ri-image-line text-blue-400 text-2xl"></i>
            </div>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-200 text-sm">Imagens Ativas</p>
              <p className="text-3xl font-bold text-white">{pageImages.filter(img => img.is_active).length}</p>
            </div>
            <div className="bg-green-500/20 p-3 rounded-xl">
              <i className="ri-check-line text-green-400 text-2xl"></i>
            </div>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-200 text-sm">Páginas</p>
              <p className="text-3xl font-bold text-white">{new Set(pageImages.map(img => img.page_name)).size}</p>
            </div>
            <div className="bg-purple-500/20 p-3 rounded-xl">
              <i className="ri-pages-line text-purple-400 text-2xl"></i>
            </div>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-200 text-sm">Categorias</p>
              <p className="text-3xl font-bold text-white">{new Set(pageImages.map(img => img.category)).size}</p>
            </div>
            <div className="bg-orange-500/20 p-3 rounded-xl">
              <i className="ri-folder-line text-orange-400 text-2xl"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
        <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
          <div className="flex flex-col md:flex-row gap-4 flex-1">
            <input
              type="text"
              placeholder="Buscar imagens..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 backdrop-blur-sm"
            />
            <select
              value={selectedPage}
              onChange={(e) => setSelectedPage(e.target.value)}
              className="px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white pr-8 backdrop-blur-sm"
            >
              <option value="all">Todas as Páginas</option>
              {pages.map(page => (
                <option key={page.value} value={page.value}>{page.label}</option>
              ))}
            </select>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white pr-8 backdrop-blur-sm"
            >
              <option value="all">Todas as Categorias</option>
              {categories.map(category => (
                <option key={category.value} value={category.value}>{category.label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Images Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredImages.map((image) => (
          <div key={image.id} className="bg-white/10 backdrop-blur-xl rounded-2xl overflow-hidden border border-white/20 group">
            <div className="aspect-video relative">
              <img
                src={image.image_url}
                alt={image.alt_text}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x225/1a1a1a/666?text=Imagem+Indisponível';
                }}
              />
              
              <div className="absolute top-2 left-2 flex flex-wrap gap-2">
                <span className="bg-black/60 text-white px-2 py-1 rounded text-xs font-medium">
                  {getPageLabel(image.page_name)}
                </span>
                <span className={`px-2 py-1 rounded text-xs font-medium ${getCategoryColor(image.category)}`}>
                  {getCategoryLabel(image.category)}
                </span>
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  image.is_active ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                }`}>
                  {image.is_active ? 'ATIVO' : 'INATIVO'}
                </span>
              </div>

              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                <div className="flex space-x-2">
                  <button
                    onClick={() => setEditingImage(image)}
                    className="bg-blue-500/80 text-white p-2 rounded-lg hover:bg-blue-600 transition-colors cursor-pointer"
                    title="Editar"
                  >
                    <i className="ri-edit-line"></i>
                  </button>
                  <button
                    onClick={() => copyUrlToClipboard(image.image_url)}
                    className="bg-green-500/80 text-white p-2 rounded-lg hover:bg-green-600 transition-colors cursor-pointer"
                    title="Copiar URL"
                  >
                    <i className="ri-link"></i>
                  </button>
                  <button
                    onClick={() => toggleImageStatus(image.id, image.is_active)}
                    className={`text-white p-2 rounded-lg transition-colors cursor-pointer ${
                      image.is_active 
                        ? 'bg-orange-500/80 hover:bg-orange-600' 
                        : 'bg-green-500/80 hover:bg-green-600'
                    }`}
                    title={image.is_active ? 'Desativar' : 'Ativar'}
                  >
                    <i className={image.is_active ? 'ri-pause-line' : 'ri-play-line'}></i>
                  </button>
                  <button
                    onClick={() => handleDeleteImage(image.id)}
                    className="bg-red-500/80 text-white p-2 rounded-lg hover:bg-red-600 transition-colors cursor-pointer"
                    title="Deletar"
                  >
                    <i className="ri-delete-bin-line"></i>
                  </button>
                </div>
              </div>
            </div>
            
            <div className="p-4">
              <h3 className="text-white text-lg font-medium mb-2">{image.image_title}</h3>
              <p className="text-gray-300 text-sm mb-3 line-clamp-2">{image.image_description}</p>
              <div className="flex items-center justify-between text-xs text-gray-400">
                <span>{image.width} × {image.height}</span>
                <span>{new Date(image.created_at).toLocaleDateString('pt-BR')}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredImages.length === 0 && (
        <div className="text-center py-12">
          <i className="ri-image-line text-6xl text-gray-500 mb-4"></i>
          <p className="text-gray-400 text-lg">Nenhuma imagem encontrada</p>
        </div>
      )}

      {/* Add Image Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 w-full max-w-2xl my-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Adicionar Imagem</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-300 hover:text-white cursor-pointer"
              >
                <i className="ri-close-line text-2xl"></i>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Página</label>
                <select
                  value={newImage.page_name}
                  onChange={(e) => setNewImage({...newImage, page_name: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white pr-8 backdrop-blur-sm"
                >
                  {pages.map(page => (
                    <option key={page.value} value={page.value}>{page.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Categoria</label>
                <select
                  value={newImage.category}
                  onChange={(e) => setNewImage({...newImage, category: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white pr-8 backdrop-blur-sm"
                >
                  {categories.map(category => (
                    <option key={category.value} value={category.value}>{category.label}</option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">Título da Imagem</label>
                <input
                  type="text"
                  value={newImage.image_title}
                  onChange={(e) => setNewImage({...newImage, image_title: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  placeholder="Ex: Banner Principal Home"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">URL da Imagem</label>
                <input
                  type="url"
                  value={newImage.image_url}
                  onChange={(e) => setNewImage({...newImage, image_url: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">Descrição</label>
                <textarea
                  value={newImage.image_description}
                  onChange={(e) => setNewImage({...newImage, image_description: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  rows={3}
                  placeholder="Descrição da imagem e onde será utilizada..."
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">Texto Alternativo (Alt)</label>
                <input
                  type="text"
                  value={newImage.alt_text}
                  onChange={(e) => setNewImage({...newImage, alt_text: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  placeholder="Descrição para acessibilidade"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Largura (px)</label>
                <input
                  type="number"
                  value={newImage.width}
                  onChange={(e) => setNewImage({...newImage, width: parseInt(e.target.value)})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  min="1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Altura (px)</label>
                <input
                  type="number"
                  value={newImage.height}
                  onChange={(e) => setNewImage({...newImage, height: parseInt(e.target.value)})}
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
                onClick={handleAddImage}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-2 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                Adicionar Imagem
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Image Modal */}
      {editingImage && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 w-full max-w-2xl my-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Editar Imagem</h3>
              <button
                onClick={() => setEditingImage(null)}
                className="text-gray-300 hover:text-white cursor-pointer"
              >
                <i className="ri-close-line text-2xl"></i>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Página</label>
                <select
                  value={editingImage.page_name}
                  onChange={(e) => setEditingImage({...editingImage, page_name: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white pr-8 backdrop-blur-sm"
                >
                  {pages.map(page => (
                    <option key={page.value} value={page.value}>{page.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Categoria</label>
                <select
                  value={editingImage.category}
                  onChange={(e) => setEditingImage({...editingImage, category: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white pr-8 backdrop-blur-sm"
                >
                  {categories.map(category => (
                    <option key={category.value} value={category.value}>{category.label}</option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">Título da Imagem</label>
                <input
                  type="text"
                  value={editingImage.image_title}
                  onChange={(e) => setEditingImage({...editingImage, image_title: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">URL da Imagem</label>
                <input
                  type="url"
                  value={editingImage.image_url}
                  onChange={(e) => setEditingImage({...editingImage, image_url: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">Descrição</label>
                <textarea
                  value={editingImage.image_description}
                  onChange={(e) => setEditingImage({...editingImage, image_description: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  rows={3}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">Texto Alternativo (Alt)</label>
                <input
                  type="text"
                  value={editingImage.alt_text}
                  onChange={(e) => setEditingImage({...editingImage, alt_text: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Largura (px)</label>
                <input
                  type="number"
                  value={editingImage.width}
                  onChange={(e) => setEditingImage({...editingImage, width: parseInt(e.target.value)})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  min="1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Altura (px)</label>
                <input
                  type="number"
                  value={editingImage.height}
                  onChange={(e) => setEditingImage({...editingImage, height: parseInt(e.target.value)})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  min="1"
                />
              </div>
            </div>

            <div className="flex space-x-3 pt-6">
              <button
                onClick={() => setEditingImage(null)}
                className="flex-1 bg-white/10 text-white py-2 rounded-lg hover:bg-white/20 transition-colors cursor-pointer whitespace-nowrap backdrop-blur-sm"
              >
                Cancelar
              </button>
              <button
                onClick={handleEditImage}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-2 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                Salvar Alterações
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}