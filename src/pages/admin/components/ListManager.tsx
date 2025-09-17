import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';

interface PlaylistItem {
  id: string;
  name: string;
  url: string;
  description: string;
  category: string;
  channels_count: number;
  last_updated: string;
  active: boolean;
  auto_update: boolean;
  update_interval: number; // em horas
  created_at: string;
}

export default function ListManager() {
  const [playlists, setPlaylists] = useState<PlaylistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingPlaylist, setEditingPlaylist] = useState<PlaylistItem | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [newPlaylist, setNewPlaylist] = useState({
    name: '',
    url: '',
    description: '',
    category: 'IPTV',
    active: true,
    auto_update: false,
    update_interval: 24
  });

  const categories = [
    'IPTV',
    'Esportes',
    'Filmes',
    'Séries',
    'Notícias',
    'Infantil',
    'Documentários',
    'Música',
    'Internacional',
    'Adulto'
  ];

  useEffect(() => {
    fetchPlaylists();
  }, []);

  const fetchPlaylists = async () => {
    try {
      // Mock data para demonstração
      const mockPlaylists: PlaylistItem[] = [
        {
          id: '1',
          name: 'RMJ Concept Premium',
          url: 'https://rmjconcept.com/lista.m3u',
          description: 'Lista premium com canais brasileiros e internacionais',
          category: 'IPTV',
          channels_count: 245,
          last_updated: new Date().toISOString(),
          active: true,
          auto_update: true,
          update_interval: 12,
          created_at: new Date().toISOString()
        },
        {
          id: '2',
          name: 'PlayTV GEH',
          url: 'http://bit.ly/Playtv-Geh',
          description: 'Canais de entretenimento e variedades',
          category: 'IPTV',
          channels_count: 180,
          last_updated: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          active: true,
          auto_update: false,
          update_interval: 24,
          created_at: new Date().toISOString()
        },
        {
          id: '3',
          name: 'Lista 10 Mil',
          url: 'http://bit.ly/Lista10Mil',
          description: 'Grande variedade de canais nacionais e internacionais',
          category: 'IPTV',
          channels_count: 320,
          last_updated: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
          active: false,
          auto_update: true,
          update_interval: 6,
          created_at: new Date().toISOString()
        },
        {
          id: '4',
          name: 'Esportes Premium',
          url: 'https://example.com/sports.m3u',
          description: 'Canais esportivos exclusivos',
          category: 'Esportes',
          channels_count: 45,
          last_updated: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          active: true,
          auto_update: true,
          update_interval: 3,
          created_at: new Date().toISOString()
        }
      ];

      setPlaylists(mockPlaylists);
    } catch (error) {
      console.error('Erro ao buscar playlists:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddPlaylist = async () => {
    try {
      const playlist: PlaylistItem = {
        id: Date.now().toString(),
        ...newPlaylist,
        channels_count: 0,
        last_updated: new Date().toISOString(),
        created_at: new Date().toISOString()
      };

      setPlaylists([...playlists, playlist]);
      setShowAddModal(false);
      setNewPlaylist({
        name: '',
        url: '',
        description: '',
        category: 'IPTV',
        active: true,
        auto_update: false,
        update_interval: 24
      });
    } catch (error) {
      console.error('Erro ao adicionar playlist:', error);
    }
  };

  const handleEditPlaylist = async () => {
    if (!editingPlaylist) return;

    try {
      const updatedPlaylists = playlists.map(playlist => 
        playlist.id === editingPlaylist.id ? editingPlaylist : playlist
      );
      setPlaylists(updatedPlaylists);
      setEditingPlaylist(null);
    } catch (error) {
      console.error('Erro ao editar playlist:', error);
    }
  };

  const handleDeletePlaylist = async (playlistId: string) => {
    if (window.confirm('Tem certeza que deseja deletar esta playlist?')) {
      try {
        setPlaylists(playlists.filter(playlist => playlist.id !== playlistId));
      } catch (error) {
        console.error('Erro ao deletar playlist:', error);
      }
    }
  };

  const togglePlaylistStatus = async (playlistId: string) => {
    try {
      const updatedPlaylists = playlists.map(playlist => 
        playlist.id === playlistId ? { ...playlist, active: !playlist.active } : playlist
      );
      setPlaylists(updatedPlaylists);
    } catch (error) {
      console.error('Erro ao alterar status da playlist:', error);
    }
  };

  const updatePlaylist = async (playlistId: string) => {
    try {
      const updatedPlaylists = playlists.map(playlist => 
        playlist.id === playlistId 
          ? { ...playlist, last_updated: new Date().toISOString(), channels_count: Math.floor(Math.random() * 100) + 150 }
          : playlist
      );
      setPlaylists(updatedPlaylists);
      alert('Playlist atualizada com sucesso!');
    } catch (error) {
      console.error('Erro ao atualizar playlist:', error);
    }
  };

  const filteredPlaylists = playlists.filter(playlist => {
    const matchesSearch = playlist.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || playlist.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const formatLastUpdated = (dateString: string) => {
    const now = new Date();
    const updated = new Date(dateString);
    const diffInHours = Math.floor((now.getTime() - updated.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Agora mesmo';
    if (diffInHours < 24) return `${diffInHours}h atrás`;
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d atrás`;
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
          <h2 className="text-2xl font-bold text-white">Gerenciar Playlists M3U</h2>
          <p className="text-gray-300 mt-1">Organize e monitore suas listas IPTV</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-colors cursor-pointer whitespace-nowrap flex items-center"
        >
          <i className="ri-add-line mr-2"></i>
          Adicionar Playlist
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-200 text-sm">Total de Playlists</p>
              <p className="text-3xl font-bold text-white">{playlists.length}</p>
            </div>
            <div className="bg-blue-500/20 p-3 rounded-xl">
              <i className="ri-playlist-line text-blue-400 text-2xl"></i>
            </div>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-200 text-sm">Playlists Ativas</p>
              <p className="text-3xl font-bold text-white">{playlists.filter(p => p.active).length}</p>
            </div>
            <div className="bg-green-500/20 p-3 rounded-xl">
              <i className="ri-play-line text-green-400 text-2xl"></i>
            </div>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-200 text-sm">Total de Canais</p>
              <p className="text-3xl font-bold text-white">{playlists.reduce((sum, p) => sum + p.channels_count, 0)}</p>
            </div>
            <div className="bg-purple-500/20 p-3 rounded-xl">
              <i className="ri-tv-line text-purple-400 text-2xl"></i>
            </div>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-200 text-sm">Auto-Update</p>
              <p className="text-3xl font-bold text-white">{playlists.filter(p => p.auto_update).length}</p>
            </div>
            <div className="bg-orange-500/20 p-3 rounded-xl">
              <i className="ri-refresh-line text-orange-400 text-2xl"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Buscar playlists..."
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

      {/* Playlists Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredPlaylists.map((playlist) => (
          <div key={playlist.id} className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  <h3 className="text-white font-bold text-lg">{playlist.name}</h3>
                  <span className={`w-3 h-3 rounded-full ${playlist.active ? 'bg-green-400' : 'bg-red-400'}`}></span>
                </div>
                <div className="flex items-center space-x-2 mb-2">
                  <span className="text-xs px-2 py-1 bg-blue-500/20 text-blue-300 rounded">{playlist.category}</span>
                  {playlist.auto_update && (
                    <span className="text-xs px-2 py-1 bg-green-500/20 text-green-300 rounded">AUTO-UPDATE</span>
                  )}
                </div>
                <p className="text-gray-300 text-sm mb-3">{playlist.description}</p>
              </div>
            </div>

            <div className="space-y-3 mb-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">Canais:</span>
                <span className="text-white font-medium">{playlist.channels_count}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">Última atualização:</span>
                <span className="text-white font-medium">{formatLastUpdated(playlist.last_updated)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">Intervalo de atualização:</span>
                <span className="text-white font-medium">{playlist.update_interval}h</span>
              </div>
            </div>

            <div className="text-xs text-gray-400 mb-4 font-mono break-all bg-black/20 p-2 rounded">
              {playlist.url}
            </div>

            <div className="flex items-center justify-between">
              <div className="flex space-x-2">
                <button
                  onClick={() => updatePlaylist(playlist.id)}
                  className="bg-green-500/20 text-green-400 p-2 rounded-lg hover:bg-green-500/30 transition-colors cursor-pointer"
                  title="Atualizar playlist"
                >
                  <i className="ri-refresh-line"></i>
                </button>
                <button
                  onClick={() => setEditingPlaylist(playlist)}
                  className="bg-blue-500/20 text-blue-400 p-2 rounded-lg hover:bg-blue-500/30 transition-colors cursor-pointer"
                  title="Editar playlist"
                >
                  <i className="ri-edit-line"></i>
                </button>
                <button
                  onClick={() => togglePlaylistStatus(playlist.id)}
                  className={`p-2 rounded-lg transition-colors cursor-pointer ${
                    playlist.active 
                      ? 'bg-orange-500/20 text-orange-400 hover:bg-orange-500/30' 
                      : 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                  }`}
                  title={playlist.active ? 'Desativar' : 'Ativar'}
                >
                  <i className={playlist.active ? 'ri-pause-line' : 'ri-play-line'}></i>
                </button>
                <button
                  onClick={() => handleDeletePlaylist(playlist.id)}
                  className="bg-red-500/20 text-red-400 p-2 rounded-lg hover:bg-red-500/30 transition-colors cursor-pointer"
                  title="Deletar playlist"
                >
                  <i className="ri-delete-bin-line"></i>
                </button>
              </div>
              <span className="text-xs text-gray-400">
                {new Date(playlist.created_at).toLocaleDateString('pt-BR')}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Add Playlist Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Adicionar Playlist</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-300 hover:text-white cursor-pointer"
              >
                <i className="ri-close-line text-2xl"></i>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Nome da Playlist</label>
                <input
                  type="text"
                  value={newPlaylist.name}
                  onChange={(e) => setNewPlaylist({...newPlaylist, name: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  placeholder="Ex: Lista Premium"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">URL da Playlist</label>
                <input
                  type="url"
                  value={newPlaylist.url}
                  onChange={(e) => setNewPlaylist({...newPlaylist, url: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  placeholder="https://example.com/playlist.m3u"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Categoria</label>
                <select
                  value={newPlaylist.category}
                  onChange={(e) => setNewPlaylist({...newPlaylist, category: e.target.value})}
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
                  value={newPlaylist.description}
                  onChange={(e) => setNewPlaylist({...newPlaylist, description: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  rows={3}
                  placeholder="Descrição da playlist..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Intervalo de Atualização (horas)</label>
                <input
                  type="number"
                  value={newPlaylist.update_interval}
                  onChange={(e) => setNewPlaylist({...newPlaylist, update_interval: parseInt(e.target.value)})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  min="1"
                  max="168"
                />
              </div>

              <div className="space-y-3">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={newPlaylist.auto_update}
                    onChange={(e) => setNewPlaylist({...newPlaylist, auto_update: e.target.checked})}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                  <span className="text-gray-300">Atualização automática</span>
                </label>

                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={newPlaylist.active}
                    onChange={(e) => setNewPlaylist({...newPlaylist, active: e.target.checked})}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                  <span className="text-gray-300">Ativar playlist</span>
                </label>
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
                onClick={handleAddPlaylist}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-2 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                Adicionar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Playlist Modal */}
      {editingPlaylist && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Editar Playlist</h3>
              <button
                onClick={() => setEditingPlaylist(null)}
                className="text-gray-300 hover:text-white cursor-pointer"
              >
                <i className="ri-close-line text-2xl"></i>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Nome da Playlist</label>
                <input
                  type="text"
                  value={editingPlaylist.name}
                  onChange={(e) => setEditingPlaylist({...editingPlaylist, name: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">URL da Playlist</label>
                <input
                  type="url"
                  value={editingPlaylist.url}
                  onChange={(e) => setEditingPlaylist({...editingPlaylist, url: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Categoria</label>
                <select
                  value={editingPlaylist.category}
                  onChange={(e) => setEditingPlaylist({...editingPlaylist, category: e.target.value})}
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
                  value={editingPlaylist.description}
                  onChange={(e) => setEditingPlaylist({...editingPlaylist, description: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  rows={3}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Intervalo de Atualização (horas)</label>
                <input
                  type="number"
                  value={editingPlaylist.update_interval}
                  onChange={(e) => setEditingPlaylist({...editingPlaylist, update_interval: parseInt(e.target.value)})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  min="1"
                  max="168"
                />
              </div>

              <div className="space-y-3">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={editingPlaylist.auto_update}
                    onChange={(e) => setEditingPlaylist({...editingPlaylist, auto_update: e.target.checked})}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                  <span className="text-gray-300">Atualização automática</span>
                </label>

                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={editingPlaylist.active}
                    onChange={(e) => setEditingPlaylist({...editingPlaylist, active: e.target.checked})}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                  <span className="text-gray-300">Ativar playlist</span>
                </label>
              </div>
            </div>

            <div className="flex space-x-3 pt-6">
              <button
                onClick={() => setEditingPlaylist(null)}
                className="flex-1 bg-white/10 text-white py-2 rounded-lg hover:bg-white/20 transition-colors cursor-pointer whitespace-nowrap backdrop-blur-sm"
              >
                Cancelar
              </button>
              <button
                onClick={handleEditPlaylist}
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