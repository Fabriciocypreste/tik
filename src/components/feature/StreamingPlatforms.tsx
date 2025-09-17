
import { useState } from 'react';

interface Platform {
  name: string;
  logo: string;
  subscribers: string;
  content: string;
}

interface StreamingPlatformsProps {
  platforms?: Platform[];
}

export default function StreamingPlatforms({ platforms = [] }: StreamingPlatformsProps) {
  const [hoveredPlatform, setHoveredPlatform] = useState<string | null>(null);

  // Plataformas padrão caso não sejam fornecidas
  const defaultPlatforms: Platform[] = [
    {
      name: 'Netflix',
      logo: 'https://logos-world.net/wp-content/uploads/2020/04/Netflix-Logo.png',
      subscribers: '230M+',
      content: 'Filmes e Séries Originais'
    },
    {
      name: 'HBO Max',
      logo: 'https://logos-world.net/wp-content/uploads/2022/01/HBO-Max-Logo.png',
      subscribers: '95M+',
      content: 'Conteúdo Premium'
    },
    {
      name: 'Prime Video',
      logo: 'https://logos-world.net/wp-content/uploads/2021/08/Amazon-Prime-Video-Logo.png',
      subscribers: '175M+',
      content: 'Amazon Originals'
    },
    {
      name: 'Disney+',
      logo: 'https://logos-world.net/wp-content/uploads/2022/01/Disney-Plus-Logo.png',
      subscribers: '150M+',
      content: 'Disney, Marvel, Star Wars'
    },
    {
      name: 'Globoplay',
      logo: 'https://logoeps.com/wp-content/uploads/2013/03/globo-vector-logo.png',
      subscribers: '25M+',
      content: 'Conteúdo Nacional'
    },
    {
      name: 'Apple TV+',
      logo: 'https://logos-world.net/wp-content/uploads/2021/08/Apple-TV-Logo.png',
      subscribers: '40M+',
      content: 'Apple Originals'
    },
    {
      name: 'Paramount+',
      logo: 'https://logos-world.net/wp-content/uploads/2021/08/Paramount-Plus-Logo.png',
      subscribers: '60M+',
      content: 'Filmes e Esportes'
    },
    {
      name: 'YouTube Premium',
      logo: 'https://logos-world.net/wp-content/uploads/2020/04/YouTube-Logo.png',
      subscribers: '80M+',
      content: 'Vídeos sem Anúncios'
    },
    {
      name: 'Crunchyroll',
      logo: 'https://logos-world.net/wp-content/uploads/2021/09/Crunchyroll-Logo.png',
      subscribers: '5M+',
      content: 'Anime e Mangá'
    },
    {
      name: 'Pluto TV',
      logo: 'https://logos-world.net/wp-content/uploads/2021/08/Pluto-TV-Logo.png',
      subscribers: '68M+',
      content: 'TV Gratuita'
    }
  ];

  const displayPlatforms = platforms.length > 0 ? platforms : defaultPlatforms;

  return (
    <div className="px-6 py-20 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Header Premium Modernizado */}
      <div className="text-center mb-16">
        <div className="relative inline-flex items-center justify-center w-20 h-20 mb-8">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 rounded-full animate-pulse opacity-75"></div>
          <div className="relative bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 rounded-full w-16 h-16 flex items-center justify-center shadow-2xl">
            <i className="ri-global-line text-2xl text-white"></i>
          </div>
        </div>
        
        <h2 className="text-4xl md:text-5xl font-black text-white mb-6 leading-tight">
          <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Plataformas Premium
          </span>
        </h2>
        
        <p className="text-xl text-gray-300 max-w-3xl mx-auto mb-4 leading-relaxed">
          Acesse os melhores conteúdos das principais plataformas de streaming mundial
        </p>
        <p className="text-lg text-gray-400 max-w-2xl mx-auto">
          Mais de <span className="text-purple-400 font-bold">1 bilhão</span> de assinantes ao redor do mundo
        </p>
      </div>

      {/* Grid de Plataformas Premium */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-5 gap-6 max-w-7xl mx-auto">
        {displayPlatforms.map((platform, index) => (
          <div
            key={platform.name}
            className="group relative cursor-pointer transition-all duration-500 transform hover:scale-110 hover:z-20"
            onMouseEnter={() => setHoveredPlatform(platform.name)}
            onMouseLeave={() => setHoveredPlatform(null)}
          >
            {/* Card Principal Premium */}
            <div className={`relative overflow-hidden rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-500 border-2 ${
              hoveredPlatform === platform.name 
                ? 'border-purple-500/50 bg-gradient-to-br from-slate-800/90 to-slate-900/90' 
                : 'border-slate-700/30 bg-gradient-to-br from-slate-900/50 to-slate-800/50'
            } backdrop-blur-sm`}>
              
              {/* Logo Container Premium */}
              <div className="aspect-square p-6 flex items-center justify-center bg-gradient-to-br from-slate-800/30 to-slate-900/30">
                <div className="w-full h-full flex items-center justify-center">
                  <img
                    src={platform.logo}
                    alt={platform.name}
                    className="max-w-full max-h-full object-contain transition-all duration-500 group-hover:scale-110 filter drop-shadow-xl"
                    style={{ maxHeight: '60px' }}
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      const fallback = target.nextElementSibling as HTMLElement;
                      if (fallback) fallback.style.display = 'flex';
                    }}
                  />
                  <div className="bg-gradient-to-r from-blue-600 to-purple-600 w-16 h-16 rounded-xl items-center justify-center hidden shadow-xl">
                    <i className="ri-play-circle-line text-white text-2xl"></i>
                  </div>
                </div>
              </div>

              {/* Informações da Plataforma Premium */}
              <div className="p-5 bg-gradient-to-t from-black/80 to-transparent">
                <h3 className="text-white font-black text-sm mb-2 text-center line-clamp-1">
                  {platform.name}
                </h3>
                
                <div className="space-y-2">
                  {/* Subscribers Badge Premium */}
                  <div className="flex justify-center">
                    <span className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-3 py-1 rounded-full text-xs font-black shadow-lg">
                      {platform.subscribers}
                    </span>
                  </div>
                  
                  {/* Content Type Premium */}
                  <div className="text-center">
                    <span className="text-gray-300 text-xs font-medium line-clamp-2 leading-relaxed">
                      {platform.content}
                    </span>
                  </div>
                </div>

                {/* Botão de Acesso Premium - Apenas no Hover */}
                <div className={`mt-4 transition-all duration-500 ${
                  hoveredPlatform === platform.name ? 'opacity-100 transform translate-y-0' : 'opacity-0 transform translate-y-2'
                }`}>
                  <button className="w-full bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white py-2 px-4 rounded-xl text-xs font-black hover:from-purple-600 hover:via-pink-600 hover:to-red-600 transition-all duration-300 transform hover:scale-105 shadow-xl whitespace-nowrap">
                    <i className="ri-external-link-line mr-2"></i>
                    Acessar
                  </button>
                </div>
              </div>

              {/* Badge de Popularidade Premium */}
              {index < 3 && (
                <div className="absolute top-3 right-3">
                  <div className={`text-white px-2 py-1 rounded-full text-xs font-black shadow-lg ${
                    index === 0 ? 'bg-gradient-to-r from-yellow-500 to-orange-500 animate-pulse' :
                    index === 1 ? 'bg-gradient-to-r from-gray-400 to-gray-500' :
                    'bg-gradient-to-r from-orange-600 to-red-600'
                  }`}>
                    {index === 0 ? '🏆' : index === 1 ? '🥈' : '🥉'}
                  </div>
                </div>
              )}

              {/* Badge de Qualidade Premium */}
              <div className="absolute top-3 left-3">
                <span className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-2 py-1 rounded-full text-xs font-black shadow-lg">
                  4K
                </span>
              </div>

              {/* Efeito de Brilho Premium no Hover */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-700 bg-gradient-to-br from-white via-transparent to-transparent pointer-events-none rounded-2xl"></div>
              
              {/* Borda de Hover Premium */}
              <div className="absolute inset-0 rounded-2xl border-2 border-transparent group-hover:border-gradient-to-r group-hover:from-blue-500 group-hover:to-purple-500 transition-all duration-500 pointer-events-none"></div>
            </div>

            {/* Nome da Plataforma Compacto */}
            <div className="mt-3 text-center">
              <h4 className="text-white font-bold text-sm mb-1">{platform.name}</h4>
              <div className="flex items-center justify-center space-x-2 text-xs text-gray-400">
                <i className="ri-user-line text-green-400"></i>
                <span className="font-semibold">{platform.subscribers}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Estatísticas Premium */}
      <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
        <div className="text-center bg-gradient-to-br from-blue-600/20 to-purple-600/20 rounded-2xl p-6 border border-blue-500/30 backdrop-blur-sm shadow-xl">
          <div className="text-3xl font-black text-white mb-2">{displayPlatforms.length}</div>
          <div className="text-sm text-gray-300 font-semibold">Plataformas</div>
        </div>
        <div className="text-center bg-gradient-to-br from-purple-600/20 to-pink-600/20 rounded-2xl p-6 border border-purple-500/30 backdrop-blur-sm shadow-xl">
          <div className="text-3xl font-black text-white mb-2">∞</div>
          <div className="text-sm text-gray-300 font-semibold">Conteúdos</div>
        </div>
        <div className="text-center bg-gradient-to-br from-green-600/20 to-emerald-600/20 rounded-2xl p-6 border border-green-500/30 backdrop-blur-sm shadow-xl">
          <div className="text-3xl font-black text-white mb-2">200+</div>
          <div className="text-sm text-gray-300 font-semibold">Países</div>
        </div>
        <div className="text-center bg-gradient-to-br from-red-600/20 to-orange-600/20 rounded-2xl p-6 border border-red-500/30 backdrop-blur-sm shadow-xl">
          <div className="text-3xl font-black text-white mb-2">24/7</div>
          <div className="text-sm text-gray-300 font-semibold">Disponível</div>
        </div>
      </div>

      {/* CTA Premium */}
      <div className="text-center mt-16">
        <button className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:from-purple-600 hover:via-pink-600 hover:to-red-600 text-white px-10 py-4 rounded-2xl text-lg font-black transition-all duration-300 transform hover:scale-105 shadow-2xl hover:shadow-purple-500/30 whitespace-nowrap">
          <i className="ri-rocket-line mr-3"></i>
          Explorar Todas as Plataformas
        </button>
      </div>
    </div>
  );
}
