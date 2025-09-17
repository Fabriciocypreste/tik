
import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import StreamCompatibilityChecker from '../../../components/feature/StreamCompatibilityChecker';

interface Channel {
  id: string;
  name: string;
  url: string;
  logo?: string;
  category: string;
  description?: string;
  active: boolean;
  created_at: string;
}

export default function ChannelManager() {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingChannel, setEditingChannel] = useState<Channel | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [newChannel, setNewChannel] = useState({
    name: '',
    url: '',
    logo: '',
    category: 'Canais de TV',
    description: '',
    active: true
  });
  const [showCompatibilityChecker, setShowCompatibilityChecker] = useState(false);

  const categories = [
    'Canais de TV',
    'Filmes',
    'Séries',
    'Esportes',
    'Notícias',
    'Infantil',
    'Documentários',
    'Música',
    'Internacional'
  ];

  useEffect(() => {
    fetchChannels();
  }, []);

  const fetchChannels = async () => {
    try {
      // Mock data para demonstração
      const mockChannels: Channel[] = [
        {
          id: '1',
          name: 'Globo HD',
          url: 'https://example.com/globo.m3u8',
          logo: 'https://readdy.ai/api/search-image?query=globo%20tv%20channel%20logo%20brazil%20television%20network&width=200&height=200&seq=globo-logo&orientation=squarish',
          category: 'Canais de TV',
          description: 'Canal principal da Rede Globo',
          active: true,
          created_at: new Date().toISOString()
        },
        {
          id: '2',
          name: 'SBT HD',
          url: 'https://example.com/sbt.m3u8',
          logo: 'https://readdy.ai/api/search-image?query=sbt%20tv%20channel%20logo%20brazil%20television%20network&width=200&height=200&seq=sbt-logo&orientation=squarish',
          category: 'Canais de TV',
          description: 'Sistema Brasileiro de Televisão',
          active: true,
          created_at: new Date().toISOString()
        },
        {
          id: '3',
          name: 'ESPN Brasil',
          url: 'https://example.com/espn.m3u8',
          logo: 'https://readdy.ai/api/search-image?query=espn%20sports%20channel%20logo%20brazil%20television%20network&width=200&height=200&seq=espn-logo&orientation=squarish',
          category: 'Esportes',
          description: 'Canal de esportes ESPN',
          active: true,
          created_at: new Date().toISOString()
        }
      ];

      setChannels(mockChannels);
    } catch (error) {
      console.error('Erro ao buscar canais:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddChannel = async () => {
    try {
      const channel: Channel = {
        id: Date.now().toString(),
        ...newChannel,
        created_at: new Date().toISOString()
      };

      setChannels([...channels, channel]);
      setShowAddModal(false);
      setNewChannel({
        name: '',
        url: '',
        logo: '',
        category: 'Canais de TV',
        description: '',
        active: true
      });
    } catch (error) {
      console.error('Erro ao adicionar canal:', error);
    }
  };

  const handleEditChannel = async () => {
    if (!editingChannel) return;

    try {
      const updatedChannels = channels.map(ch => 
        ch.id === editingChannel.id ? editingChannel : ch
      );
      setChannels(updatedChannels);
      setEditingChannel(null);
    } catch (error) {
      console.error('Erro ao editar canal:', error);
    }
  };

  const handleDeleteChannel = async (channelId: string) => {
    if (window.confirm('Tem certeza que deseja deletar este canal?')) {
      try {
        setChannels(channels.filter(ch => ch.id !== channelId));
      } catch (error) {
        console.error('Erro ao deletar canal:', error);
      }
    }
  };

  const toggleChannelStatus = async (channelId: string) => {
    try {
      const updatedChannels = channels.map(ch => 
        ch.id === channelId ? { ...ch, active: !ch.active } : ch
      );
      setChannels(updatedChannels);
    } catch (error) {
      console.error('Erro ao alterar status do canal:', error);
    }
  };

  const filteredChannels = channels.filter(channel => {
    const matchesSearch = channel.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || channel.category === selectedCategory;
    return matchesSearch && matchesCategory;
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
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Gerenciar Canais</h2>
          <p className="text-gray-300 mt-1">Adicione, edite e organize seus canais IPTV</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-colors cursor-pointer whitespace-nowrap flex items-center"
        >
          <i className="ri-add-line mr-2"></i>
          Adicionar Canal
        </button>
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setShowM3UImporter(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <i className="ri-upload-line mr-2"></i>
            Importar M3U
          </button>
          <button
            onClick={() => setShowCompatibilityChecker(true)}
            className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <i className="ri-tools-line mr-2"></i>
            Testar Compatibilidade
          </button>
        </div>
        
        {/* Filters */}
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Buscar canais..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 backdrop-blur-sm"
              />
            </div>
            <div className="md:w-48">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white pr-8 backdrop-blur-sm"
              >
                <option value="all">Todas as Categorias</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Channels Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredChannels.map((channel) => (
          <div key={channel.id} className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <img
                  src={channel.logo || `https://readdy.ai/api/search-image?query=$%7BencodeURIComponent%28channel.name%29%7D%20tv%20channel%20logo&width=60&height=60&seq=channel-${channel.id}&orientation=squarish`}
                  alt={channel.name}
                  className="w-12 h-12 rounded-lg object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://via.placeholder.com/60x60?text=' + encodeURIComponent(channel.name.substring(0, 2));
                  }}
                />
                <div>
                  <h3 className="text-white font-medium">{channel.name}</h3>
                  <span className="text-xs px-2 py-1 bg-blue-500/20 text-blue-300 rounded">{channel.category}</span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className={`w-3 h-3 rounded-full ${channel.active ? 'bg-green-400' : 'bg-red-400'}`}></span>
                <span className="text-xs text-gray-300">{channel.active ? 'Ativo' : 'Inativo'}</span>
              </div>
            </div>

            {channel.description && (
              <p className="text-gray-300 text-sm mb-4">{channel.description}</p>
            )}

            <div className="text-xs text-gray-400 mb-4 font-mono break-all">
              {channel.url}
            </div>

            <div className="flex items-center justify-between">
              <div className="flex space-x-2">
                <button
                  onClick={() => setEditingChannel(channel)}
                  className="bg-blue-500/20 text-blue-400 p-2 rounded-lg hover:bg-blue-500/30 transition-colors cursor-pointer"
                >
                  <i className="ri-edit-line"></i>
                </button>
                <button
                  onClick={() => toggleChannelStatus(channel.id)}
                  className={`p-2 rounded-lg transition-colors cursor-pointer ${
                    channel.active 
                      ? 'bg-orange-500/20 text-orange-400 hover:bg-orange-500/30' 
                      : 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                  }`}
                >
                  <i className={channel.active ? 'ri-pause-line' : 'ri-play-line'}></i>
                </button>
                <button
                  onClick={() => handleDeleteChannel(channel.id)}
                  className="bg-red-500/20 text-red-400 p-2 rounded-lg hover:bg-red-500/30 transition-colors cursor-pointer"
                >
                  <i className="ri-delete-bin-line"></i>
                </button>
              </div>
              <span className="text-xs text-gray-400">
                {new Date(channel.created_at).toLocaleDateString('pt-BR')}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Add Channel Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Adicionar Canal</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-300 hover:text-white cursor-pointer"
              >
                <i className="ri-close-line text-2xl"></i>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Nome do Canal</label>
                <input
                  type="text"
                  value={newChannel.name}
                  onChange={(e) => setNewChannel({...newChannel, name: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  placeholder="Ex: Globo HD"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">URL do Stream</label>
                <input
                  type="url"
                  value={newChannel.url}
                  onChange={(e) => setNewChannel({...newChannel, url: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  placeholder="https://example.com/stream.m3u8"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Logo (URL)</label>
                <input
                  type="url"
                  value={newChannel.logo}
                  onChange={(e) => setNewChannel({...newChannel, logo: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  placeholder="https://example.com/logo.png"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Categoria</label>
                <select
                  value={newChannel.category}
                  onChange={(e) => setNewChannel({...newChannel, category: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white pr-8 backdrop-blur-sm"
                >
                  {categories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Descrição</label>
                <textarea
                  value={newChannel.description}
                  onChange={(e) => setNewChannel({...newChannel, description: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  rows={3}
                  placeholder="Descrição do canal..."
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
                onClick={handleAddChannel}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-2 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                Adicionar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Channel Modal */}
      {editingChannel && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Editar Canal</h3>
              <button
                onClick={() => setEditingChannel(null)}
                className="text-gray-300 hover:text-white cursor-pointer"
              >
                <i className="ri-close-line text-2xl"></i>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Nome do Canal</label>
                <input
                  type="text"
                  value={editingChannel.name}
                  onChange={(e) => setEditingChannel({...editingChannel, name: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">URL do Stream</label>
                <input
                  type="url"
                  value={editingChannel.url}
                  onChange={(e) => setEditingChannel({...editingChannel, url: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Logo (URL)</label>
                <input
                  type="url"
                  value={editingChannel.logo || ''}
                  onChange={(e) => setEditingChannel({ ...editingChannel, logo: e.target.value })}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Categoria</label>
                <select
                  value={editingChannel.category}
                  onChange={(e) => setEditingChannel({ ...editingChannel, category: e.target.value })}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white pr-8 backdrop-blur-sm"
                >
                  {categories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Descrição</label>
                <textarea
                  value={editingChannel.description || ''}
                  onChange={(e) => setEditingChannel({ ...editingChannel, description: e.target.value })}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  rows={3}
                />
              </div>
            </div>

            <div className="flex space-x-3 pt-6">
              <button
                onClick={() => setEditingChannel(null)}
                className="flex-1 bg-white/10 text-white py-2 rounded-lg hover:bg-white/20 transition-colors cursor-pointer whitespace-nowrap backdrop-blur-sm"
              >
                Cancelar
              </button>
              <button
                onClick={handleEditChannel}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-2 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Compatibility Checker Modal */}
      {showCompatibilityChecker && (
        <StreamCompatibilityChecker
          onClose={() => setShowCompatibilityChecker(false)}
        />
      )}
    </div>
  );
}
