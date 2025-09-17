
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function SplashScreen() {
  const [fadeOut, setFadeOut] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      setFadeOut(true);
      setTimeout(() => {
        navigate('/mobile/home', { replace: true });
      }, 500);
    }, 2000);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className={`fixed inset-0 bg-black flex items-center justify-center transition-opacity duration-500 ${fadeOut ? 'opacity-0' : 'opacity-100'}`}>
      <div className="text-center">
        {/* Logo da Plataforma de Streaming */}
        <div className="mb-8">
          <img 
            src="https://static.readdy.ai/image/df8cac4e7f634df43acfe72c95200b4a/329cf79860a97269851a7897f64960f3.png" 
            alt="Streaming Logo" 
            className="w-32 h-20 object-contain mx-auto"
          />
        </div>
        
        {/* Loading Indicator */}
        <div className="w-8 h-8 border-2 border-red-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
      </div>
    </div>
  );
}
