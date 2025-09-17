
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const onboardingData = [
  {
    id: 1,
    title: "Welcome to Mova",
    subtitle: "The best movie streaming app of the century to make your days great!",
    image: "https://readdy.ai/api/search-image?query=young%20person%20enjoying%20watching%20movies%20on%20phone%20modern%20cinema%20entertainment%20streaming%20happy%20relaxed%20comfortable%20home%20setting&width=300&height=400&seq=onboard1&orientation=portrait",
  },
  {
    id: 2,
    title: "Explore thousands of movies",
    subtitle: "Discover new movies, tv shows and enjoy exclusive content from various genres",
    image: "https://readdy.ai/api/search-image?query=movie%20collection%20cinema%20posters%20film%20library%20entertainment%20variety%20genres%20action%20comedy%20drama%20modern%20cinematic%20display&width=300&height=400&seq=onboard2&orientation=portrait",
  },
  {
    id: 3,
    title: "Download and watch offline",
    subtitle: "Download your favorite movies and series to enjoy them anywhere, anytime without internet",
    image: "https://readdy.ai/api/search-image?query=person%20downloading%20movies%20on%20mobile%20device%20offline%20viewing%20travel%20airplane%20entertainment%20portable%20streaming%20modern%20lifestyle&width=300&height=400&seq=onboard3&orientation=portrait",
  }
];

export default function MobileOnboarding() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const navigate = useNavigate();

  const handleNext = () => {
    if (currentSlide < onboardingData.length - 1) {
      setCurrentSlide(currentSlide + 1);
    } else {
      navigate('/mobile/auth');
    }
  };

  const handleSkip = () => {
    navigate('/mobile/auth');
  };

  return (
    <div className="fixed inset-0 bg-white">
      {/* Skip Button */}
      <div className="absolute top-14 right-6 z-10">
        <button
          onClick={handleSkip}
          className="text-gray-500 font-medium px-4 py-2 rounded-full hover:bg-gray-100 transition-colors"
        >
          Skip
        </button>
      </div>

      {/* Content */}
      <div className="h-full flex flex-col">
        {/* Image Section */}
        <div className="flex-1 flex items-center justify-center p-8 pt-20">
          <div className="w-80 h-96 rounded-3xl overflow-hidden shadow-2xl">
            <img
              src={onboardingData[currentSlide].image}
              alt={onboardingData[currentSlide].title}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Text and Controls */}
        <div className="px-8 pb-12 space-y-8">
          {/* Dots Indicator */}
          <div className="flex justify-center space-x-2">
            {onboardingData.map((_, index) => (
              <div
                key={index}
                className={`h-2 rounded-full transition-all duration-300 ${
                  index === currentSlide 
                    ? 'w-8 bg-red-500' 
                    : 'w-2 bg-gray-300'
                }`}
              />
            ))}
          </div>

          {/* Text Content */}
          <div className="text-center space-y-4">
            <h1 className="text-3xl font-bold text-gray-900 leading-tight">
              {onboardingData[currentSlide].title}
            </h1>
            <p className="text-gray-600 text-lg leading-relaxed">
              {onboardingData[currentSlide].subtitle}
            </p>
          </div>

          {/* Next Button */}
          <button
            onClick={handleNext}
            className="w-full bg-red-500 hover:bg-red-600 text-white font-semibold py-4 rounded-2xl transition-colors shadow-lg"
          >
            {currentSlide === onboardingData.length - 1 ? 'Get Started' : 'Next'}
          </button>
        </div>
      </div>
    </div>
  );
}
