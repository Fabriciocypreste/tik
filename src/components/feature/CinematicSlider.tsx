
import React, { useState, useEffect } from 'react';

interface Movie {
  id: number;
  title: string;
  description: string;
  year: number;
  rating: string;
  quality: string;
  category: string;
  score: number;
  image: string;
  videoUrl?: string;
  hasVideo: boolean;
}

const movies: Movie[] = [
  {
    id: 1,
    title: "Wandinha",
    description: "Wandinha Addams navega pelos mistérios sobrenaturais da Academia Nevermore, enfrentando desafios pessoais e descobrindo segredos sombrios em uma jornada gótica única.",
    year: 2024,
    rating: "14+",
    quality: "4K",
    category: "Sinistro • Gótico • Sobrenatural",
    score: 8.9,
    image: "https://readdy.ai/api/search-image?query=Wednesday%20Addams%20dark%20gothic%20academy%20mysterious%20supernatural%20atmosphere%20with%20ravens%20ancient%20stone%20architecture%20fog%20mist%20dramatic%20lighting%20teenage%20girl%20with%20black%20braids%20in%20school%20uniform%20Nevermore%20Academy%20setting&width=1920&height=1080&seq=wandinha_gothic1&orientation=landscape",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    hasVideo: true
  },
  {
    id: 2,
    title: "Round 6",
    description: "Centenas de pessoas endividadas competem em jogos infantis mortais por um prêmio milionário em uma competição que revela o lado mais sombrio da natureza humana.",
    year: 2024,
    rating: "18+",
    quality: "4K",
    category: "Thriller • Drama • Sobrevivência",
    score: 9.2,
    image: "https://readdy.ai/api/search-image?query=Squid%20Game%20Korean%20survival%20thriller%20with%20participants%20in%20green%20tracksuits%20and%20pink%20guards%20with%20geometric%20masks%20deadly%20children%20games%20competition%20dramatic%20lighting%20modern%20dystopian%20setting&width=1920&height=1080&seq=squid_game2&orientation=landscape",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
    hasVideo: true
  },
  {
    id: 3,
    title: "La Casa de Papel",
    description: "Um criminoso conhecido como O Professor recruta oito assaltantes únicos para executar o maior assalto da história na Casa da Moeda da Espanha.",
    year: 2024,
    rating: "16+",
    quality: "4K",
    category: "Crime • Drama • Suspense",
    score: 9.0,
    image: "https://readdy.ai/api/search-image?query=Money%20Heist%20La%20Casa%20de%20Papel%20Spanish%20heist%20series%20with%20Salvador%20Dali%20masks%20red%20jumpsuits%20Bank%20of%20Spain%20robbery%20dramatic%20lighting%20urban%20setting%20crime%20thriller%20atmosphere&width=1920&height=1080&seq=casa_papel2&orientation=landscape",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    hasVideo: true
  },
  {
    id: 4,
    title: "Stranger Things",
    description: "Quando um garoto desaparece, uma pequena cidade descobre um mistério envolvendo experimentos secretos do governo e forças sobrenaturais aterrorizantes.",
    year: 2024,
    rating: "14+",
    quality: "4K",
    category: "Ficção Científica • Horror • Anos 80",
    score: 8.8,
    image: "https://readdy.ai/api/search-image?query=Stranger%20Things%201980s%20supernatural%20horror%20with%20teenagers%20Hawkins%20laboratory%20Upside%20Down%20monster%20Demogorgon%20retro%2080s%20atmosphere%20neon%20lights%20small%20town%20mystery&width=1920&height=1080&seq=stranger_things2&orientation=landscape",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    hasVideo: true
  },
  {
    id: 5,
    title: "The Witcher",
    description: "O bruxo Geralt de Rívia encontra seu destino em um mundo turbulento onde as pessoas frequentemente são mais perversas que as bestas que ele caça.",
    year: 2024,
    rating: "16+",
    quality: "4K",
    category: "Fantasia • Aventura • Medieval",
    score: 8.5,
    image: "https://readdy.ai/api/search-image?query=The%20Witcher%20fantasy%20medieval%20world%20with%20Henry%20Cavill%20as%20Geralt%20of%20Rivia%20sword%20magic%20monsters%20dark%20fantasy%20atmosphere%20ancient%20castles%20mystical%20creatures&width=1920&height=1080&seq=witcher2&orientation=landscape",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
    hasVideo: true
  },
  {
    id: 6,
    title: "Ozark",
    description: "Um consultor financeiro arrasta sua família do subúrbio de Chicago para os Ozarks do Missouri para lavar dinheiro para um cartel de drogas mexicano.",
    year: 2024,
    rating: "18+",
    quality: "4K",
    category: "Crime • Drama • Thriller",
    score: 8.9,
    image: "https://readdy.ai/api/search-image?query=Ozark%20crime%20drama%20series%20lake%20house%20money%20laundering%20family%20thriller%20dark%20atmosphere%20Missouri%20Ozarks%20financial%20crime%20Jason%20Bateman%20dramatic%20lighting&width=1920&height=1080&seq=ozark2&orientation=landscape",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
    hasVideo: true
  },
  {
    id: 7,
    title: "Dark",
    description: "Uma criança desaparecida expõe os segredos de quatro famílias em uma pequena cidade alemã, revelando uma conspiração que abrange várias gerações.",
    year: 2024,
    rating: "16+",
    quality: "4K",
    category: "Ficção Científica • Mistério • Temporal",
    score: 9.1,
    image: "https://readdy.ai/api/search-image?query=Dark%20German%20series%20time%20travel%20mystery%20cave%20portal%20nuclear%20plant%20family%20generations%20thriller%20dark%20atmospheric%20lighting%20small%20German%20town%20supernatural&width=1920&height=1080&seq=dark2&orientation=landscape",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4",
    hasVideo: true
  },
  {
    id: 8,
    title: "The Crown",
    description: "Esta série dramática segue a vida política e os romances da Rainha Elizabeth II e os eventos que moldaram a segunda metade do século XX.",
    year: 2024,
    rating: "12+",
    quality: "4K",
    category: "Drama • Histórico • Biografia",
    score: 8.7,
    image: "https://readdy.ai/api/search-image?query=The%20Crown%20British%20royal%20family%20Queen%20Elizabeth%20II%20historical%20drama%20palace%20crown%20jewels%20elegant%20royal%20settings%20Buckingham%20Palace%20dramatic%20period%20piece&width=1920&height=1080&seq=crown2&orientation=landscape",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
    hasVideo: true
  },
  {
    id: 9,
    title: "Narcos",
    description: "A verdadeira história da guerra contra as drogas, focada no infame chefe do cartel Pablo Escobar e nos agentes da DEA determinados a derrubá-lo.",
    year: 2024,
    rating: "18+",
    quality: "4K",
    category: "Crime • Biografia • Drama",
    score: 8.8,
    image: "https://readdy.ai/api/search-image?query=Narcos%20crime%20series%20Pablo%20Escobar%20Colombia%20drug%20cartel%20DEA%20agents%201980s%20crime%20drama%20Colombian%20landscape%20violent%20crime%20atmosphere&width=1920&height=1080&seq=narcos2&orientation=landscape",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
    hasVideo: true
  },
  {
    id: 10,
    title: "Bridgerton",
    description: "Ambientada na Era Regência de Londres, esta série segue a vida amorosa dos membros da poderosa família Bridgerton enquanto navegam pela alta sociedade.",
    year: 2024,
    rating: "14+",
    quality: "4K",
    category: "Romance • Drama • Período",
    score: 8.2,
    image: "https://readdy.ai/api/search-image?query=Bridgerton%20period%20romance%20series%20Regency%20era%20ballroom%20elegant%20costumes%20British%20aristocracy%20romantic%20drama%20historical%20London%20society&width=1920&height=1080&seq=bridgerton2&orientation=landscape",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4",
    hasVideo: true
  }
];

const CinematicSlider: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [showVideo, setShowVideo] = useState(false);

  // Auto-play com duração de 15 segundos
  useEffect(() => {
    if (isAutoPlaying) {
      const interval = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % movies.length);
        setProgress(0);
        setShowVideo(false); // Reset video on slide change
      }, 15000);
      return () => clearInterval(interval);
    }
  }, [isAutoPlaying, movies.length]);

  // Progress bar animation
  useEffect(() => {
    if (isAutoPlaying) {
      const progressInterval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            return 0;
          }
          return prev + (100 / 150); // 15 seconds = 150 intervals of 100ms
        });
      }, 100);
      return () => clearInterval(progressInterval);
    }
  }, [isAutoPlaying, currentSlide]);

  // Auto show video after 3 seconds
  useEffect(() => {
    if (movies[currentSlide]?.hasVideo) {
      const videoTimer = setTimeout(() => {
        setShowVideo(true);
      }, 3000);
      return () => clearTimeout(videoTimer);
    }
  }, [currentSlide, movies]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % movies.length);
    setProgress(0);
    setShowVideo(false);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + movies.length) % movies.length);
    setProgress(0);
    setShowVideo(false);
  };

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
    setProgress(0);
    setShowVideo(false);
  };

  const toggleVideo = () => {
    setShowVideo(!showVideo);
  };

  return (
    <div className="relative w-full min-h-screen overflow-hidden">
      {/* Slides Container */}
      <div className="absolute inset-0 w-full h-full">
        {movies.map((movie, index) => (
          <div
            key={index}
            className={`absolute inset-0 w-full h-full transition-all duration-1000 ease-in-out ${
              index === currentSlide
                ? 'opacity-100 scale-100'
                : 'opacity-0 scale-105'
            }`}
          >
            <div className="relative w-full h-full">
              {/* Background Video */}
              {movie.hasVideo && movie.videoUrl && showVideo && index === currentSlide && (
                <video
                  className="absolute inset-0 w-full h-full object-cover object-center"
                  autoPlay
                  muted
                  loop
                  playsInline
                  onError={() => setShowVideo(false)}
                >
                  <source src={movie.videoUrl} type="video/mp4" />
                </video>
              )}

              {/* Background Image */}
              <div className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ${
                showVideo && movie.hasVideo && index === currentSlide ? 'opacity-30' : 'opacity-100'
              }`}>
                <img
                  src={movie.image}
                  alt={movie.title}
                  className="absolute inset-0 w-full h-full object-cover object-center"
                  style={{ 
                    width: '100%', 
                    height: '100%',
                    minWidth: '100%', 
                    minHeight: '100%',
                    objectFit: 'cover'
                  }}
                />
              </div>

              {/* Gradient overlays */}
              <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-transparent"></div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30"></div>
            </div>
          </div>
        ))}
      </div>

      {/* Video Controls */}
      {movies[currentSlide]?.hasVideo && (
        <div className="absolute top-4 sm:top-6 md:top-8 lg:top-10 xl:top-12 right-16 sm:right-20 md:right-24 lg:right-28 xl:right-32 z-20 flex gap-2">
          <button
            onClick={toggleVideo}
            className="bg-black/50 hover:bg-black/70 text-white p-2 sm:p-3 md:p-4 rounded-full transition-all cursor-pointer"
          >
            <i className={`${showVideo ? 'ri-pause-fill' : 'ri-play-fill'} text-sm sm:text-base md:text-lg lg:text-xl`}></i>
          </button>
          {showVideo && (
            <button
              className="bg-black/50 hover:bg-black/70 text-white p-2 sm:p-3 md:p-4 rounded-full transition-all cursor-pointer"
            >
              <i className="ri-volume-up-line text-sm sm:text-base md:text-lg lg:text-xl"></i>
            </button>
          )}
        </div>
      )}

      {/* Content Overlay */}
      <div className="relative z-10 h-full min-h-screen flex items-center">
        <div className="w-full px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16 2xl:px-20">
          <div className="max-w-4xl">
            {/* Badges */}
            <div className="flex items-center space-x-2 sm:space-x-3 md:space-x-4 mb-3 sm:mb-4 md:mb-6 flex-wrap gap-2">
              <span className="bg-red-600 text-white px-2 sm:px-3 md:px-4 py-1 sm:py-1.5 md:py-2 rounded text-xs sm:text-sm font-medium">
                {movies[currentSlide]?.year}
              </span>
              <span className="bg-yellow-500 text-black px-2 sm:px-3 py-1 sm:py-1.5 rounded text-xs font-bold">
                {movies[currentSlide]?.rating}
              </span>
              <span className="bg-green-600 text-white px-2 sm:px-3 py-1 sm:py-1.5 rounded text-xs">
                {movies[currentSlide]?.quality}
              </span>
              <span className="text-white/80 text-xs sm:text-sm">{movies[currentSlide]?.category}</span>
              <span className="bg-blue-600 text-white px-2 sm:px-3 py-1 sm:py-1.5 rounded text-xs animate-pulse">
                EM DESTAQUE
              </span>
            </div>

            {/* Title */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl 2xl:text-8xl font-bold text-white mb-3 sm:mb-4 md:mb-6 lg:mb-8 leading-tight">
              {movies[currentSlide]?.title}
            </h1>

            {/* Description */}
            <p className="text-white/90 text-sm sm:text-base md:text-lg lg:text-xl xl:text-2xl mb-4 sm:mb-6 md:mb-8 leading-relaxed max-w-3xl">
              {movies[currentSlide]?.description}
            </p>

            {/* Rating */}
            <div className="flex items-center space-x-3 sm:space-x-4 mb-4 sm:mb-6 md:mb-8">
              <div className="flex items-center space-x-2">
                <div className="flex text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <i
                      key={i}
                      className={`ri-star-${
                        i < Math.floor((movies[currentSlide]?.score || 0) / 2) ? 'fill' : 'line'
                      } text-sm sm:text-base md:text-lg lg:text-xl`}
                    />
                  ))}
                </div>
                <span className="text-white font-medium text-sm sm:text-base md:text-lg lg:text-xl">{movies[currentSlide]?.score}/10</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 md:gap-6">
              <button className="bg-white text-black px-6 sm:px-8 md:px-10 lg:px-12 xl:px-14 py-3 sm:py-4 md:py-5 lg:py-6 rounded-lg font-semibold hover:bg-white/90 transition-colors flex items-center justify-center space-x-2 whitespace-nowrap text-sm sm:text-base md:text-lg lg:text-xl xl:text-2xl cursor-pointer">
                <i className="ri-play-fill text-lg sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl"></i>
                <span>Assistir Agora</span>
              </button>
              <button className="bg-white/20 text-white px-6 sm:px-8 md:px-10 lg:px-12 xl:px-14 py-3 sm:py-4 md:py-5 lg:py-6 rounded-lg font-semibold hover:bg-white/30 transition-colors backdrop-blur-sm flex items-center justify-center space-x-2 whitespace-nowrap text-sm sm:text-base md:text-lg lg:text-xl xl:text-2xl cursor-pointer">
                <i className="ri-information-line text-lg sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl"></i>
                <span>Mais Detalhes</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Controls */}
      <button
        onClick={prevSlide}
        className="absolute left-2 sm:left-4 md:left-6 lg:left-8 top-1/2 -translate-y-1/2 bg-black/30 hover:bg-black/50 text-white p-2 sm:p-3 md:p-4 lg:p-5 xl:p-6 rounded-full backdrop-blur-sm transition-all z-20 cursor-pointer"
      >
        <i className="ri-arrow-left-line text-lg sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl"></i>
      </button>

      <button
        onClick={nextSlide}
        className="absolute right-2 sm:right-4 md:right-6 lg:right-8 top-1/2 -translate-y-1/2 bg-black/30 hover:bg-black/50 text-white p-2 sm:p-3 md:p-4 lg:p-5 xl:p-6 rounded-full backdrop-blur-sm transition-all z-20 cursor-pointer"
      >
        <i className="ri-arrow-right-line text-lg sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl"></i>
      </button>

      {/* Slide Indicators with Progress */}
      <div className="absolute bottom-6 sm:bottom-8 md:bottom-10 lg:bottom-12 xl:bottom-16 left-1/2 -translate-x-1/2 z-20">
        <div className="flex space-x-2 sm:space-x-3 mb-4">
          {movies.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`relative w-8 sm:w-10 md:w-12 h-1 sm:h-1.5 md:h-2 rounded-full transition-all cursor-pointer overflow-hidden ${
                index === currentSlide ? 'bg-red-600' : 'bg-white/40'
              }`}
            >
              {index === currentSlide && isAutoPlaying && (
                <div 
                  className="absolute left-0 top-0 h-full bg-white rounded-full transition-all duration-100"
                  style={{ width: `${progress}%` }}
                />
              )}
            </button>
          ))}
        </div>
        
        {/* Current slide info */}
        <div className="text-center text-white text-xs sm:text-sm">
          <span className="bg-black/50 px-2 py-1 rounded">
            {currentSlide + 1} / {movies.length}
          </span>
        </div>
      </div>

      {/* Auto-play Control */}
      <button
        onClick={() => setIsAutoPlaying(!isAutoPlaying)}
        className="absolute top-4 sm:top-6 md:top-8 lg:top-10 xl:top-12 right-4 sm:right-6 md:right-8 lg:right-10 xl:right-12 bg-black/30 hover:bg-black/50 text-white p-2 sm:p-3 md:p-4 lg:p-5 rounded-full backdrop-blur-sm transition-all z-20 cursor-pointer"
      >
        <i className={`ri-${isAutoPlaying ? 'pause' : 'play'}-line text-base sm:text-lg md:text-xl lg:text-2xl xl:text-3xl`}></i>
      </button>

      {/* Timer Display */}
      {isAutoPlaying && (
        <div className="absolute top-4 sm:top-6 md:top-8 lg:top-10 xl:top-12 left-4 sm:left-6 md:left-8 lg:left-10 xl:left-12 bg-black/50 text-white px-3 py-2 rounded-lg text-xs sm:text-sm z-20">
          <i className="ri-time-line mr-1"></i>
          15s por slide
        </div>
      )}
    </div>
  );
};

export default CinematicSlider;
