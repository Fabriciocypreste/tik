import React, { useState, useEffect } from 'react';
import { IPTVPlayer } from './IPTVPlayer';

interface IPTVChannel {
  id: number;
  channel_id: string;
  title: string;
  logo: string;
  url: string;
  group_title: string;
  category: string;
  description?: string;
}

interface IPTVChannelGridProps {
  category?: string;
  searchTerm?: string;
  title?: string;
}

export const IPTVChannelGrid: React.FC<IPTVChannelGridProps> = ({
  category = 'all',
  searchTerm = '',
  title = 'Lista IPTV'
}) => {
  const [channels, setChannels] = useState<IPTVChannel[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedChannel, setSelectedChannel] = useState<IPTVChannel | null>(null);
  const [hasLoaded, setHasLoaded] = useState(false);

  const supabaseUrl = import.meta.env.VITE_PUBLIC_SUPABASE_URL;

  const loadChannels = async () => {
    if (!supabaseUrl) {
      setError('Configuração do Supabase não encontrada');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (category && category !== 'all') params.append('category', category);
      if (searchTerm) params.append('search', searchTerm);
      params.append('limit', '100');

      const response = await fetch(
        `${supabaseUrl}/functions/v1/import-iptv-playlist?${params}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          }
        }
      );

      if (!response.ok) {
        throw new Error(`Erro ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      
      if (data.success) {
        setChannels(data.channels || []);
        setHasLoaded(true);
      } else {
        throw new Error(data.error || 'Erro ao carregar canais');
      }
    } catch (err) {
      console.error('Erro ao carregar canais IPTV:', err);
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  };

  const importPlaylist = async () => {
    if (!supabaseUrl) {
      setError('Configuração do Supabase não encontrada');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${supabaseUrl}/functions/v1/import-iptv-playlist`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          playlistUrl: 'http://rmjconcept.com/lista2.m3u'
        })
      });

      if (!response.ok) {
        throw new Error(`Erro ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      
      if (data.success) {
        alert(`✅ ${data.message}\n\nTotal: ${data.total} canais\n\nCategorias:\n${Object.entries(data.categories).map(([cat, count]) => `• ${cat}: ${count}`).join('\n')}`);
        await loadChannels();
      } else {
        throw new Error(data.error || 'Erro ao importar playlist');
      }
    } catch (err) {
      console.error('Erro ao importar playlist:', err);
      setError(err instanceof Error ? err.message : 'Erro ao importar playlist');
      alert(`❌ Erro: ${err instanceof Error ? err.message : 'Erro desconhecido'}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadChannels();
  }, [category, searchTerm]);

  const handleChannelClick = (channel: IPTVChannel) => {
    setSelectedChannel(channel);
  };

  const closePlayer = () => {
    setSelectedChannel(null);
  };

  const getCategoryName = (cat: string) => {
    const names = {
      'movies': 'Filmes',
      'series': 'Séries',
      'sports': 'Esportes',
      'kids': 'Infantil',
      'news': 'Notícias',
      'geral': 'Geral',
      'all': 'Todos'
    };
    return names[cat] || cat;
  };

  if (loading && !hasLoaded) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-red-500 border-t-transparent mb-4"></div>
        <p className="text-white text-lg">Carregando lista IPTV...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">
            {title} {category !== 'all' && `- ${getCategoryName(category)}`}
          </h1>
          {channels.length > 0 && (
            <p className="text-gray-400">
              {channels.length} canais disponíveis
            </p>
          )}
        </div>
        
        {!hasLoaded && (
          <button
            onClick={importPlaylist}
            disabled={loading}
            className="bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2 mt-4 sm:mt-0"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                Importando...
              </>
            ) : (
              <>
                <i className="ri-download-line"></i>
                Importar Lista IPTV
              </>
            )}
          </button>
        )}
      </div>

      {/* Mensagem de erro */}
      {error && (
        <div className="bg-red-900/20 border border-red-500 rounded-lg p-4 mb-6">
          <div className="flex items-center gap-3">
            <i className="ri-error-warning-line text-red-500 text-xl"></i>
            <div>
              <h3 className="text-red-400 font-semibold">Erro</h3>
              <p className="text-red-300">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Grid de canais */}
      {channels.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {channels.map((channel) => (
            <div
              key={`${channel.id}-${channel.channel_id}`}
              onClick={() => handleChannelClick(channel)}
              className="bg-gray-800 rounded-lg overflow-hidden hover:bg-gray-700 transition-all cursor-pointer group hover:scale-105 transform"
            >
              {/* Imagem/Logo */}
              <div className="aspect-video bg-gray-900 relative overflow-hidden">
                {channel.logo ? (
                  <img
                    src={channel.logo}
                    alt={channel.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(channel.title.substring(0, 2))}&background=DC2626&color=fff&size=200`;
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gray-900">
                    <i className="ri-tv-line text-4xl text-gray-600"></i>
                  </div>
                )}
                
                {/* Overlay de play */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-all flex items-center justify-center">
                  <i className="ri-play-circle-fill text-4xl text-white opacity-0 group-hover:opacity-100 transition-opacity"></i>
                </div>
              </div>

              {/* Informações */}
              <div className="p-3">
                <h3 className="text-white font-semibold text-sm truncate mb-1">
                  {channel.title}
                </h3>
                <p className="text-gray-400 text-xs truncate">
                  {channel.group_title}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : !loading && hasLoaded && (
        <div className="text-center py-12">
          <i className="ri-tv-line text-6xl text-gray-600 mb-4"></i>
          <h3 className="text-xl font-semibold text-white mb-2">
            Nenhum canal encontrado
          </h3>
          <p className="text-gray-400 mb-6">
            {searchTerm 
              ? `Nenhum resultado para "${searchTerm}"`
              : 'Não há canais disponíveis nesta categoria'
            }
          </p>
        </div>
      )}

      {/* Player em tela cheia */}
      {selectedChannel && (
        <IPTVPlayer
          url={selectedChannel.url}
          title={selectedChannel.title}
          poster={selectedChannel.logo}
          onClose={closePlayer}
        />
      )}
    </div>
  );
};