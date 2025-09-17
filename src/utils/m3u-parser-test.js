
// Versão para testes do parser M3U (sem React hooks)

function parseM3UContent(m3uContent) {
  if (!m3uContent.includes('#EXTM3U') && !m3uContent.includes('#EXTINF')) {
    throw new Error('Arquivo não é um M3U válido. Deve conter #EXTM3U ou #EXTINF');
  }

  const lines = m3uContent.split('\n').map(line => line.trim()).filter(line => line);
  const channels = [];
  let currentEntry = {};

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.startsWith('#EXTINF:')) {
      const infoMatch = line.match(/#EXTINF:(-?\d+)(?:.*?),(.*)/);
      if (infoMatch) {
        currentEntry.duration = parseInt(infoMatch[1]);
        currentEntry.name = infoMatch[2].trim();

        // Extrair atributos
        const extractAttribute = (attrName) => {
          const regex = new RegExp(`${attrName}="([^"]*)"`, 'i');
          const match = line.match(regex);
          return match ? match[1] : null;
        };

        currentEntry.logo = extractAttribute('tvg-logo');
        currentEntry.group = extractAttribute('group-title');
        currentEntry.tvgId = extractAttribute('tvg-id') || extractAttribute('tvg-name');
        currentEntry.country = extractAttribute('tvg-country');
        currentEntry.language = extractAttribute('tvg-language');
      }
    }
    else if ((line.startsWith('http') || line.startsWith('rtmp') || line.startsWith('rtsp')) && currentEntry.name) {
      currentEntry.url = line;

      const channel = {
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

      if (isValidStreamUrl(channel.url)) {
        channels.push(channel);
      }

      currentEntry = {};
    }
  }

  if (channels.length === 0) {
    throw new Error('Nenhum canal válido encontrado no arquivo M3U');
  }

  return channels;
}

function cleanChannelName(name) {
  return name
    .replace(/^\[.*?\]\s*/, '')
    .replace(/\s*\(.*?\)\s*$/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function isValidStreamUrl(url) {
  try {
    const urlObj = new URL(url);
    const validProtocols = ['http:', 'https:', 'rtmp:', 'rtmps:', 'rtsp:'];
    return validProtocols.includes(urlObj.protocol);
  } catch {
    return false;
  }
}

function normalizeLanguage(language) {
  if (!language) return 'Português';
  
  const langMap = {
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

function normalizeCountry(country) {
  if (!country) return 'Brasil';
  
  const countryMap = {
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

function generateDescription(name, group) {
  const cleanName = cleanChannelName(name);
  const category = group || 'Entretenimento';
  
  return `${cleanName} - ${category}. Stream de alta qualidade com reprodução estável e controles avançados.`;
}

function categorizeChannel(name, group) {
  const nameLower = name.toLowerCase();
  const groupLower = group?.toLowerCase() || '';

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

  if (nameLower.includes('filme') || nameLower.includes('movie') || 
      nameLower.match(/\b(19|20)\d{2}\b/) ||
      nameLower.includes('cinema')) {
    if (nameLower.includes('terror') || nameLower.includes('horror')) return 'Terror';
    return 'Filmes';
  }

  if (nameLower.includes('série') || nameLower.includes('series') || 
      nameLower.includes('temporada') || nameLower.includes('season') ||
      nameLower.includes('episódio') || nameLower.includes('episode')) {
    return 'Séries';
  }

  if (groupLower) {
    return group || 'Entretenimento';
  }

  return 'Canais de TV';
}

function generateFallbackLogo(channelName) {
  const cleanName = cleanChannelName(channelName);
  const encodedName = encodeURIComponent(cleanName);
  const timestamp = Date.now();
  
  return `https://readdy.ai/api/search-image?query=${encodedName}%20tv%20channel%20logo%20streaming%20platform%20professional%20branding%20modern%20design&width=400&height=600&seq=${timestamp}&orientation=portrait`;
}

module.exports = {
  parseM3UContent,
  categorizeChannel,
  isValidStreamUrl,
  cleanChannelName,
  generateFallbackLogo
};
