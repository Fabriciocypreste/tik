
import React, { useState, useRef, useEffect } from 'react';
import MobileNavigation from '../../components/feature/MobileNavigation';
import MobileSearch from './MobileSearch';

interface Channel {
  id: string;
  name: string;
  logo: string;
  category: string;
  url: string;
  isLive?: boolean;
}

interface MobileHomeProps {
  channels: Channel[];
}

export const MobileHome: React.FC<MobileHomeProps> = ({ channels }) => {
  const [searchVisible, setSearchVisible] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [isScrolled, setIsScrolled] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const categories = ['Todos', 'Séries', 'Filmes', 'Minha Lista'];

  const filteredChannels = selectedCategory === 'Todos' 
    ? channels 
    : channels.filter(channel => channel.category === selectedCategory);

  useEffect(() => {
    const handleScroll = () => {
      if (scrollRef.current) {
        setIsScrolled(scrollRef.current.scrollTop > 0);
      }
    };

    const scrollElement = scrollRef.current;
    if (scrollElement) {
      scrollElement.addEventListener('scroll', handleScroll);
      return () => scrollElement.removeEventListener('scroll', handleScroll);
    }
  }, []);

  const handleChannelSelect = (channel: Channel) => {
    console.log('Selected channel:', channel);
  };

  if (searchVisible) {
    return (
      <MobileSearch />
    );
  }

  return (
    <div className="h-screen bg-black text-white flex flex-col overflow-hidden">
      {/* Top Navigation Categories */}
      <div className="relative z-20 bg-transparent">
        <div className="flex items-center justify-between px-4 py-4">
          <div className="flex space-x-6">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`text-sm font-medium transition-colors ${
                  selectedCategory === category
                    ? 'text-white border-b-2 border-white pb-1'
                    : 'text-gray-300 hover:text-white'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto scrollbar-hide"
      >
        {/* Hero Banner - Fullscreen */}
        <div className="relative h-screen w-full -mt-16">
          <img 
            src="https://readdy.ai/api/search-image?query=Wednesday%20Addams%20Netflix%20series%20gothic%20dark%20mysterious%20academy%20Nevermore%20setting%20with%20Tim%20Burton%20style%20atmosphere%2C%20Wednesday%20character%20in%20black%20dress%20with%20braids%2C%20spooky%20supernatural%20elements%2C%20Victorian%20gothic%20architecture%2C%20dark%20moody%20lighting%20creating%20cinematic%20poster%20quality%20image%20with%20dramatic%20shadows%20and%20haunting%20atmosphere%20perfect%20for%20streaming%20platform%20banner&width=800&height=1200&seq=mobile-hero-wednesday&orientation=portrait"
            alt="Wandinha"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/30" />
          
          {/* Netflix Logo - Top Left */}
          <div className="absolute top-16 left-4">
            <img 
              src="https://readdy.ai/api/search-image?query=Netflix%20logo%20red%20N%20symbol%20streaming%20service%20brand%20logo%20clean%20minimal%20design&width=60&height=40&seq=netflix-logo&orientation=landscape"
              alt="Netflix"
              className="w-8 h-6"
            />
          </div>

          {/* Series Badge */}
          <div className="absolute top-20 left-1/2 transform -translate-x-1/2">
            <span className="bg-red-600 text-white text-xs font-bold px-3 py-1 rounded uppercase tracking-wider">
              Série
            </span>
          </div>
          
          {/* Hero Content - Bottom */}
          <div className="absolute bottom-32 left-0 right-0 text-center px-6">
            <h1 className="text-5xl font-bold mb-6 text-white tracking-wider">
              WANDINHA
            </h1>
            
            <div className="flex items-center justify-center space-x-4 mb-6 text-sm text-gray-300">
              <span>Sinistro</span>
              <span>•</span>
              <span>Gótico</span>
              <span>•</span>
              <span>Sobrenatural</span>
            </div>
            
            <div className="flex justify-center space-x-4 mb-8">
              <button className="bg-white text-black px-8 py-3 rounded-md font-bold text-base flex items-center whitespace-nowrap min-w-[120px] justify-center">
                <i className="ri-play-fill mr-2 text-xl"></i>
                Assistir
              </button>
              <button className="bg-gray-700/80 text-white px-6 py-3 rounded-md font-bold text-base flex items-center whitespace-nowrap">
                <i className="ri-information-line mr-2 text-xl"></i>
                Detalhes
              </button>
            </div>

            {/* Quick Actions */}
            <div className="flex justify-center space-x-12">
              <button className="flex flex-col items-center text-gray-300 hover:text-white transition-colors">
                <i className="ri-add-line text-2xl mb-1"></i>
                <span className="text-xs">Minha lista</span>
              </button>
              <button className="flex flex-col items-center text-gray-300 hover:text-white transition-colors">
                <i className="ri-thumb-up-line text-2xl mb-1"></i>
                <span className="text-xs">Avaliar</span>
              </button>
              <button className="flex flex-col items-center text-gray-300 hover:text-white transition-colors">
                <i className="ri-share-line text-2xl mb-1"></i>
                <span className="text-xs">Compartilhar</span>
              </button>
            </div>
          </div>
        </div>

        {/* Related Content Section */}
        <div className="px-4 py-6 bg-black">
          <div className="grid grid-cols-3 gap-3 mb-6">
            {[
              {
                title: "The Crown",
                image: "https://readdy.ai/api/search-image?query=The%20Crown%20Netflix%20series%20poster%20with%20royal%20British%20theme%2C%20Queen%20Elizabeth%20character%2C%20elegant%20palace%20setting%2C%20historical%20drama%20style&width=160&height=240&seq=crown-mobile&orientation=portrait"
              },
              {
                title: "La Casa de Papel",
                image: "https://readdy.ai/api/search-image?query=Money%20Heist%20La%20Casa%20de%20Papel%20Netflix%20series%20poster%20with%20red%20jumpsuit%20mask%20characters%2C%20bank%20heist%20theme%2C%20Spanish%20crime%20drama%20style&width=160&height=240&seq=casa-papel-mobile&orientation=portrait"
              },
              {
                title: "TRAGO",
                image: "https://readdy.ai/api/search-image?query=Brazilian%20crime%20drama%20series%20poster%20with%20urban%20setting%2C%20police%20action%20theme%2C%20dark%20gritty%20atmosphere%2C%20realistic%20cinematography&width=160&height=240&seq=trago-mobile&orientation=portrait"
              }
            ].map((item, index) => (
              <div key={index} className="relative rounded-lg overflow-hidden">
                <img 
                  src={item.image}
                  alt={item.title}
                  className="w-full h-36 object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              </div>
            ))}
          </div>

          {/* Continue Assistindo */}
          <div className="mb-8">
            <h2 className="text-xl font-bold mb-4 text-white">Continue Assistindo</h2>
            <div className="space-y-3">
              {[
                {
                  title: "The Witcher",
                  episode: "T3 E2 - Kaer Morhen",
                  progress: 75,
                  image: "https://readdy.ai/api/search-image?query=The%20Witcher%20Netflix%20series%20poster%20with%20Geralt%20character%2C%20medieval%20fantasy%20theme%2C%20magic%20and%20monsters%2C%20dark%20atmospheric%20style&width=300&height=170&seq=witcher-continue&orientation=landscape"
                },
                {
                  title: "Wednesday",
                  episode: "T1 E4 - Woe What a Night",
                  progress: 45,
                  image: "https://readdy.ai/api/search-image?query=Wednesday%20Netflix%20series%20poster%20with%20gothic%20dark%20theme%2C%20Wednesday%20Addams%20character%2C%20mysterious%20school%20setting%2C%20Tim%20Burton%20style&width=300&height=170&seq=wednesday-continue&orientation=landscape"
                }
              ].map((item, index) => (
                <div key={index} className="flex items-center space-x-3 bg-gray-900/50 rounded-lg p-3">
                  <div className="relative w-24 h-14 rounded overflow-hidden flex-shrink-0">
                    <img 
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover object-center"
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <i className="ri-play-fill text-white text-xl"></i>
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-white font-medium text-sm truncate">{item.title}</h3>
                    <p className="text-gray-400 text-xs truncate">{item.episode}</p>
                    <div className="mt-2 h-1 bg-gray-700 rounded-full">
                      <div 
                        className="h-full bg-red-600 rounded-full transition-all duration-300"
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Em Alta */}
          <div className="mb-8">
            <h2 className="text-xl font-bold mb-4 text-white">Em Alta</h2>
            <div className="grid grid-cols-3 gap-3">
              {[
                {
                  title: "Dark",
                  image: "https://readdy.ai/api/search-image?query=Dark%20Netflix%20German%20series%20poster%20with%20time%20travel%20theme%2C%20mysterious%20sci-fi%20atmosphere%2C%20dark%20moody%20lighting%2C%20complex%20storyline&width=160&height=240&seq=dark-trending&orientation=portrait"
                },
                {
                  title: "Elite",
                  image: "https://readdy.ai/api/search-image?query=Elite%20Netflix%20Spanish%20series%20poster%20with%20teen%20drama%20theme%2C%20private%20school%20setting%2C%20luxury%20lifestyle%2C%20mystery%20plot&width=160&height=240&seq=elite-trending&orientation=portrait"
                },
                {
                  title: "Ozark",
                  image: "https://readdy.ai/api/search-image?query=Ozark%20Netflix%20series%20poster%20with%20crime%20thriller%20theme%2C%20money%20laundering%20story%2C%20dark%20dramatic%20atmosphere%2C%20Missouri%20setting&width=160&height=240&seq=ozark-trending&orientation=portrait"
                },
                {
                  title: "Bridgerton",
                  image: "https://readdy.ai/api/search-image?query=Bridgerton%20Netflix%20series%20poster%20with%20period%20drama%20theme%2C%20regency%20era%20fashion%2C%20romantic%20elegant%20style%2C%20Victorian%20setting&width=160&height=240&seq=bridgerton-trending&orientation=portrait"
                },
                {
                  title: "Squid Game",
                  image: "https://readdy.ai/api/search-image?query=Squid%20Game%20Netflix%20series%20poster%20with%20Korean%20survival%20thriller%20theme%2C%20colorful%20playground%20games%2C%20dark%20psychological%20drama&width=160&height=240&seq=squid-trending&orientation=portrait"
                },
                {
                  title: "The Umbrella Academy",
                  image: "https://readdy.ai/api/search-image?query=The%20Umbrella%20Academy%20Netflix%20series%20poster%20with%20superhero%20family%20theme%2C%20quirky%20comic%20book%20style%2C%20colorful%20characters&width=160&height=240&seq=umbrella-trending&orientation=portrait"
                }
              ].map((item, index) => (
                <div key={index} className="relative rounded-lg overflow-hidden">
                  <img 
                    src={item.image}
                    alt={item.title}
                    className="w-full h-40 object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Navigation */}
      <MobileNavigation />
    </div>
  );
};
