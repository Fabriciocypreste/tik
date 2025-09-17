
import { useState } from 'react';
import { Channel } from '../../types/iptv';
import { useFavorites } from '../../hooks/useFavorites';

interface ReleaseCardProps {
  channel: Channel;
  onPlay: (channel: Channel) => void;
  onSaveToList: (channel: Channel) => void;
  size?: 'small' | 'medium' | 'large';
  showDescription?: boolean;
  loading?: 'lazy' | 'eager';
}

export default function ReleaseCard({ 
  channel, 
  onPlay, 
  onSaveToList, 
  size = 'medium',
  showDescription = true,
  loading = 'lazy'
}: ReleaseCardProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const { favorites, toggleFavorite } = useFavorites();
  
  const isLiked = favorites.includes(channel.id);
  const isSaved = false; // You can implement saved lists functionality
  
  const sizeClasses = {
    small: {
      container: 'w-40',
      aspect: 'aspect-[2/3]',
      title: 'text-sm',
      description: 'text-xs',
      button: 'p-2 text-lg',
      badge: 'text-xs px-2 py-1'
    },
    medium: {
      container: 'w-48',
      aspect: 'aspect-[2/3]',
      title: 'text-base',
      description: 'text-sm',
      button: 'p-3 text-xl',
      badge: 'text-xs px-2 py-1'
    },
    large: {
      container: 'w-64',
      aspect: 'aspect-[3/4]',
      title: 'text-lg',
      description: 'text-base',
      button: 'p-4 text-2xl',
      badge: 'text-sm px-3 py-1'
    }
  };
  
  const classes = sizeClasses[size];
  
  const handleImageError = () => {
    setImageError(true);
    setImageLoaded(true);
  };
  
  const handleImageLoad = () => {
    setImageLoaded(true);
  };
  
  const getFallbackImage = () => {
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(channel.name)}&background=dc2626&color=fff&size=400`;
  };

  return (
    <div className={`${classes.container} flex-shrink-0 group cursor-pointer`}>
      <div className="relative overflow-hidden rounded-xl bg-gray-900 shadow-lg transition-all duration-300 group-hover:shadow-2xl group-hover:scale-105">
        {/* Image Container */}
        <div className={`${classes.aspect} relative overflow-hidden`}>
          {/* Loading Skeleton */}
          {!imageLoaded && (
            <div className="absolute inset-0 bg-gray-800 animate-pulse flex items-center justify-center">
              <i className="ri-image-line text-gray-600 text-2xl"></i>
            </div>
          )}
          
          {/* Main Image */}
          <img
            src={imageError ? getFallbackImage() : channel.logo}
            alt={channel.name}
            className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-110 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
            loading={loading}
            onLoad={handleImageLoad}
            onError={handleImageError}
          />
          
          {/* Overlay Gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300" />
          
          {/* Play Button Overlay */}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onPlay(channel);
              }}
              className={`bg-red-600 hover:bg-red-700 text-white rounded-full ${classes.button} shadow-2xl transform scale-0 group-hover:scale-100 transition-all duration-300 backdrop-blur-sm`}
              aria-label={`Play ${channel.name}`}
            >
              <i className="ri-play-fill"></i>
            </button>
          </div>
          
          {/* Action Buttons */}
          <div className="absolute top-3 right-3 flex flex-col space-y-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
            {/* Like Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleFavorite(channel.id);
              }}
              className="bg-black/60 hover:bg-black/80 text-white rounded-full p-2 backdrop-blur-sm transition-all duration-200 hover:scale-110"
              aria-label={isLiked ? 'Unlike' : 'Like'}
            >
              <i className={`${isLiked ? 'ri-heart-fill text-red-500' : 'ri-heart-line'} text-sm`}></i>
            </button>
            
            {/* Save to List Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onSaveToList(channel);
              }}
              className="bg-black/60 hover:bg-black/80 text-white rounded-full p-2 backdrop-blur-sm transition-all duration-200 hover:scale-110"
              aria-label={isSaved ? 'Remove from list' : 'Save to list'}
            >
              <i className={`${isSaved ? 'ri-bookmark-fill text-blue-500' : 'ri-bookmark-line'} text-sm`}></i>
            </button>
          </div>
          
          {/* Quality Badge */}
          <div className="absolute top-3 left-3">
            <div className={`bg-red-600 text-white ${classes.badge} rounded-full font-bold shadow-lg`}>
              HD
            </div>
          </div>
          
          {/* Live Badge */}
          {channel.url.includes('live') && (
            <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <div className="bg-green-600 text-white text-xs px-2 py-1 rounded-full font-bold flex items-center">
                <div className="w-2 h-2 bg-white rounded-full animate-pulse mr-1"></div>
                LIVE
              </div>
            </div>
          )}
        </div>
        
        {/* Content */}
        <div className="p-4 bg-gray-900/95 backdrop-blur-sm">
          <h3 className={`text-white font-semibold truncate mb-1 group-hover:text-red-400 transition-colors duration-300 ${classes.title}`}>
            {channel.name}
          </h3>
          
          <div className="flex items-center justify-between mb-2">
            <p className={`text-gray-400 truncate group-hover:text-gray-300 transition-colors duration-300 ${classes.description}`}>
              {channel.category}
            </p>
            
            {channel.language && (
              <span className="text-xs text-gray-500 bg-gray-800 px-2 py-1 rounded-full">
                {channel.language.substring(0, 2).toUpperCase()}
              </span>
            )}
          </div>
          
          {showDescription && channel.description && (
            <p className={`text-gray-500 line-clamp-2 group-hover:text-gray-400 transition-colors duration-300 ${classes.description}`}>
              {channel.description}
            </p>
          )}
          
          {/* Interactive Elements */}
          <div className="flex items-center justify-between mt-3 opacity-0 group-hover:opacity-100 transition-all duration-300">
            <div className="flex items-center space-x-1">
              {/* Rating Stars */}
              {[...Array(5)].map((_, i) => (
                <i 
                  key={i} 
                  className={`ri-star-${i < 4 ? 'fill' : 'line'} text-red-500 text-xs`}
                ></i>
              ))}
              <span className="text-xs text-gray-400 ml-1">4.2</span>
            </div>
            
            <div className="flex items-center space-x-2">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onPlay(channel);
                }}
                className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-full text-xs font-medium transition-colors duration-200 whitespace-nowrap"
              >
                <i className="ri-play-fill mr-1"></i>
                Play
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
