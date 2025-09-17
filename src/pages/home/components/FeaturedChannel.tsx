
import { useState } from 'react';
import { Channel } from '../../../types/iptv';

interface FeaturedChannelProps {
  channel: Channel;
  onPlay: (channel: Channel) => void;
  onInfo: (channel: Channel) => void;
}

export default function FeaturedChannel({ channel, onPlay, onInfo }: FeaturedChannelProps) {
  const [isMuted, setIsMuted] = useState(true);

  return (
    <div 
      className="relative h-screen bg-black overflow-hidden"
      style={{
        backgroundImage: `linear-gradient(to right, rgba(0,0,0,0.6), transparent 50%), url('https://readdy.ai/api/search-image?query=la%20casa%20de%20papel%20money%20heist%20red%20mask%20character%20dramatic%20lighting%20cinematic%20scene%2C%20netflix%20original%20series%20style%2C%20high%20quality%20production%20still&width=1920&height=1080&seq=featured-hero&orientation=landscape')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }}
    >
      <div className="absolute inset-0 bg-gradient-to-r from-black via-transparent to-transparent"></div>
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black to-transparent"></div>
      
      <div className="relative h-full flex items-center">
        <div className="max-w-2xl px-16 space-y-6">
          {/* Netflix Original Badge */}
          <div className="flex items-center space-x-2 mb-4">
            <div className="text-red-600 font-bold text-sm">NETFLIX</div>
            <div className="text-gray-300 text-sm">SÉRIE ORIGINAL</div>
          </div>
          
          <div className="space-y-4">
            <img 
              src="https://readdy.ai/api/search-image?query=la%20casa%20de%20papel%20netflix%20logo%20title%20text%20red%20background%2C%20official%20series%20branding&width=400&height=200&seq=title-logo&orientation=landscape"
              alt="La Casa de Papel"
              className="h-24 object-contain"
            />
            
            <div className="flex items-center space-x-4 text-sm text-white">
              <span className="bg-red-600 px-2 py-1 text-xs font-bold">97% relevante</span>
              <span>2021</span>
              <span className="border border-gray-400 px-1 text-xs">16</span>
              <span>5 temporadas</span>
              <span className="border border-gray-400 px-1 text-xs">HD</span>
            </div>
            
            <p className="text-white text-lg leading-relaxed max-w-xl">
              Oito ladrões fazem reféns e se trancam na Casa da Moeda Real da Espanha, 
              enquanto um gênio do crime manipula a polícia para executar seu plano.
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => onPlay(channel)}
              className="bg-white text-black px-8 py-3 rounded font-bold hover:bg-gray-200 transition-colors cursor-pointer whitespace-nowrap flex items-center"
            >
              <i className="ri-play-fill text-xl mr-2"></i>
              Assistir
            </button>
            
            <button 
              onClick={() => onInfo(channel)}
              className="bg-gray-600/70 text-white px-8 py-3 rounded font-bold hover:bg-gray-600 transition-colors cursor-pointer whitespace-nowrap flex items-center"
            >
              <i className="ri-information-line text-xl mr-2"></i>
              Mais informações
            </button>
          </div>
        </div>

        {/* Audio Controls */}
        <div className="absolute bottom-24 right-16">
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="w-12 h-12 border-2 border-white rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-colors cursor-pointer"
          >
            <i className={`text-xl ${isMuted ? 'ri-volume-mute-line' : 'ri-volume-up-line'}`}></i>
          </button>
        </div>

        {/* Age Rating */}
        <div className="absolute bottom-24 right-32">
          <div className="bg-gray-800/80 px-3 py-2 rounded">
            <div className="text-white text-xs font-bold">16</div>
          </div>
        </div>
      </div>
    </div>
  );
}
