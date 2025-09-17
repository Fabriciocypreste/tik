
import { useEffect, useState } from 'react';
import { useTVNavigation } from '../../hooks/useTVNavigation';

interface TVInterfaceProps {
  children: React.ReactNode;
}

export default function TVInterface({ children }: TVInterfaceProps) {
  const [showRemoteHelper, setShowRemoteHelper] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  const { isTVMode, navigateToElement } = useTVNavigation({
    onBack: () => {
      window.history.back();
    },
    onHome: () => {
      window.location.href = '/';
    },
    onPlayPause: () => {
      // Disparar evento global para controle de reprodução
      window.dispatchEvent(new CustomEvent('tv-play-pause'));
    },
    onVolumeUp: () => {
      window.dispatchEvent(new CustomEvent('tv-volume-up'));
    },
    onVolumeDown: () => {
      window.dispatchEvent(new CustomEvent('tv-volume-down'));
    },
    onChannelUp: () => {
      window.dispatchEvent(new CustomEvent('tv-channel-up'));
    },
    onChannelDown: () => {
      window.dispatchEvent(new CustomEvent('tv-channel-down'));
    }
  });

  // Atualizar horário
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Mostrar helper do controle remoto temporariamente
  useEffect(() => {
    if (isTVMode) {
      setShowRemoteHelper(true);
      const timer = setTimeout(() => {
        setShowRemoteHelper(false);
      }, 8000);
      return () => clearTimeout(timer);
    }
  }, [isTVMode]);

  if (!isTVMode) {
    return <>{children}</>;
  }

  return (
    <div className="tv-interface">
      {/* Status Bar para TV */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-black/90 to-purple-900/80 backdrop-blur-sm border-b border-white/20 px-8 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
                <i className="ri-tv-line text-white text-xl"></i>
              </div>
              <div>
                <h1 className="text-white text-xl font-bold">IPTV Premium TV</h1>
                <p className="text-gray-300 text-sm">Modo Televisão Ativo</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-green-400 text-sm font-medium">CONECTADO</span>
              </div>
              <div className="flex items-center space-x-2">
                <i className="ri-signal-tower-line text-blue-400"></i>
                <span className="text-blue-400 text-sm">4K UHD</span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-6">
            <div className="text-right">
              <div className="text-white font-semibold text-lg">
                {currentTime.toLocaleTimeString('pt-BR', { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })}
              </div>
              <div className="text-gray-300 text-sm">
                {currentTime.toLocaleDateString('pt-BR', { 
                  weekday: 'short', 
                  day: '2-digit', 
                  month: 'short' 
                })}
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2">
                <i className="ri-volume-up-line text-white"></i>
                <div className="w-16 h-2 bg-gray-600 rounded-full">
                  <div className="w-3/4 h-2 bg-white rounded-full"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Helper do Controle Remoto */}
      {showRemoteHelper && (
        <div className="fixed top-24 right-8 z-40 bg-black/90 backdrop-blur-sm rounded-2xl p-6 border border-white/20 animate-fade-in">
          <div className="text-center mb-4">
            <i className="ri-remote-control-line text-white text-3xl mb-2"></i>
            <h3 className="text-white font-bold text-lg">Controle Remoto</h3>
            <p className="text-gray-300 text-sm">Use as teclas para navegar</p>
          </div>
          
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="space-y-2">
              <div className="flex items-center text-gray-300">
                <i className="ri-arrow-up-line text-blue-400 mr-2"></i>
                <span>↑ ↓ ← → Navegar</span>
              </div>
              <div className="flex items-center text-gray-300">
                <i className="ri-checkbox-circle-line text-green-400 mr-2"></i>
                <span>Enter/OK Selecionar</span>
              </div>
              <div className="flex items-center text-gray-300">
                <i className="ri-arrow-go-back-line text-red-400 mr-2"></i>
                <span>Voltar Retornar</span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center text-gray-300">
                <i className="ri-play-line text-purple-400 mr-2"></i>
                <span>Play/Pause</span>
              </div>
              <div className="flex items-center text-gray-300">
                <i className="ri-volume-up-line text-orange-400 mr-2"></i>
                <span>Vol +/-</span>
              </div>
              <div className="flex items-center text-gray-300">
                <i className="ri-skip-up-line text-yellow-400 mr-2"></i>
                <span>Ch +/-</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Indicador de Foco */}
      <style jsx global>{`
        .tv-mode *:focus {
          outline: 3px solid #8b5cf6 !important;
          outline-offset: 2px !important;
          box-shadow: 0 0 20px rgba(139, 92, 246, 0.5) !important;
          transform: scale(1.05) !important;
          transition: all 0.2s ease !important;
        }
        
        .tv-mode {
          cursor: none !important;
        }
        
        .tv-mode .tv-focusable:focus {
          background: linear-gradient(135deg, rgba(139, 92, 246, 0.2), rgba(59, 130, 246, 0.2)) !important;
          border-color: #8b5cf6 !important;
        }
        
        .animate-fade-in {
          animation: fadeIn 0.5s ease-in-out;
        }
        
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .tv-mode button, .tv-mode a, .tv-mode input, .tv-mode select {
          font-size: 1.1rem !important;
          padding: 12px 24px !important;
          margin: 4px !important;
          border-radius: 12px !important;
        }
        
        @media (min-width: 1920px) {
          .tv-mode {
            font-size: 1.2em;
          }
          
          .tv-mode h1 { font-size: 3rem !important; }
          .tv-mode h2 { font-size: 2.5rem !important; }
          .tv-mode h3 { font-size: 2rem !important; }
          .tv-mode p { font-size: 1.2rem !important; }
          
          .tv-mode button, .tv-mode a {
            font-size: 1.3rem !important;
            padding: 16px 32px !important;
          }
        }
      `}</style>

      {/* Conteúdo Principal */}
      <div className="pt-24">
        {children}
      </div>

      {/* Barra de Navegação Rápida */}
      <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 z-40 bg-black/90 backdrop-blur-sm rounded-2xl px-8 py-4 border border-white/20">
        <div className="flex items-center space-x-8">
          <button className="tv-focusable flex flex-col items-center space-y-1 text-white hover:text-purple-400 transition-colors cursor-pointer">
            <i className="ri-home-line text-2xl"></i>
            <span className="text-xs">Início</span>
          </button>
          <button className="tv-focusable flex flex-col items-center space-y-1 text-white hover:text-purple-400 transition-colors cursor-pointer">
            <i className="ri-tv-line text-2xl"></i>
            <span className="text-xs">Canais</span>
          </button>
          <button className="tv-focusable flex flex-col items-center space-y-1 text-white hover:text-purple-400 transition-colors cursor-pointer">
            <i className="ri-movie-line text-2xl"></i>
            <span className="text-xs">Filmes</span>
          </button>
          <button className="tv-focusable flex flex-col items-center space-y-1 text-white hover:text-purple-400 transition-colors cursor-pointer">
            <i className="ri-play-list-line text-2xl"></i>
            <span className="text-xs">Séries</span>
          </button>
          <button className="tv-focusable flex flex-col items-center space-y-1 text-white hover:text-purple-400 transition-colors cursor-pointer">
            <i className="ri-football-line text-2xl"></i>
            <span className="text-xs">Esportes</span>
          </button>
          <button className="tv-focusable flex flex-col items-center space-y-1 text-white hover:text-purple-400 transition-colors cursor-pointer">
            <i className="ri-settings-line text-2xl"></i>
            <span className="text-xs">Config</span>
          </button>
        </div>
      </div>
    </div>
  );
}
