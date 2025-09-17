
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

interface Slide {
  id: number;
  type: 'image' | 'video';
  title: string;
  description: string;
  image?: string;
  video?: string;
  category: string;
  rating: number;
  year: number;
  maturityRating?: string;
  duration?: string;
}

export default function NetflixSlider() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const navigate = useNavigate();

  const slides: Slide[] = [
    {
      id: 1,
      type: 'image',
      title: 'Wandinha',
      description: 'Wandinha Addams retorna à Academia Nevermore para enfrentar novos mistérios sobrenaturais e desafios pessoais em sua jornada sombria e peculiar.',
      image: 'https://readdy.ai/api/search-image?query=Wednesday%20Addams%20Netflix%20series%20Jenna%20Ortega%20gothic%20dark%20academy%20Nevermore%20supernatural%20mystery%20dramatic%20lighting%20cinematic%20photography%20school%20setting%20with%20ravens%20and%20dark%20atmosphere&width=1920&height=1080&seq=wandinha1&orientation=landscape',
      category: 'Série • Terror • Comédia',
      rating: 8.9,
      year: 2024,
      maturityRating: '14',
      duration: '2 temporadas'
    },
    {
      id: 2,
      type: 'image',
      title: 'Two Graves',
      description: 'Um thriller psicológico intenso sobre segredos familiares e vingança que se desenrola em duas linhas temporais entrelaçadas.',
      image: 'https://readdy.ai/api/search-image?query=Two%20Graves%20psychological%20thriller%20series%20dark%20dramatic%20atmosphere%20cemetery%20graves%20mystery%20family%20secrets%20cinematic%20lighting%20professional%20poster%20quality&width=1920&height=1080&seq=twograves1&orientation=landscape',
      category: 'Série • Thriller • Drama',
      rating: 8.7,
      year: 2024,
      maturityRating: '16',
      duration: '1 temporada'
    },
    {
      id: 3,
      type: 'image',
      title: 'My Life With the Walter Boys',
      description: 'Uma jovem se muda para uma pequena cidade e vai morar com uma família de doze filhos, descobrindo amor, amizade e novos começos.',
      image: 'https://readdy.ai/api/search-image?query=My%20Life%20With%20the%20Walter%20Boys%20Netflix%20teen%20romance%20series%20young%20people%20family%20drama%20small%20town%20America%20heartwarming%20story%20beautiful%20countryside%20setting&width=1920&height=1080&seq=walterboys1&orientation=landscape',
      category: 'Série • Romance • Drama',
      rating: 8.2,
      year: 2023,
      maturityRating: '12',
      duration: '1 temporada'
    },
    {
      id: 4,
      type: 'image',
      title: 'Bon Appétit, Your Majesty',
      description: 'Uma comédia real sobre um chef que precisa impressionar a realeza com seus pratos extraordinários em um palácio cheio de intrigas.',
      image: 'https://readdy.ai/api/search-image?query=Bon%20Appetit%20Your%20Majesty%20royal%20cooking%20comedy%20series%20palace%20kitchen%20chef%20preparing%20elaborate%20dishes%20for%20royalty%20elegant%20period%20drama%20setting&width=1920&height=1080&seq=bonappetit1&orientation=landscape',
      category: 'Série • Comédia • Drama',
      rating: 8.5,
      year: 2024,
      maturityRating: '10',
      duration: '1 temporada'
    },
    {
      id: 5,
      type: 'image',
      title: 'Rivers of Fate',
      description: 'Uma épica saga sobre destinos entrelaçados ao longo de gerações, onde as decisões do passado moldam o futuro de uma família.',
      image: 'https://readdy.ai/api/search-image?query=Rivers%20of%20Fate%20epic%20family%20saga%20series%20multiple%20generations%20dramatic%20river%20landscape%20destiny%20fate%20themes%20cinematic%20lighting%20emotional%20storytelling&width=1920&height=1080&seq=riversoffate1&orientation=landscape',
      category: 'Série • Drama • Família',
      rating: 9.1,
      year: 2024,
      maturityRating: '14',
      duration: '2 temporadas'
    },
    {
      id: 6,
      type: 'image',
      title: 'Stranger Things',
      description: 'Quando um garoto desaparece, uma cidade descobre um mistério envolvendo experimentos secretos, forças sobrenaturais aterrorizantes e uma garota estranha.',
      image: 'https://readdy.ai/api/search-image?query=Stranger%20Things%20Netflix%20series%20with%20teenagers%20in%201980s%20setting%20dark%20supernatural%20atmosphere%20Hawkins%20town%20with%20Upside%20Down%20creatures%20mysterious%20lights%20retro%20aesthetic&width=1920&height=1080&seq=st4banner&orientation=landscape',
      category: 'Série • Horror • Ficção Científica',
      rating: 9.6,
      year: 2022,
      maturityRating: '16',
      duration: '4 temporadas'
    },
    {
      id: 7,
      type: 'image',
      title: 'Squid Game',
      description: 'Pessoas desesperadas por dinheiro competem em jogos infantis mortais para ganhar um prêmio milionário em uma competição sinistra.',
      image: 'https://readdy.ai/api/search-image?query=Squid%20Game%20Netflix%20Korean%20series%20deadly%20games%20pink%20guards%20masks%20green%20tracksuits%20playground%20setting%20dystopian%20thriller%20atmosphere&width=1920&height=1080&seq=squidgame1&orientation=landscape',
      category: 'Série • Thriller • Drama',
      rating: 9.4,
      year: 2021,
      maturityRating: '18',
      duration: '2 temporadas'
    },
    {
      id: 8,
      type: 'image',
      title: 'The White Lotus',
      description: 'Uma comédia dramática sombria que segue hóspedes e funcionários de um resort de luxo tropical durante uma semana reveladora.',
      image: 'https://readdy.ai/api/search-image?query=The%20White%20Lotus%20HBO%20luxury%20tropical%20resort%20hotel%20Hawaii%20beautiful%20paradise%20setting%20dark%20comedy%20drama%20wealthy%20guests%20staff%20tension&width=1920&height=1080&seq=whitelotus1&orientation=landscape',
      category: 'Série • Comédia • Drama',
      rating: 9.2,
      year: 2022,
      maturityRating: '16',
      duration: '2 temporadas'
    },
    {
      id: 9,
      type: 'image',
      title: 'The Last of Us',
      description: 'Uma adaptação da aclamada série de jogos, seguindo Joel e Ellie em um mundo pós-apocalíptico devastado por fungos que transformam humanos em criaturas violentas.',
      image: 'https://readdy.ai/api/search-image?query=The%20Last%20of%20Us%20HBO%20series%20poster%20Joel%20and%20Ellie%20post-apocalyptic%20fungal%20infection%20dark%20atmospheric%20cinematic%20lighting%20professional%20photography&width=1920&height=1080&seq=lastofus1&orientation=landscape',
      category: 'Série • Ação • Drama',
      rating: 9.2,
      year: 2023,
      maturityRating: '18',
      duration: '1 temporada'
    },
    {
      id: 10,
      type: 'image',
      title: 'Ruptura',
      description: 'Um thriller psicológico sobre funcionários que passam por um procedimento que separa suas memórias de trabalho das pessoais, questionando a natureza da identidade.',
      image: 'https://readdy.ai/api/search-image?query=Severance%20Apple%20TV%20series%20corporate%20office%20dystopian%20psychological%20thriller%20clean%20white%20office%20environment%20modern%20cinematography%20corporate%20workplace&width=1920&height=1080&seq=ruptura1&orientation=landscape',
      category: 'Série • Thriller • Ficção Científica',
      rating: 8.7,
      year: 2022,
      maturityRating: '14',
      duration: '1 temporada'
    }
  ];

  // Auto slide every 8 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 8000);

    return () => clearInterval(interval);
  }, [slides.length]);

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
  };

  const playContent = () => {
    setIsPlaying(true);
    const currentMovie = slides[currentSlide];
    
    // Navigate to movie/series page
    setTimeout(() => {
      if (currentMovie.category.includes('Série')) {
        navigate(`/series/${currentMovie.id}`, { 
          state: { 
            movieData: {
              id: currentMovie.id,
              title: currentMovie.title,
              description: currentMovie.description,
              image: currentMovie.image,
              rating: currentMovie.rating,
              year: currentMovie.year,
              category: currentMovie.category,
              duration: currentMovie.duration,
              type: 'series'
            }
          }
        });
      } else {
        navigate(`/movies/${currentMovie.id}`, { 
          state: { 
            movieData: {
              id: currentMovie.id,
              title: currentMovie.title,
              description: currentMovie.description,
              image: currentMovie.image,
              rating: currentMovie.rating,
              year: currentMovie.year,
              category: currentMovie.category,
              duration: currentMovie.duration,
              type: 'movie'
            }
          }
        });
      }
      setIsPlaying(false);
    }, 1000);
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const currentSlideData = slides[currentSlide];

  return (
    <div className="relative h-screen overflow-hidden group">
      {/* Main Slide */}
      <div className="relative w-full h-full">
        {currentSlideData.type === 'video' && currentSlideData.video ? (
          <video
            autoPlay
            muted={isMuted}
            loop
            className="absolute inset-0 w-full h-full object-cover"
            poster={currentSlideData.image}
          >
            <source src={currentSlideData.video} type="video/mp4" />
          </video>
        ) : (
          <img
            src={currentSlideData.image}
            alt={currentSlideData.title}
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}

        {/* Netflix Style Gradient Overlays */}
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/60 to-transparent"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
        <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-black to-transparent"></div>

        {/* Content - Netflix Style */}
        <div className="absolute inset-0 flex items-center">
          <div className="px-16 max-w-2xl">
            {/* Series/Movie Badge */}
            <div className="flex items-center mb-6 space-x-4">
              <div className="flex items-center space-x-2">
                <img 
                  src="https://static.readdy.ai/image/df8cac4e7f634df43acfe72c95200b4a/329cf79860a97269851a7897f64960f3.png"
                  alt="AppPito"
                  className="h-6 w-auto"
                />
                <span className="text-white/80 text-lg font-semibold tracking-widest">SÉRIE</span>
              </div>
              {currentSlideData.maturityRating && (
                <div className="border-2 border-white/60 px-2 py-1 text-white/80 text-sm font-bold">
                  {currentSlideData.maturityRating}
                </div>
              )}
            </div>

            {/* Title - Netflix Style */}
            <h1 className="text-6xl md:text-8xl font-black text-white mb-6 leading-none">
              {currentSlideData.title}
            </h1>

            {/* Description */}
            <p className="text-white text-xl mb-8 leading-relaxed max-w-lg font-medium">
              {currentSlideData.description}
            </p>

            {/* Action Buttons - Netflix Style */}
            <div className="flex items-center space-x-4">
              <button 
                onClick={playContent}
                className="flex items-center justify-center bg-white text-black px-10 py-4 rounded-md font-bold text-xl hover:bg-white/80 transition-colors whitespace-nowrap"
              >
                <i className="ri-play-fill text-3xl mr-3"></i>
                Assistir
              </button>
              <button className="flex items-center justify-center bg-white/20 hover:bg-white/30 text-white px-10 py-4 rounded-md font-bold text-xl transition-colors whitespace-nowrap backdrop-blur-sm">
                <i className="ri-information-line text-3xl mr-3"></i>
                Mais informações
              </button>
            </div>

            {/* Additional Info */}
            <div className="flex items-center space-x-6 mt-8 text-white/80">
              <div className="flex items-center">
                <i className="ri-star-fill text-yellow-400 mr-2"></i>
                <span className="font-semibold">{currentSlideData.rating}</span>
              </div>
              <span>{currentSlideData.year}</span>
              <span>{currentSlideData.duration}</span>
            </div>
          </div>
        </div>

        {/* Age Rating - Top Right */}
        {currentSlideData.maturityRating && (
          <div className="absolute top-8 right-8 bg-black/70 text-white px-3 py-2 rounded text-lg font-bold border-l-4 border-red-600">
            {currentSlideData.maturityRating}
          </div>
        )}

        {/* Volume Control - Netflix Style */}
        <button
          onClick={toggleMute}
          className="absolute bottom-20 right-8 bg-black/50 hover:bg-black/70 text-white w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 border border-white/30"
        >
          <i className={`${isMuted ? 'ri-volume-mute-line' : 'ri-volume-up-line'} text-xl`}></i>
        </button>

        {/* Slide Indicators - Netflix Style */}
        <div className="absolute bottom-8 right-8 flex space-x-1">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`h-1 transition-all duration-300 ${
                index === currentSlide 
                  ? 'bg-white w-8' 
                  : 'bg-white/40 hover:bg-white/60 w-1'
              }`}
            />
          ))}
        </div>

        {/* Replay Icon for Videos */}
        {currentSlideData.type === 'video' && (
          <div className="absolute top-8 left-8 bg-black/50 text-white px-3 py-2 rounded-full text-sm font-semibold flex items-center">
            <i className="ri-restart-line mr-2"></i>
            REPLAY
          </div>
        )}
      </div>

      {/* Playing Overlay */}
      {isPlaying && (
        <div className="absolute inset-0 bg-black/90 flex items-center justify-center z-50">
          <div className="text-center">
            <div className="w-24 h-24 bg-red-600 rounded-full flex items-center justify-center mb-6 mx-auto animate-pulse">
              <i className="ri-play-fill text-white text-4xl"></i>
            </div>
            <p className="text-white text-2xl font-semibold">Carregando...</p>
            <p className="text-gray-400 mt-2">{currentSlideData.title}</p>
          </div>
        </div>
      )}
    </div>
  );
}
