
import { useState } from 'react';
import ChannelCard from '../../../components/feature/ChannelCard';

interface Channel {
  id: string;
  name: string;
  url: string;
  logo?: string;
  category: string;
  rating?: number;
  year?: number;
  genre?: string[];
  description?: string;
  duration?: string;
  quality?: string;
  release?: string;
}

interface CategorySectionProps {
  title: string;
  channels: Channel[];
  onChannelClick: (channel: Channel) => void;
  onToggleFavorite: (channelId: string) => void;
  favorites: string[];
  backgroundGradient?: string;
}

export default function CategorySection({
  title,
  channels = [], // Valor padrão para evitar undefined
  onChannelClick,
  onToggleFavorite,
  favorites = [], // Valor padrão para evitar undefined
  backgroundGradient = 'from-blue-600/10 via-purple-600/10 to-indigo-700/10'
}: CategorySectionProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const cardsPerView = 6;
  
  // Verificação de segurança antes de acessar .length
  const safeChannels = Array.isArray(channels) ? channels : [];
  const maxIndex = Math.max(0, safeChannels.length - cardsPerView);

  const nextSlide = () => {
    setCurrentIndex(prev => Math.min(prev + 1, maxIndex));
  };

  const prevSlide = () => {
    setCurrentIndex(prev => Math.max(prev - 1, 0));
  };

  // Verificação de segurança antes de renderizar
  if (!safeChannels || safeChannels.length === 0) return null;

  return (
    <div className="mb-16">
      {/* Background com efeito separador */}
      <div className={`bg-gradient-to-r ${backgroundGradient} p-8 rounded-2xl border border-white/10 relative overflow-hidden`}>
        {/* Efeito de brilho sutil */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/1 to-transparent opacity-100"></div>
        
        <div className="relative z-10">
          {/* Header da seção */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">{title}</h2>
              <p className="text-gray-300 text-sm">{safeChannels.length} títulos disponíveis</p>
            </div>
            
            {/* Controles de navegação */}
            {safeChannels.length > cardsPerView && (
              <div className="flex items-center space-x-2">
                <button
                  onClick={prevSlide}
                  disabled={currentIndex === 0}
                  className="bg-white/10 hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed text-white p-2 rounded-full transition-all duration-300 backdrop-blur-sm border border-white/20"
                >
                  <i className="ri-arrow-left-line text-lg"></i>
                </button>
                <button
                  onClick={nextSlide}
                  disabled={currentIndex >= maxIndex}
                  className="bg-white/10 hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed text-white p-2 rounded-full transition-all duration-300 backdrop-blur-sm border border-white/20"
                >
                  <i className="ri-arrow-right-line text-lg"></i>
                </button>
              </div>
            )}
          </div>

          {/* Grid de cards com espaçamento melhorado */}
          <div className="relative overflow-hidden">
            <div 
              className="flex transition-transform duration-500 ease-in-out gap-6"
              style={{ 
                transform: `translateX(-${currentIndex * (100 / cardsPerView)}%)`,
                width: `${Math.ceil(safeChannels.length / cardsPerView) * 100}%`
              }}
            >
              {safeChannels.map((channel) => (
                <div key={channel.id} className="flex-shrink-0" style={{ width: `${100 / safeChannels.length}%` }}>
                  <ChannelCard
                    channel={channel}
                    onClick={() => onChannelClick(channel)}
                    onToggleFavorite={() => onToggleFavorite(channel.id)}
                    isFavorite={favorites.includes(channel.id)}
                    showReleaseDate={true}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Indicadores de página */}
          {safeChannels.length > cardsPerView && (
            <div className="flex justify-center mt-6 space-x-2">
              {Array.from({ length: maxIndex + 1 }, (_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentIndex(i)}
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${
                    currentIndex === i 
                      ? 'bg-white w-8' 
                      : 'bg-white/30 hover:bg-white/50'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
