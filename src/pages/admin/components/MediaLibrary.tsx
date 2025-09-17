import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';

interface MediaFile {
  id: string;
  name: string;
  url: string;
  type: 'image' | 'video' | 'audio' | 'document';
  size: number;
  category: string;
  tags: string[];
  uploaded_at: string;
  usage_count: number;
}

export default function MediaLibrary() {
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadingFiles, setUploadingFiles] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState(0);

  const fileTypes = ['image', 'video', 'audio', 'document'];
  const categories = ['Logos', 'Banners', 'Posters', 'Backgrounds', 'Icons', 'Videos', 'Outros'];

  useEffect(() => {
    fetchMediaFiles();
  }, []);

  const fetchMediaFiles = async () => {
    try {
      // Mock data para demonstração
      const mockMedia: MediaFile[] = [
        {
          id: '1',
          name: 'logo-rmj.png',
          url: 'https://rmjconcept.com/logotipo.png',
          type: 'image',
          size: 45280,
          category: 'Logos',
          tags: ['logo', 'brand', 'rmj'],
          uploaded_at: new Date().toISOString(),
          usage_count: 15
        },
        {
          id: '2',
          name: 'hero-banner.jpg',
          url: 'https://readdy.ai/api/search-image?query=streaming%20platform%20banner%20modern%20design%20dark%20theme%20television%20entertainment&width=1200&height=400&seq=hero-media&orientation=landscape',
          type: 'image',
          size: 234560,
          category: 'Banners',
          tags: ['banner', 'hero', 'streaming'],
          uploaded_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          usage_count: 8
        },
        {
          id: '3',
          name: 'globo-logo.png',
          url: 'https://readdy.ai/api/search-image?query=globo%20tv%20channel%20logo%20brazil%20television%20network&width=200&height=200&seq=globo-media&orientation=squarish',
          type: 'image',
          size: 18450,
          category: 'Logos',
          tags: ['globo', 'tv', 'channel'],
          uploaded_at: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
          usage_count: 12
        },
        {
          id: '4',
          name: 'sports-background.jpg',
          url: 'https://readdy.ai/api/search-image?query=sports%20stadium%20background%20football%20soccer%20arena%20lights&width=1920&height=1080&seq=sports-bg&orientation=landscape',
          type: 'image',
          size: 567890,
          category: 'Backgrounds',
          tags: ['sports', 'stadium', 'background'],
          uploaded_at: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
          usage_count: 5
        }
      ];

      setMediaFiles(mockMedia);
    } catch (error) {
      console.error('Erro ao buscar arquivos de mídia:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (files: FileList) => {
    const fileArray = Array.from(files);
    setUploadingFiles(fileArray);
    setUploadProgress(0);

    try {
      for (let i = 0; i < fileArray.length; i++) {
        const file = fileArray[i];
        
        // Simular upload
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const newMediaFile: MediaFile = {
          id: Date.now().toString() + i,
          name: file.name,
          url: URL.createObjectURL(file),
          type: getFileType(file.type),
          size: file.size,
          category: 'Outros',
          tags: [],
          uploaded_at: new Date().toISOString(),
          usage_count: 0
        };

        setMediaFiles(prev => [...prev, newMediaFile]);
        setUploadProgress(((i + 1) / fileArray.length) * 100);
      }

      setShowUploadModal(false);
      setUploadingFiles([]);
      setUploadProgress(0);
    } catch (error) {
      console.error('Erro no upload:', error);
    }
  };

  const getFileType = (mimeType: string): 'image' | 'video' | 'audio' | 'document' => {
    if (mimeType.startsWith('image/')) return 'image';
    if (mimeType.startsWith('video/')) return 'video';
    if (mimeType.startsWith('audio/')) return 'audio';
    return 'document';
  };

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'image': return 'ri-image-line';
      case 'video': return 'ri-video-line';
      case 'audio': return 'ri-music-line';
      case 'document': return 'ri-file-line';
      default: return 'ri-file-line';
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const filteredMedia = mediaFiles.filter(file => {
    const matchesSearch = file.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         file.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesType = selectedType === 'all' || file.type === selectedType;
    const matchesCategory = selectedCategory === 'all' || file.category === selectedCategory;
    return matchesSearch && matchesType && matchesCategory;
  });

  const handleDeleteFile = async (fileId: string) => {
    if (window.confirm('Tem certeza que deseja deletar este arquivo?')) {
      try {
        setMediaFiles(mediaFiles.filter(file => file.id !== fileId));
      } catch (error) {
        console.error('Erro ao deletar arquivo:', error);
      }
    }
  };

  const copyUrlToClipboard = (url: string) => {
    navigator.clipboard.writeText(url);
    alert('URL copiada para a área de transferência!');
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
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Biblioteca de Mídia</h2>
          <p className="text-gray-300 mt-1">Gerencie imagens, vídeos e outros arquivos</p>
        </div>
        <button
          onClick={() => setShowUploadModal(true)}
          className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-colors cursor-pointer whitespace-nowrap flex items-center"
        >
          <i className="ri-upload-line mr-2"></i>
          Upload de Arquivos
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-200 text-sm">Total de Arquivos</p>
              <p className="text-3xl font-bold text-white">{mediaFiles.length}</p>
            </div>
            <div className="bg-blue-500/20 p-3 rounded-xl">
              <i className="ri-file-line text-blue-400 text-2xl"></i>
            </div>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-200 text-sm">Imagens</p>
              <p className="text-3xl font-bold text-white">{mediaFiles.filter(f => f.type === 'image').length}</p>
            </div>
            <div className="bg-green-500/20 p-3 rounded-xl">
              <i className="ri-image-line text-green-400 text-2xl"></i>
            </div>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-200 text-sm">Vídeos</p>
              <p className="text-3xl font-bold text-white">{mediaFiles.filter(f => f.type === 'video').length}</p>
            </div>
            <div className="bg-purple-500/20 p-3 rounded-xl">
              <i className="ri-video-line text-purple-400 text-2xl"></i>
            </div>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-200 text-sm">Espaço Usado</p>
              <p className="text-3xl font-bold text-white">{formatFileSize(mediaFiles.reduce((sum, f) => sum + f.size, 0))}</p>
            </div>
            <div className="bg-orange-500/20 p-3 rounded-xl">
              <i className="ri-hard-drive-line text-orange-400 text-2xl"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Controls */}
      <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
        <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
          <div className="flex flex-col md:flex-row gap-4 flex-1">
            <input
              type="text"
              placeholder="Buscar arquivos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 backdrop-blur-sm"
            />
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white pr-8 backdrop-blur-sm"
            >
              <option value="all">Todos os Tipos</option>
              {fileTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white pr-8 backdrop-blur-sm"
            >
              <option value="all">Todas as Categorias</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg transition-colors cursor-pointer ${
                viewMode === 'grid' ? 'bg-blue-600 text-white' : 'bg-white/10 text-gray-300 hover:text-white'
              }`}
            >
              <i className="ri-grid-line"></i>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg transition-colors cursor-pointer ${
                viewMode === 'list' ? 'bg-blue-600 text-white' : 'bg-white/10 text-gray-300 hover:text-white'
              }`}
            >
              <i className="ri-list-unordered"></i>
            </button>
          </div>
        </div>
      </div>

      {/* Media Grid/List */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {filteredMedia.map((file) => (
            <div key={file.id} className="bg-white/10 backdrop-blur-xl rounded-2xl overflow-hidden border border-white/20 group">
              <div className="aspect-square relative">
                {file.type === 'image' ? (
                  <img
                    src={file.url}
                    alt={file.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://via.placeholder.com/200x200?text=Image';
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gray-800">
                    <i className={`${getFileIcon(file.type)} text-4xl text-gray-400`}></i>
                  </div>
                )}
                
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => copyUrlToClipboard(file.url)}
                      className="bg-blue-500/80 text-white p-2 rounded-lg hover:bg-blue-600 transition-colors cursor-pointer"
                      title="Copiar URL"
                    >
                      <i className="ri-link"></i>
                    </button>
                    <button
                      onClick={() => handleDeleteFile(file.id)}
                      className="bg-red-500/80 text-white p-2 rounded-lg hover:bg-red-600 transition-colors cursor-pointer"
                      title="Deletar"
                    >
                      <i className="ri-delete-bin-line"></i>
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="p-3">
                <p className="text-white text-sm font-medium truncate" title={file.name}>{file.name}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-gray-400">{formatFileSize(file.size)}</span>
                  <span className="text-xs text-gray-400">{file.usage_count} usos</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-white/5">
                <tr>
                  <th className="text-left py-4 px-6 text-gray-300 font-medium">Nome</th>
                  <th className="text-left py-4 px-6 text-gray-300 font-medium">Tipo</th>
                  <th className="text-left py-4 px-6 text-gray-300 font-medium">Categoria</th>
                  <th className="text-left py-4 px-6 text-gray-300 font-medium">Tamanho</th>
                  <th className="text-left py-4 px-6 text-gray-300 font-medium">Usos</th>
                  <th className="text-left py-4 px-6 text-gray-300 font-medium">Upload</th>
                  <th className="text-left py-4 px-6 text-gray-300 font-medium">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredMedia.map((file) => (
                  <tr key={file.id} className="border-b border-white/10 hover:bg-white/5">
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-800 flex items-center justify-center">
                          {file.type === 'image' ? (
                            <img src={file.url} alt={file.name} className="w-full h-full object-cover" />
                          ) : (
                            <i className={`${getFileIcon(file.type)} text-gray-400`}></i>
                          )}
                        </div>
                        <span className="text-white font-medium">{file.name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        file.type === 'image' ? 'bg-green-500/20 text-green-400' :
                        file.type === 'video' ? 'bg-purple-500/20 text-purple-400' :
                        file.type === 'audio' ? 'bg-blue-500/20 text-blue-400' :
                        'bg-gray-500/20 text-gray-400'
                      }`}>
                        {file.type}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-gray-300">{file.category}</td>
                    <td className="py-4 px-6 text-gray-300">{formatFileSize(file.size)}</td>
                    <td className="py-4 px-6 text-gray-300">{file.usage_count}</td>
                    <td className="py-4 px-6 text-gray-300">{new Date(file.uploaded_at).toLocaleDateString('pt-BR')}</td>
                    <td className="py-4 px-6">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => copyUrlToClipboard(file.url)}
                          className="bg-blue-500/20 text-blue-400 p-2 rounded-lg hover:bg-blue-500/30 transition-colors cursor-pointer"
                          title="Copiar URL"
                        >
                          <i className="ri-link"></i>
                        </button>
                        <button
                          onClick={() => handleDeleteFile(file.id)}
                          className="bg-red-500/20 text-red-400 p-2 rounded-lg hover:bg-red-500/30 transition-colors cursor-pointer"
                          title="Deletar"
                        >
                          <i className="ri-delete-bin-line"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Upload de Arquivos</h3>
              <button
                onClick={() => setShowUploadModal(false)}
                className="text-gray-300 hover:text-white cursor-pointer"
              >
                <i className="ri-close-line text-2xl"></i>
              </button>
            </div>

            <div className="border-2 border-dashed border-gray-600 rounded-lg p-8 text-center">
              <input
                type="file"
                multiple
                accept="image/*,video/*,audio/*,.pdf,.doc,.docx"
                onChange={(e) => e.target.files && handleFileUpload(e.target.files)}
                className="hidden"
                id="file-upload"
              />
              <label htmlFor="file-upload" className="cursor-pointer block">
                <i className="ri-upload-cloud-line text-5xl text-gray-400 mb-4"></i>
                <p className="text-white text-lg mb-2">Clique para selecionar arquivos</p>
                <p className="text-gray-400 text-sm">ou arraste e solte aqui</p>
                <p className="text-gray-500 text-xs mt-2">Suporte para imagens, vídeos, áudios e documentos</p>
              </label>
            </div>

            {uploadingFiles.length > 0 && (
              <div className="mt-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-300">Fazendo upload...</span>
                  <span className="text-sm text-blue-400">{Math.round(uploadProgress)}%</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-blue-600 to-purple-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  ></div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}