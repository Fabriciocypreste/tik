
import { useState } from 'react';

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

interface ChannelCardProps {
  channel: Channel;
  onClick: () => void;
  onToggleFavorite: () => void;
  isFavorite: boolean;
  showReleaseDate?: boolean;
}

export default function ChannelCard({
  channel,
  onClick,
  onToggleFavorite,
  isFavorite,
  showReleaseDate = false
}: ChannelCardProps) {
  const [imageError, setImageError] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const handleImageError = () => {
    setImageError(true);
  };

  const getGenreColor = (genre: string) => {
    const colors = {
      'Ação': 'bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500',
      'Comédia': 'bg-gradient-to-r from-yellow-500 via-orange-500 to-red-500',
      'Drama': 'bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500',
      'Terror': 'bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500',
      'Romance': 'bg-gradient-to-r from-pink-500 via-rose-500 to-red-500',
      'Aventura': 'bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500',
      'Ficção Científica': 'bg-gradient-to-r from-indigo-500 via-purple-500 to-blue-500',
      'Documentário': 'bg-gradient-to-r from-gray-500 via-slate-500 to-zinc-500',
      'Anime': 'bg-gradient-to-r from-orange-500 via-red-500 to-pink-500',
      'Nacional': 'bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500'
    };
    return colors[genre as keyof typeof colors] || 'bg-gradient-to-r from-gray-500 via-slate-500 to-zinc-500';
  };

  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<i key={i} className="ri-star-fill text-yellow-400 drop-shadow-lg"></i>);
    }

    if (hasHalfStar) {
      stars.push(<i key="half" className="ri-star-half-fill text-yellow-400 drop-shadow-lg"></i>);
    }

    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<i key={`empty-${i}`} className="ri-star-line text-gray-400"></i>);
    }

    return stars;
  };

  return (
    <div 
      className="group relative cursor-pointer transition-all duration-500 transform hover:scale-110 hover:z-30"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
    >
      {/* Card Principal Premium */}
      <div className="relative w-full aspect-[2/3] rounded-2xl overflow-hidden shadow-2xl hover:shadow-3xl transition-all duration-500 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 border border-slate-700/50 hover:border-purple-500/50">
        {/* Imagem/Logo */}
        {!imageError && channel.logo ? (
          <img
            src={channel.logo}
            alt={channel.name}
            className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-125"
            loading="lazy"
            onError={handleImageError}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-slate-800 via-slate-900 to-slate-800 flex items-center justify-center">
            <div className="text-center p-6">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-full mb-4 shadow-xl">
                <i className="ri-tv-line text-2xl text-white"></i>
              </div>
              <p className="text-white text-sm font-bold text-center leading-tight px-3">{channel.name}</p>
            </div>
          </div>
        )}

        {/* Overlay Premium com gradiente avançado */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500">
          {/* Informações na parte inferior */}
          <div className="absolute bottom-0 left-0 right-0 p-5">
            <h3 className="text-white font-black text-sm mb-3 line-clamp-2 drop-shadow-xl leading-tight">
              {channel.name}
            </h3>
            
            {/* Rating Premium com design aprimorado */}
            {channel.rating && (
              <div className="flex items-center space-x-3 mb-4">
                <div className="flex space-x-1 text-sm">
                  {renderStars(channel.rating)}
                </div>
                <span className="text-white text-sm font-black bg-gradient-to-r from-yellow-500 to-orange-500 px-3 py-1 rounded-full shadow-lg">
                  {channel.rating.toFixed(1)}
                </span>
              </div>
            )}

            {/* Informações de mídia premium */}
            <div className="flex items-center flex-wrap gap-2 text-xs mb-4">
              {channel.year && (
                <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white px-3 py-1.5 rounded-full font-black shadow-lg">
                  {channel.year}
                </span>
              )}
              {channel.duration && (
                <span className="bg-black/70 text-white px-3 py-1.5 rounded-full font-bold backdrop-blur-sm border border-white/20 shadow-lg">
                  {channel.duration}
                </span>
              )}
              {channel.quality && (
                <span className={`text-white px-3 py-1.5 rounded-full font-black text-xs shadow-lg animate-pulse ${
                  channel.quality === '8K' ? 'bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600' :
                  channel.quality === '4K' ? 'bg-gradient-to-r from-blue-600 via-cyan-600 to-teal-600' :
                  'bg-gradient-to-r from-green-600 via-emerald-600 to-lime-600'
                }`}>
                  {channel.quality}
                </span>
              )}
            </div>

            {/* Data de Lançamento Premium */}
            {showReleaseDate && channel.release && (
              <div className="text-xs text-yellow-400 mb-4 flex items-center">
                <i className="ri-calendar-line mr-2"></i>
                <span className="bg-gradient-to-r from-yellow-500/30 to-orange-500/30 px-3 py-1.5 rounded-full backdrop-blur-sm border border-yellow-400/30 font-bold">
                  {channel.release}
                </span>
              </div>
            )}

            {/* Gêneros Premium com design melhorado */}
            {channel.genre && channel.genre.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {channel.genre.slice(0, 2).map((genre, index) => (
                  <span
                    key={index}
                    className={`${getGenreColor(genre)} text-white px-3 py-1.5 rounded-full text-xs font-black shadow-xl border border-white/20`}
                  >
                    {genre}
                  </span>
                ))}
                {channel.genre.length > 2 && (
                  <span className="bg-gradient-to-r from-gray-600 via-slate-600 to-gray-700 text-white px-3 py-1.5 rounded-full text-xs font-black shadow-xl border border-white/20">
                    +{channel.genre.length - 2}
                  </span>
                )}
              </div>
            )}

            {/* Descrição Premium */}
            {channel.description && (
              <p className="text-gray-300 text-xs line-clamp-3 mb-5 leading-relaxed font-medium">
                {channel.description}
              </p>
            )}

            {/* Botões de ação premium redesenhados */}
            <div className="flex items-center justify-between">
              <button
                className="bg-gradient-to-r from-white via-gray-100 to-white text-black px-5 py-2.5 rounded-xl text-xs font-black hover:from-gray-100 hover:via-white hover:to-gray-100 transition-all duration-300 whitespace-nowrap flex items-center space-x-2 shadow-xl hover:shadow-2xl transform hover:scale-105 border border-gray-200"
                onClick={(e) => {
                  e.stopPropagation();
                  onClick();
                }}
              >
                <i className="ri-play-fill text-base"></i>
                <span>Assistir</span>
              </button>

              <div className="flex items-center space-x-3">
                {/* Botão Adicionar Premium */}
                <button
                  className="p-2.5 rounded-xl bg-black/60 text-white hover:bg-gradient-to-r hover:from-blue-600 hover:to-purple-600 backdrop-blur-sm transition-all duration-300 transform hover:scale-110 shadow-xl border border-white/20"
                  onClick={(e) => {
                    e.stopPropagation();
                    // Adicionar à lista
                  }}
                >
                  <i className="ri-add-line text-sm"></i>
                </button>

                {/* Botão Favorito Premium */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFavorite();
                  }}
                  className={`p-2.5 rounded-xl transition-all duration-300 transform hover:scale-110 shadow-xl border ${
                    isFavorite
                      ? 'bg-gradient-to-r from-red-600 via-pink-600 to-rose-600 text-white border-red-400/50 animate-pulse'
                      : 'bg-black/60 text-white hover:bg-gradient-to-r hover:from-red-600 hover:to-pink-600 backdrop-blur-sm border-white/20'
                  }`}
                >
                  <i className={`text-sm ${isFavorite ? 'ri-heart-fill' : 'ri-heart-line'}`}></i>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Badge de categoria premium no canto superior esquerdo */}
        <div className="absolute top-4 left-4">
          <span className="bg-gradient-to-r from-black/80 via-black/70 to-black/80 text-white px-4 py-2 rounded-xl text-xs font-black backdrop-blur-sm border border-white/30 shadow-xl">
            {channel.category}
          </span>
        </div>

        {/* Indicador de favorito premium no canto superior direito */}
        {isFavorite && (
          <div className="absolute top-4 right-4">
            <div className="bg-gradient-to-r from-red-600 via-pink-600 to-rose-600 text-white p-2.5 rounded-xl shadow-xl animate-pulse border border-red-400/50">
              <i className="ri-heart-fill text-sm"></i>
            </div>
          </div>
        )}

        {/* Indicador de qualidade premium sempre visível */}
        {channel.quality && (
          <div className="absolute bottom-4 right-4 opacity-95">
            <span className={`text-white px-3 py-1.5 rounded-xl text-xs font-black shadow-xl border border-white/30 ${
              channel.quality === '8K' ? 'bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 animate-pulse' :
              channel.quality === '4K' ? 'bg-gradient-to-r from-blue-600 via-cyan-600 to-teal-600' :
              'bg-gradient-to-r from-green-600 via-emerald-600 to-lime-600'
            }`}>
              {channel.quality}
            </span>
          </div>
        )}

        {/* Efeito de brilho premium no hover */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-30 transition-opacity duration-700 bg-gradient-to-br from-white via-transparent to-transparent pointer-events-none"></div>
        
        {/* Borda de hover premium */}
        <div className="absolute inset-0 rounded-2xl border-2 border-transparent group-hover:border-purple-500/50 transition-all duration-500 pointer-events-none"></div>
      </div>

      {/* Informações compactas premium quando não está em hover */}
      {!isHovered && (
        <div className="mt-4">
          <h3 className="text-white font-bold text-sm mb-2 line-clamp-2 leading-tight">
            {channel.name}
          </h3>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3 text-xs text-gray-400">
              {channel.year && (
                <span className="bg-gradient-to-r from-slate-700 to-slate-800 px-2 py-1 rounded-lg font-semibold">
                  {channel.year}
                </span>
              )}
              {channel.rating && (
                <div className="flex items-center space-x-1">
                  <i className="ri-star-fill text-yellow-400 text-sm"></i>
                  <span className="font-bold text-white">{channel.rating.toFixed(1)}</span>
                </div>
              )}
            </div>
            {showReleaseDate && channel.release && (
              <span className="text-xs text-yellow-400 font-bold bg-yellow-400/20 px-2 py-1 rounded-lg">
                {channel.release}
              </span>
            )}
          </div>
          
          {/* Indicador de qualidade compacto */}
          {channel.quality && (
            <div className="mt-2">
              <span className={`text-white px-2 py-1 rounded-lg text-xs font-bold ${
                channel.quality === '8K' ? 'bg-gradient-to-r from-indigo-600 to-purple-600' :
                channel.quality === '4K' ? 'bg-gradient-to-r from-blue-600 to-cyan-600' :
                'bg-gradient-to-r from-green-600 to-emerald-600'
              }`}>
                {channel.quality}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
