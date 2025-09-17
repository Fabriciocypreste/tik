
import { Channel } from '../../types/iptv';
import ChannelCard from './ChannelCard';
import { useFavorites } from '../../hooks/useFavorites';

interface ChannelGridProps {
  channels: Channel[];
  onChannelClick: (channel: Channel) => void;
  title?: string;
}

export default function ChannelGrid({ channels, onChannelClick, title }: ChannelGridProps) {
  const { favorites, toggleFavorite } = useFavorites();

  if (channels.length === 0) {
    return (
      <div className="text-center py-12">
        <i className="ri-tv-line text-4xl sm:text-5xl md:text-6xl text-gray-600 mb-4"></i>
        <p className="text-gray-400 text-base sm:text-lg">Nenhum canal encontrado</p>
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16 py-6 sm:py-8">
      <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6">
        {title && (
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-white">{title}</h2>
        )}
        
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8 gap-3 sm:gap-4 md:gap-6">
          {channels.map((channel) => {
            return (
              <ChannelCard
                key={channel.id}
                channel={channel}
                onClick={() => onChannelClick(channel)}
                onToggleFavorite={() => toggleFavorite(channel)}
                isFavorite={favorites.some(fav => fav.id === channel.id)}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
