
import { Channel } from '../types/iptv';

export const channels: Channel[] = [
  // Canais de TV - Com streams funcionais para teste
  {
    id: '1',
    name: 'Globo HD',
    logo: 'https://ui-avatars.com/api/?name=Globo&background=0055AA&color=fff&size=100',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    group: 'TV Aberta',
    category: 'entretenimento',
    description: 'Canal principal da Rede Globo com programação diversificada'
  },
  {
    id: '2',
    name: 'SBT',
    logo: 'https://ui-avatars.com/api/?name=SBT&background=FF6600&color=fff&size=100',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    group: 'TV Aberta',
    category: 'entretenimento',
    description: 'Sistema Brasileiro de Televisão'
  },
  {
    id: '3',
    name: 'Record TV',
    logo: 'https://ui-avatars.com/api/?name=Record&background=CC0000&color=fff&size=100',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    group: 'TV Aberta',
    category: 'entretenimento',
    description: 'Rede Record de Televisão'
  },
  {
    id: '4',
    name: 'Band',
    logo: 'https://ui-avatars.com/api/?name=Band&background=0066CC&color=fff&size=100',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    group: 'TV Aberta',
    category: 'entretenimento',
    description: 'Rede Bandeirantes de Televisão'
  },
  {
    id: '5',
    name: 'RedeTV!',
    logo: 'https://ui-avatars.com/api/?name=RedeTV&background=990033&color=fff&size=100',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    group: 'TV Aberta',
    category: 'entretenimento',
    description: 'RedeTV! - Televisão independente'
  },
  
  // Canais de Esportes
  {
    id: '6',
    name: 'ESPN Brasil',
    logo: 'https://ui-avatars.com/api/?name=ESPN&background=FF0000&color=fff&size=100',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
    group: 'Esportes',
    category: 'esportes',
    description: 'Canal esportivo da ESPN no Brasil'
  },
  {
    id: '7',
    name: 'SporTV',
    logo: 'https://ui-avatars.com/api/?name=SporTV&background=0055AA&color=fff&size=100',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
    group: 'Esportes',
    category: 'esportes',
    description: 'Canal de esportes do Grupo Globo'
  },
  {
    id: '8',
    name: 'Fox Sports',
    logo: 'https://ui-avatars.com/api/?name=Fox&background=FF6600&color=fff&size=100',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
    group: 'Esportes',
    category: 'esportes',
    description: 'Canal esportivo Fox Sports'
  },
  
  // Canais Infantis
  {
    id: '9',
    name: 'Cartoon Network',
    logo: 'https://ui-avatars.com/api/?name=Cartoon&background=00CCFF&color=fff&size=100',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4',
    group: 'Infantil',
    category: 'kids',
    description: 'Desenhos animados e programação infantil'
  },
  {
    id: '10',
    name: 'Discovery Kids',
    logo: 'https://ui-avatars.com/api/?name=Discovery&background=66CC00&color=fff&size=100',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    group: 'Infantil',
    category: 'kids',
    description: 'Programação educativa para crianças'
  },
  
  // Canais de Filmes
  {
    id: '11',
    name: 'Telecine Premium',
    logo: 'https://ui-avatars.com/api/?name=Telecine&background=990000&color=fff&size=100',
    url: 'https://bitdash-a.akamaihd.net/content/sintel/hls/playlist.m3u8',
    group: 'Filmes',
    category: 'movies',
    description: 'Filmes blockbusters e lançamentos'
  },
  {
    id: '12',
    name: 'Cinemax',
    logo: 'https://ui-avatars.com/api/?name=Cinemax&background=CC6600&color=fff&size=100',
    url: 'https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8',
    group: 'Filmes',
    category: 'movies',
    description: 'Cinema premium 24 horas'
  },
  
  // Canais de Séries
  {
    id: '13',
    name: 'Universal Channel',
    logo: 'https://ui-avatars.com/api/?name=Universal&background=6600CC&color=fff&size=100',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    group: 'Séries',
    category: 'series',
    description: 'Séries internacionais e nacionais'
  },
  {
    id: '14',
    name: 'AXN',
    logo: 'https://ui-avatars.com/api/?name=AXN&background=000000&color=fff&size=100',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    group: 'Séries',
    category: 'series',
    description: 'Séries de ação e suspense'
  },
  
  // Canais de Notícias
  {
    id: '15',
    name: 'GloboNews',
    logo: 'https://ui-avatars.com/api/?name=GloboNews&background=0055AA&color=fff&size=100',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    group: 'Notícias',
    category: 'news',
    description: 'Notícias 24 horas do Grupo Globo'
  },
  {
    id: '16',
    name: 'CNN Brasil',
    logo: 'https://ui-avatars.com/api/?name=CNN&background=CC0000&color=fff&size=100',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    group: 'Notícias',
    category: 'news',
    description: 'CNN Brasil - Notícias internacionais'
  },
  
  // Canais Gerais
  {
    id: '17',
    name: 'Discovery Channel',
    logo: 'https://ui-avatars.com/api/?name=Discovery&background=0099CC&color=fff&size=100',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    group: 'Documentários',
    category: 'geral',
    description: 'Documentários e programas educativos'
  },
  {
    id: '18',
    name: 'National Geographic',
    logo: 'https://ui-avatars.com/api/?name=NatGeo&background=FFCC00&color=000&size=100',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
    group: 'Documentários',
    category: 'geral',
    description: 'Natureza, ciência e exploração'
  },
  
  // Canais Adicionais para teste
  {
    id: '19',
    name: 'AppPito Cinema',
    logo: 'https://ui-avatars.com/api/?name=AppPito&background=DC2626&color=fff&size=100',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
    group: 'AppPito Originals',
    category: 'movies',
    description: 'Canal exclusivo AppPito com filmes selecionados'
  },
  {
    id: '20',
    name: 'AppPito Séries',
    logo: 'https://ui-avatars.com/api/?name=AppPito+S&background=DC2626&color=fff&size=100',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
    group: 'AppPito Originals',
    category: 'series',
    description: 'Canal exclusivo AppPito com séries premium'
  }
];

// Exportar também como mockChannels para compatibilidade
export const mockChannels = channels;