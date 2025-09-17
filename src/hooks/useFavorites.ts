import { useState, useEffect, useCallback } from 'react';
import { Channel } from '../types/iptv';

const FAVORITES_KEY = 'iptv-favorites';

export function useFavorites() {
  const [favorites, setFavorites] = useState<Channel[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Carregar favoritos do localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(FAVORITES_KEY);
      if (stored) {
        const parsedFavorites = JSON.parse(stored);
        if (Array.isArray(parsedFavorites)) {
          setFavorites(parsedFavorites);
        }
      }
    } catch (error) {
      console.error('Erro ao carregar favoritos:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Salvar favoritos no localStorage
  const saveFavorites = useCallback((newFavorites: Channel[]) => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(newFavorites));
      setFavorites(newFavorites);
    } catch (error) {
      console.error('Erro ao salvar favoritos:', error);
    }
  }, []);

  // Adicionar aos favoritos
  const addToFavorites = useCallback((channel: Channel) => {
    const newFavorites = [...favorites, { ...channel, favoriteDate: new Date().toISOString() }];
    saveFavorites(newFavorites);
  }, [favorites, saveFavorites]);

  // Remover dos favoritos
  const removeFromFavorites = useCallback((channelId: string) => {
    const newFavorites = favorites.filter(fav => fav.id !== channelId);
    saveFavorites(newFavorites);
  }, [favorites, saveFavorites]);

  // Verificar se está nos favoritos
  const isFavorite = useCallback((channelId: string) => {
    return favorites.some(fav => fav.id === channelId);
  }, [favorites]);

  // Toggle favorito
  const toggleFavorite = useCallback((channel: Channel) => {
    if (isFavorite(channel.id)) {
      removeFromFavorites(channel.id);
    } else {
      addToFavorites(channel);
    }
  }, [isFavorite, addToFavorites, removeFromFavorites]);

  // Limpar todos os favoritos
  const clearFavorites = useCallback(() => {
    saveFavorites([]);
  }, [saveFavorites]);

  // Exportar favoritos
  const exportFavorites = useCallback(() => {
    const m3uContent = generateM3UFromChannels(favorites);
    const blob = new Blob([m3uContent], { type: 'audio/x-mpegurl' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `favoritos-${new Date().toISOString().split('T')[0]}.m3u`;
    a.click();
    
    URL.revokeObjectURL(url);
  }, [favorites]);

  return {
    favorites,
    isLoading,
    addToFavorites,
    removeFromFavorites,
    isFavorite,
    toggleFavorite,
    clearFavorites,
    exportFavorites,
    favoritesCount: favorites.length
  };
}

// Função para gerar M3U a partir dos canais favoritos
function generateM3UFromChannels(channels: Channel[]): string {
  const lines = ['#EXTM3U'];
  
  channels.forEach(channel => {
    const extinf = `#EXTINF:-1 tvg-id="${channel.tvgId || ''}" tvg-logo="${channel.logo}" group-title="${channel.category}",${channel.name}`;
    lines.push(extinf);
    lines.push(channel.url);
  });
  
  return lines.join('\n');
}