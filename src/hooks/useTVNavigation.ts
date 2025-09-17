import { useEffect, useState, useCallback } from 'react';

interface TVNavigationOptions {
  enableAutoDetection?: boolean;
  enableKeyboardNavigation?: boolean;
  enableRemoteNavigation?: boolean;
}

export const useTVNavigation = (options: TVNavigationOptions = {}) => {
  const {
    enableAutoDetection = true,
    enableKeyboardNavigation = true,
    enableRemoteNavigation = true
  } = options;

  const [isTVMode, setIsTVMode] = useState(false);
  const [currentFocus, setCurrentFocus] = useState<HTMLElement | null>(null);

  // Detectar se está em uma Smart TV
  const detectTVEnvironment = useCallback(() => {
    // Verificar user agent para Smart TVs conhecidas
    const userAgent = navigator.userAgent.toLowerCase();
    const tvUserAgents = [
      'smart-tv', 'smarttv', 'tizen', 'webos', 'netcast', 'hbbtv',
      'roku', 'chromecast', 'androidtv', 'googletv', 'appletv',
      'firetv', 'xbox', 'playstation', 'samsung', 'lg'
    ];

    const isTVUserAgent = tvUserAgents.some(tv => userAgent.includes(tv));

    // Verificar características de TV
    const isLargeScreen = window.screen.width >= 1920 || window.screen.height >= 1080;
    const isNoTouch = !('ontouchstart' in window) && !navigator.maxTouchPoints;
    
    // Verificar se está em fullscreen (comum em TVs)
    const isFullscreen = window.innerHeight === window.screen.height;

    // Verificar APIs específicas de Smart TV
    const hasTVAPIs = !!(
      (window as any).tizen ||
      (window as any).webOS ||
      (window as any).NetCastBack ||
      (window as any).VK_BACK
    );

    return isTVUserAgent || hasTVAPIs || (isLargeScreen && isNoTouch && isFullscreen);
  }, []);

  // Tornar elementos focáveis
  const makeFocusable = useCallback((element: HTMLElement) => {
    if (!element.hasAttribute('tabindex')) {
      element.setAttribute('tabindex', '0');
    }
    element.classList.add('tv-focusable');
  }, []);

  // Encontrar próximo elemento focável
  const findNextFocusable = useCallback((direction: 'up' | 'down' | 'left' | 'right') => {
    const focusableElements = document.querySelectorAll('.tv-focusable') as NodeListOf<HTMLElement>;
    const currentIndex = Array.from(focusableElements).indexOf(currentFocus!);
    
    if (currentIndex === -1) return focusableElements[0];

    let nextIndex = currentIndex;
    
    switch (direction) {
      case 'up':
        nextIndex = currentIndex > 0 ? currentIndex - 1 : focusableElements.length - 1;
        break;
      case 'down':
        nextIndex = currentIndex < focusableElements.length - 1 ? currentIndex + 1 : 0;
        break;
      case 'left':
        nextIndex = currentIndex > 0 ? currentIndex - 1 : focusableElements.length - 1;
        break;
      case 'right':
        nextIndex = currentIndex < focusableElements.length - 1 ? currentIndex + 1 : 0;
        break;
    }

    return focusableElements[nextIndex];
  }, [currentFocus]);

  // Focar elemento
  const focusElement = useCallback((element: HTMLElement) => {
    if (currentFocus) {
      currentFocus.classList.remove('tv-focused');
    }
    
    element.focus();
    element.classList.add('tv-focused');
    setCurrentFocus(element);

    // Scroll para o elemento se necessário
    element.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
      inline: 'center'
    });
  }, [currentFocus]);

  // Manipulador de teclas
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (!isTVMode) return;

    const { keyCode, key } = event;
    
    // Mapeamento de teclas do controle remoto
    const keyMap: { [key: number]: string } = {
      // Setas direcionais
      37: 'left',     // ArrowLeft
      38: 'up',       // ArrowUp  
      39: 'right',    // ArrowRight
      40: 'down',     // ArrowDown
      
      // Botões principais
      13: 'enter',    // Enter/OK
      32: 'enter',    // Space
      27: 'back',     // Escape/Back
      
      // Controles de mídia
      179: 'play',    // Play/Pause
      177: 'prev',    // Previous
      176: 'next',    // Next
      
      // Volume
      175: 'volumeUp',
      174: 'volumeDown',
      173: 'mute',
      
      // Canais
      33: 'channelUp',    // Page Up
      34: 'channelDown',  // Page Down
      
      // Home
      36: 'home',     // Home
      
      // Números 0-9
      48: '0', 49: '1', 50: '2', 51: '3', 52: '4',
      53: '5', 54: '6', 55: '7', 56: '8', 57: '9'
    };

    const action = keyMap[keyCode] || key.toLowerCase();

    switch (action) {
      case 'up':
      case 'down':
      case 'left':
      case 'right':
        event.preventDefault();
        const nextElement = findNextFocusable(action);
        if (nextElement) {
          focusElement(nextElement);
        }
        break;

      case 'enter':
        event.preventDefault();
        if (currentFocus) {
          currentFocus.click();
        }
        break;

      case 'back':
        event.preventDefault();
        window.history.back();
        break;

      case 'home':
        event.preventDefault();
        window.location.href = '/';
        break;

      case 'play':
        event.preventDefault();
        // Disparar evento customizado para controle de reprodução
        document.dispatchEvent(new CustomEvent('tv-play-pause'));
        break;

      case 'volumeup':
        event.preventDefault();
        document.dispatchEvent(new CustomEvent('tv-volume', { detail: { action: 'up' } }));
        break;

      case 'volumedown':
        event.preventDefault();
        document.dispatchEvent(new CustomEvent('tv-volume', { detail: { action: 'down' } }));
        break;

      case 'channelup':
        event.preventDefault();
        document.dispatchEvent(new CustomEvent('tv-channel', { detail: { action: 'up' } }));
        break;

      case 'channeldown':
        event.preventDefault();
        document.dispatchEvent(new CustomEvent('tv-channel', { detail: { action: 'down' } }));
        break;

      default:
        // Números para seleção direta
        if (/^[0-9]$/.test(action)) {
          event.preventDefault();
          document.dispatchEvent(new CustomEvent('tv-number', { detail: { number: action } }));
        }
        break;
    }
  }, [isTVMode, currentFocus, findNextFocusable, focusElement]);

  // Inicializar modo TV
  const initializeTVMode = useCallback(() => {
    // Adicionar classes CSS para TV
    document.body.classList.add('tv-mode');
    
    // Ocultar cursor
    document.body.style.cursor = 'none';
    
    // Tornar elementos interativos focáveis
    const interactiveElements = document.querySelectorAll(
      'a, button, input, select, textarea, [data-tv-focusable], .channel-card, .movie-card'
    ) as NodeListOf<HTMLElement>;
    
    interactiveElements.forEach(makeFocusable);
    
    // Focar primeiro elemento
    if (interactiveElements.length > 0) {
      focusElement(interactiveElements[0]);
    }

    // Adicionar estilos CSS dinamicamente
    const style = document.createElement('style');
    style.textContent = `
      .tv-mode {
        font-size: 1.2em !important;
        line-height: 1.6 !important;
      }
      
      .tv-focused {
        outline: 3px solid #8b5cf6 !important;
        outline-offset: 4px !important;
        transform: scale(1.05) !important;
        transition: all 0.3s ease !important;
        box-shadow: 0 0 20px rgba(139, 92, 246, 0.5) !important;
        z-index: 1000 !important;
        position: relative !important;
      }
      
      .tv-focusable {
        transition: all 0.3s ease !important;
      }
      
      .tv-status-bar {
        position: fixed !important;
        top: 0 !important;
        left: 0 !important;
        right: 0 !important;
        height: 40px !important;
        background: linear-gradient(90deg, rgba(0,0,0,0.9) 0%, rgba(139,92,246,0.9) 100%) !important;
        color: white !important;
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        padding: 0 20px !important;
        font-size: 14px !important;
        z-index: 9999 !important;
      }
      
      .tv-helper {
        position: fixed !important;
        bottom: 20px !important;
        left: 50% !important;
        transform: translateX(-50%) !important;
        background: rgba(0, 0, 0, 0.9) !important;
        color: white !important;
        padding: 15px 25px !important;
        border-radius: 10px !important;
        font-size: 14px !important;
        z-index: 9999 !important;
        backdrop-filter: blur(10px) !important;
        border: 1px solid rgba(255, 255, 255, 0.1) !important;
      }
      
      .tv-navigation {
        position: fixed !important;
        bottom: 80px !important;
        left: 50% !important;
        transform: translateX(-50%) !important;
        display: flex !important;
        gap: 15px !important;
        background: rgba(0, 0, 0, 0.8) !important;
        padding: 10px 20px !important;
        border-radius: 10px !important;
        backdrop-filter: blur(10px) !important;
        z-index: 9999 !important;
      }
      
      .tv-nav-button {
        background: rgba(139, 92, 246, 0.3) !important;
        color: white !important;
        border: 1px solid rgba(139, 92, 246, 0.5) !important;
        padding: 8px 15px !important;
        border-radius: 8px !important;
        font-size: 12px !important;
        cursor: none !important;
        transition: all 0.3s ease !important;
      }
      
      .tv-nav-button:hover {
        background: rgba(139, 92, 246, 0.6) !important;
        transform: scale(1.05) !important;
      }
    `;
    document.head.appendChild(style);

    // Adicionar barra de status
    const statusBar = document.createElement('div');
    statusBar.className = 'tv-status-bar';
    statusBar.innerHTML = `
      <div>
        <i class="ri-tv-line"></i>
        <span style="margin-left: 8px;">IPTV Premium</span>
      </div>
      <div>
        <span id="tv-time">${new Date().toLocaleTimeString()}</span>
        <i class="ri-signal-tower-fill" style="margin-left: 15px; color: #10b981;"></i>
      </div>
    `;
    document.body.appendChild(statusBar);

    // Atualizar horário
    setInterval(() => {
      const timeElement = document.getElementById('tv-time');
      if (timeElement) {
        timeElement.textContent = new Date().toLocaleTimeString();
      }
    }, 1000);

    // Adicionar helper do controle
    const helper = document.createElement('div');
    helper.className = 'tv-helper';
    helper.innerHTML = `
      <div style="display: flex; gap: 20px; align-items: center;">
        <span><i class="ri-arrow-up-down-line"></i> Navegar</span>
        <span><i class="ri-checkbox-circle-line"></i> OK</span>
        <span><i class="ri-arrow-go-back-line"></i> Voltar</span>
        <span><i class="ri-home-line"></i> Início</span>
      </div>
    `;
    document.body.appendChild(helper);

    // Adicionar navegação rápida
    const navigation = document.createElement('div');
    navigation.className = 'tv-navigation';
    navigation.innerHTML = `
      <button class="tv-nav-button" onclick="window.location.href='/'">
        <i class="ri-home-line"></i> Início
      </button>
      <button class="tv-nav-button" onclick="window.location.href='/canais'">
        <i class="ri-tv-line"></i> Canais
      </button>
      <button class="tv-nav-button" onclick="window.location.href='/filmes'">
        <i class="ri-movie-line"></i> Filmes
      </button>
      <button class="tv-nav-button" onclick="window.location.href='/series'">
        <i class="ri-play-list-line"></i> Séries
      </button>
    `;
    document.body.appendChild(navigation);

    console.log('🖥️ Modo TV ativado - Use o controle remoto para navegar');
  }, [makeFocusable, focusElement]);

  // Effect para detectar e inicializar TV
  useEffect(() => {
    if (!enableAutoDetection) return;

    const checkTVMode = () => {
      const isTVDetected = detectTVEnvironment();
      
      if (isTVDetected && !isTVMode) {
        setIsTVMode(true);
        initializeTVMode();
      }
    };

    // Verificar imediatamente
    checkTVMode();

    // Verificar quando a janela redimensionar
    window.addEventListener('resize', checkTVMode);
    
    return () => {
      window.removeEventListener('resize', checkTVMode);
    };
  }, [enableAutoDetection, detectTVEnvironment, isTVMode, initializeTVMode]);

  // Effect para adicionar listeners de teclado
  useEffect(() => {
    if (enableKeyboardNavigation || enableRemoteNavigation) {
      document.addEventListener('keydown', handleKeyDown);
      
      return () => {
        document.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [enableKeyboardNavigation, enableRemoteNavigation, handleKeyDown]);

  // Cleanup quando o componente for desmontado
  useEffect(() => {
    return () => {
      if (isTVMode) {
        document.body.classList.remove('tv-mode');
        document.body.style.cursor = '';
        
        // Remover elementos adicionados
        document.querySelectorAll('.tv-status-bar, .tv-helper, .tv-navigation').forEach(el => {
          el.remove();
        });
      }
    };
  }, [isTVMode]);

  return {
    isTVMode,
    currentFocus,
    enableTVMode: () => {
      setIsTVMode(true);
      initializeTVMode();
    },
    disableTVMode: () => {
      setIsTVMode(false);
      document.body.classList.remove('tv-mode');
      document.body.style.cursor = '';
    },
    focusElement,
    makeFocusable
  };
};