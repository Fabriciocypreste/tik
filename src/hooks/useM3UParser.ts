
import { useState, useCallback } from 'react';
import { Channel } from '../types/iptv';

interface M3UEntry {
  name: string;
  url: string;
  logo?: string;
  group?: string;
  language?: string;
  country?: string;
  tvgId?: string;
  duration?: number;
}

export function useM3UParser() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  const parseM3U = useCallback(async (m3uContent: string): Promise<Channel[]> => {
    setIsLoading(true);
    setError(null);
    setProgress(0);

    try {
      // Validar formato M3U
      if (!m3uContent.includes('#EXTM3U') && !m3uContent.includes('#EXTINF')) {
        throw new Error('Arquivo não é um M3U válido. Deve conter #EXTM3U ou #EXTINF');
      }

      const lines = m3uContent.split('\n').map(line => line.trim()).filter(line => line);
      const channels: Channel[] = [];
      let currentEntry: Partial<M3UEntry> = {};
      
      setProgress(10);

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const progressPercent = Math.floor((i / lines.length) * 80) + 10;
        setProgress(progressPercent);

        // Linha EXTINF (informações do canal)
        if (line.startsWith('#EXTINF:')) {
          const infoMatch = line.match(/#EXTINF:(-?\d+)(?:.*?),(.*)/);
          if (infoMatch) {
            currentEntry.duration = parseInt(infoMatch[1]);
            currentEntry.name = infoMatch[2].trim();

            // Extrair atributos usando regex mais robusta
            const extractAttribute = (attrName: string) => {
              const regex = new RegExp(`${attrName}="([^"]*)"`, 'i');
              const match = line.match(regex);
              return match ? match[1] : null;
            };

            currentEntry.logo = extractAttribute('tvg-logo');
            currentEntry.group = extractAttribute('group-title');
            currentEntry.tvgId = extractAttribute('tvg-id') || extractAttribute('tvg-name');
            currentEntry.country = extractAttribute('tvg-country');
            currentEntry.language = extractAttribute('tvg-language');

            // Fallbacks para atributos sem aspas
            if (!currentEntry.logo) {
              const logoMatch = line.match(/tvg-logo=([^\s,]+)/i);
              if (logoMatch) currentEntry.logo = logoMatch[1];
            }
          }
        }
        // URL do stream
        else if ((line.startsWith('http') || line.startsWith('rtmp') || line.startsWith('rtsp')) && currentEntry.name) {
          currentEntry.url = line;

          // Criar canal completo
          const channel: Channel = {
            id: `channel_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            name: cleanChannelName(currentEntry.name),
            url: currentEntry.url,
            logo: currentEntry.logo || generateFallbackLogo(currentEntry.name),
            category: categorizeChannel(currentEntry.name, currentEntry.group),
            description: generateDescription(currentEntry.name, currentEntry.group),
            language: normalizeLanguage(currentEntry.language),
            country: normalizeCountry(currentEntry.country),
            tvgId: currentEntry.tvgId,
            duration: currentEntry.duration
          };

          // Validar URL do stream
          if (isValidStreamUrl(channel.url)) {
            channels.push(channel);
          }

          currentEntry = {}; // Reset para próximo canal
        }
      }

      setProgress(100);
      setIsLoading(false);

      if (channels.length === 0) {
        throw new Error('Nenhum canal válido encontrado no arquivo M3U');
      }

      return channels;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao processar arquivo M3U';
      setError(errorMessage);
      setIsLoading(false);
      setProgress(0);
      return [];
    }
  }, []);

  const parseFromURL = useCallback(async (url: string): Promise<Channel[]> => {
    setIsLoading(true);
    setError(null);
    setProgress(0);

    try {
      // Validar URL
      if (!isValidM3UUrl(url)) {
        throw new Error('URL inválida. Deve ser uma URL HTTP/HTTPS válida');
      }

      setProgress(20);

      // Tentar múltiplas estratégias para carregar o M3U
      let content = '';
      let response: Response;

      try {
        // Estratégia 1: Direto do servidor proxy local
        const proxyUrl = `http://localhost:3001/proxy?url=${encodeURIComponent(url)}`;
        response = await fetch(proxyUrl, {
          method: 'GET',
          headers: {
            'Accept': 'application/vnd.apple.mpegurl, application/x-mpegurl, text/plain, */*',
            'Cache-Control': 'no-cache'
          }
        });

        if (response.ok) {
          content = await response.text();
          setProgress(60);
        } else {
          throw new Error('Proxy local falhou');
        }
      } catch (proxyError) {
        console.log('Proxy local falhou, tentando diretamente...', proxyError);
        
        // Estratégia 2: Direto (pode falhar por CORS)
        try {
          response = await fetch(url, {
            method: 'GET',
            headers: {
              'Accept': 'application/vnd.apple.mpegurl, application/x-mpegurl, text/plain, */*',
              'User-Agent': 'Mozilla/5.0 (compatible; M3U-Player/1.0)',
              'Cache-Control': 'no-cache'
            },
            mode: 'cors'
          });

          if (response.ok) {
            content = await response.text();
            setProgress(60);
          } else {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
          }
        } catch (directError) {
          console.log('Requisição direta falhou, tentando proxy público...', directError);
          
          // Estratégia 3: Usando proxy público CORS
          const corsProxies = [
            `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`,
            `https://cors-anywhere.herokuapp.com/${url}`,
            `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(url)}`
          ];

          for (const proxyUrl of corsProxies) {
            try {
              response = await fetch(proxyUrl, {
                method: 'GET',
                headers: {
                  'Accept': 'application/vnd.apple.mpegurl, application/x-mpegurl, text/plain, */*'
                }
              });

              if (response.ok) {
                content = await response.text();
                setProgress(60);
                break;
              }
            } catch (corsError) {
              console.log(`Proxy ${proxyUrl} falhou:`, corsError);
              continue;
            }
          }

          if (!content) {
            throw new Error('Não foi possível acessar a URL. Tente usar o servidor proxy local ou um arquivo local.');
          }
        }
      }

      if (!content || content.length < 10) {
        throw new Error('Arquivo M3U vazio ou muito pequeno');
      }

      return await parseM3U(content);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar URL M3U';
      setError(errorMessage);
      setIsLoading(false);
      setProgress(0);
      return [];
    }
  }, [parseM3U]);

  const parseFromFile = useCallback(async (file: File): Promise<Channel[]> => {
    setIsLoading(true);
    setError(null);
    setProgress(0);

    try {
      // Validar arquivo
      if (file.size > 10 * 1024 * 1024) { // 10MB máximo
        throw new Error('Arquivo muito grande. Máximo permitido: 10MB');
      }

      if (file.size === 0) {
        throw new Error('Arquivo vazio');
      }

      setProgress(20);

      const content = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          setProgress(50);
          resolve(e.target?.result as string);
        };
        reader.onerror = () => reject(new Error('Erro ao ler arquivo'));
        reader.readAsText(file, 'utf-8');
      });

      return await parseM3U(content);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao processar arquivo M3U';
      setError(errorMessage);
      setIsLoading(false);
      setProgress(0);
      return [];
    }
  }, [parseM3U]);

  return {
    parseM3U,
    parseFromURL,
    parseFromFile,
    isLoading,
    error,
    progress
  };
}

// Utilitários melhorados

function cleanChannelName(name: string): string {
  return name
    .replace(/^\[.*?\]\s*/, '') // Remove [tags] no início
    .replace(/\s*\(.*?\)\s*$/, '') // Remove (info) no final
    .replace(/\s+/g, ' ') // Normaliza espaços
    .trim();
}

function isValidStreamUrl(url: string): boolean {
  try {
    const urlObj = new URL(url);
    const validProtocols = ['http:', 'https:', 'rtmp:', 'rtmps:', 'rtsp:'];
    return validProtocols.includes(urlObj.protocol);
  } catch {
    return false;
  }
}

function isValidM3UUrl(url: string): boolean {
  try {
    const urlObj = new URL(url);
    return ['http:', 'https:'].includes(urlObj.protocol);
  } catch {
    return false;
  }
}

function normalizeLanguage(language?: string): string {
  if (!language) return 'Português';
  
  const langMap: { [key: string]: string } = {
    'pt': 'Português',
    'en': 'Inglês',
    'es': 'Espanhol',
    'fr': 'Francês',
    'de': 'Alemão',
    'it': 'Italiano'
  };

  const normalized = language.toLowerCase().substring(0, 2);
  return langMap[normalized] || language;
}

function normalizeCountry(country?: string): string {
  if (!country) return 'Brasil';
  
  const countryMap: { [key: string]: string } = {
    'br': 'Brasil',
    'pt': 'Portugal',
    'us': 'Estados Unidos',
    'uk': 'Reino Unido',
    'es': 'Espanha',
    'fr': 'França',
    'de': 'Alemanha',
    'it': 'Itália'
  };

  const normalized = country.toLowerCase().substring(0, 2);
  return countryMap[normalized] || country;
}

function generateDescription(name: string, group?: string): string {
  const cleanName = cleanChannelName(name);
  const category = group || 'Entretenimento';
  
  return `${cleanName} - ${category}. Stream de alta qualidade com reprodução estável e controles avançados.`;
}

// Função para categorizar canais automaticamente (melhorada)
function categorizeChannel(name: string, group?: string): string {
  const nameLower = name.toLowerCase();
  const groupLower = group?.toLowerCase() || '';

  // Categorias por grupo (prioridade alta)
  const groupCategories = [
    { keywords: ['movie', 'film', 'cinema'], category: 'Filmes' },
    { keywords: ['serie', 'series', 'tv show', 'drama'], category: 'Séries' },
    { keywords: ['sport', 'esport', 'football', 'soccer'], category: 'Esportes' },
    { keywords: ['news', 'notícia', 'jornal'], category: 'Notícias' },
    { keywords: ['kids', 'infantil', 'children'], category: 'Infantil' },
    { keywords: ['music', 'música', 'radio'], category: 'Música' },
    { keywords: ['documentary', 'documentário', 'discovery'], category: 'Documentários' },
    { keywords: ['adult', 'xxx', '+18'], category: 'Adulto' },
    { keywords: ['religion', 'religioso', 'gospel'], category: 'Religioso' },
    { keywords: ['internacional', 'international'], category: 'Internacional' }
  ];

  for (const { keywords, category } of groupCategories) {
    if (keywords.some(keyword => groupLower.includes(keyword))) {
      return category;
    }
  }

  // Categorias por nome do canal
  const nameCategories = [
    { keywords: ['globo', 'sbt', 'record', 'band', 'rede tv'], category: 'Canais Abertos' },
    { keywords: ['sport', 'fox sports', 'espn', 'premiere'], category: 'Esportes' },
    { keywords: ['news', 'jornal', 'cnn', 'globonews'], category: 'Notícias' },
    { keywords: ['cartoon', 'disney', 'nickelodeon', 'discovery kids'], category: 'Infantil' },
    { keywords: ['discovery', 'history', 'national geographic', 'animal planet'], category: 'Documentários' },
    { keywords: ['hbo', 'max', 'netflix', 'prime'], category: 'Filmes' },
    { keywords: ['anime', 'crunchyroll', 'funimation'], category: 'Anime' },
    { keywords: ['music', 'mtv', 'multishow'], category: 'Música' }
  ];

  for (const { keywords, category } of nameCategories) {
    if (keywords.some(keyword => nameLower.includes(keyword))) {
      return category;
    }
  }

  // Detectar filmes por padrões
  if (nameLower.includes('filme') || nameLower.includes('movie') || 
      nameLower.match(/\b(19|20)\d{2}\b/) ||
      nameLower.includes('cinema')) {
    if (nameLower.includes('terror') || nameLower.includes('horror')) return 'Terror';
    return 'Filmes';
  }

  // Detectar séries
  if (nameLower.includes('série') || nameLower.includes('series') || 
      nameLower.includes('temporada') || nameLower.includes('season') ||
      nameLower.includes('episódio') || nameLower.includes('episode')) {
    return 'Séries';
  }

  // Categoria padrão baseada no grupo ou nome
  if (groupLower) {
    return group || 'Entretenimento';
  }

  return 'Canais de TV';
}

// Função para gerar logo fallback (melhorada)
function generateFallbackLogo(channelName: string): string {
  const cleanName = cleanChannelName(channelName);
  const encodedName = encodeURIComponent(cleanName);
  const timestamp = Date.now();
  
  return `https://readdy.ai/api/search-image?query=$%7BencodedName%7D%20tv%20channel%20logo%20streaming%20platform%20professional%20branding%20modern%20design&width=400&height=600&seq=${timestamp}&orientation=portrait`;
}
