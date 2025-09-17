
import React, { useState, useRef, useEffect } from 'react';

interface HeroBannerProps {
  title: string;
  subtitle?: string;
  description: string;
  backgroundImage: string;
  videoUrl?: string;
  buttonText?: string;
  onButtonClick?: () => void;
}

const HeroBanner: React.FC<HeroBannerProps> = ({
  title,
  subtitle,
  description,
  backgroundImage,
  videoUrl,
  buttonText = "Watch Now",
  onButtonClick
}) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [showVideo, setShowVideo] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleImageLoad = () => {
    setImageLoaded(true);
    // If there's a video, show it after 2 seconds
    if (videoUrl) {
      setTimeout(() => {
        setShowVideo(true);
      }, 2000);
    }
  };

  const handleImageError = () => {
    setImageError(true);
    setImageLoaded(true);
  };

  const fallbackImage = "https://readdy.ai/api/search-image?query=dark%20cinematic%20background%20movie%20poster%20style%20dramatic%20lighting%20red%20tones%20professional&width=1920&height=1080&seq=fallback-hero&orientation=landscape";

  return (
    <div className="relative w-full min-h-screen overflow-hidden">
      {/* Full width container that starts after sidebar */}
      <div className="absolute inset-0 w-full h-full">
        {/* Background Video */}
        {videoUrl && showVideo && (
          <video
            ref={videoRef}
            className="absolute inset-0 w-full h-full object-cover object-center"
            style={{
              width: '100%',
              height: '100%',
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}
            autoPlay
            muted
            loop
            playsInline
            onError={() => setShowVideo(false)}
          >
            <source src={videoUrl} type="video/mp4" />
          </video>
        )}

        {/* Background Image */}
        <div className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ${showVideo && videoUrl ? 'opacity-30' : 'opacity-100'}`}>
          <img
            src={imageError ? fallbackImage : backgroundImage}
            alt={`${title} Background`}
            className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-1000 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
            style={{
              width: '100%',
              height: '100%',
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}
            onLoad={handleImageLoad}
            onError={handleImageError}
            loading="eager"
          />
          
          {/* Loading placeholder */}
          {!imageLoaded && (
            <div className="absolute inset-0 w-full h-full bg-gray-900 animate-pulse" />
          )}
        </div>

        {/* Gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/50 to-transparent"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
      </div>

      {/* Video Controls */}
      {videoUrl && (
        <div className="absolute top-4 sm:top-6 md:top-8 right-4 sm:right-6 md:right-8 z-20 flex gap-2">
          <button
            onClick={() => setShowVideo(!showVideo)}
            className="bg-black/50 hover:bg-black/70 text-white p-2 sm:p-3 md:p-4 rounded-full transition-all cursor-pointer"
          >
            <i className={`${showVideo ? 'ri-pause-fill' : 'ri-play-fill'} text-sm sm:text-base md:text-lg lg:text-xl`}></i>
          </button>
          <button
            onClick={() => {
              if (videoRef.current) {
                videoRef.current.muted = !videoRef.current.muted;
              }
            }}
            className="bg-black/50 hover:bg-black/70 text-white p-2 sm:p-3 md:p-4 rounded-full transition-all cursor-pointer"
          >
            <i className="ri-volume-up-line text-sm sm:text-base md:text-lg lg:text-xl"></i>
          </button>
        </div>
      )}

      {/* Banner Content */}
      <div className="relative z-10 h-full min-h-screen flex items-center">
        <div className="w-full px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16 2xl:px-20">
          {/* Small logo at top */}
          <div className="mb-3 sm:mb-4 md:mb-6">
            <div className="bg-red-600 w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 lg:w-12 lg:h-12 xl:w-14 xl:h-14 rounded flex items-center justify-center">
              <i className="ri-tv-line text-white text-sm sm:text-base md:text-lg lg:text-xl xl:text-2xl 2xl:text-3xl"></i>
            </div>
          </div>

          {/* Content */}
          <div className="max-w-4xl">
            {/* Subtitle */}
            {subtitle && (
              <p className="text-white/90 text-xs sm:text-sm md:text-base lg:text-lg xl:text-xl mb-2 font-medium">
                {subtitle}
              </p>
            )}
            
            {/* Main title */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl 2xl:text-8xl 3xl:text-9xl font-black text-white mb-4 sm:mb-6 md:mb-8 lg:mb-10 leading-tight">
              {title}
            </h1>
            
            {/* Description */}
            <p className="text-white text-sm sm:text-base md:text-lg lg:text-xl xl:text-2xl 2xl:text-3xl mb-6 sm:mb-8 md:mb-10 lg:mb-12 max-w-3xl leading-relaxed">
              {description}
            </p>
            
            {/* Action buttons */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-3 sm:space-y-0 sm:space-x-4 md:space-x-6 lg:space-x-8">
              <button 
                onClick={onButtonClick}
                className="bg-white text-black px-6 sm:px-8 md:px-10 lg:px-12 xl:px-14 2xl:px-16 py-3 sm:py-4 md:py-5 lg:py-6 xl:py-7 rounded-lg font-bold text-sm sm:text-base md:text-lg lg:text-xl xl:text-2xl hover:bg-gray-200 transition-all duration-300 cursor-pointer whitespace-nowrap flex items-center w-full sm:w-auto justify-center"
              >
                <i className="ri-play-fill mr-2 text-lg sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl"></i>
                {buttonText}
              </button>
              
              <button className="bg-gray-600/70 text-white px-6 sm:px-8 md:px-10 lg:px-12 xl:px-14 2xl:px-16 py-3 sm:py-4 md:py-5 lg:py-6 xl:py-7 rounded-lg font-bold text-sm sm:text-base md:text-lg lg:text-xl xl:text-2xl hover:bg-gray-600/90 transition-all duration-300 cursor-pointer whitespace-nowrap flex items-center w-full sm:w-auto justify-center">
                <i className="ri-information-line mr-2 text-lg sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl"></i>
                More Info
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroBanner;
