import React, { useState, useEffect } from 'react';

interface VideoBanner {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  videoUrl?: string;
  category: string;
  year: number;
  rating: string;
  quality: string;
  duration?: string;
  director?: string;
  cast?: string[];
  isActive: boolean;
}

const videoBanners: VideoBanner[] = [
  {
    id: 1,
    title: 'Capitão América: Admirável Mundo Novo',
    subtitle: 'Marvel Studios',
    description: 'Sam Wilson oficialmente assumiu o manto do Capitão América. Após conhecer o recém-eleito Presidente dos EUA Thaddeus Ross, ele se vê no meio de um incidente internacional que ameaça a segurança mundial.',
    imageUrl: 'https://readdy.ai/api/search-image?query=Captain%20America%20Brave%20New%20World%20Sam%20Wilson%20shield%20Marvel%20superhero%20patriotic%20red%20white%20blue%20stars%20stripes%20dramatic%20action%20cinematic%20poster%20style%20epic%20heroic&width=1920&height=1080&seq=capamerica2025&orientation=landscape',
    videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_5mb.mp4',
    category: 'Ação Superhero',
    year: 2025,
    rating: '12+',
    quality: '4K HDR',
    duration: '118 min',
    director: 'Julius Onah',
    cast: ['Anthony Mackie', 'Harrison Ford', 'Danny Ramirez', 'Shira Haas'],
    isActive: true
  },
  {
    id: 2,
    title: 'Mickey 17',
    subtitle: 'Bong Joon-ho',
    description: 'Mickey Barnes assinou contrato para trabalhar como "descartável" em uma colônia em um mundo gelado. Sempre que morre, ele renasce com a maioria de suas memórias intactas, mas algo dá errado.',
    imageUrl: 'https://readdy.ai/api/search-image?query=Mickey%2017%20sci-fi%20frozen%20planet%20ice%20world%20Robert%20Pattinson%20Bong%20Joon-ho%20clone%20regeneration%20futuristic%20dystopian%20dark%20cold%20atmosphere%20cinematic%20space%20thriller&width=1920&height=1080&seq=mickey172025&orientation=landscape',
    videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_3mb.mp4',
    category: 'Ficção Científica',
    year: 2025,
    rating: '16+',
    quality: '4K HDR',
    duration: '150 min',
    director: 'Bong Joon-ho',
    cast: ['Robert Pattinson', 'Naomi Ackie', 'Steven Yeun', 'Toni Collette'],
    isActive: true
  },
  {
    id: 3,
    title: 'Missão: Impossível – O Acerto Final',
    subtitle: 'Tom Cruise',
    description: 'Ethan Hunt e sua equipe da IMF embarcam em sua missão mais perigosa até agora: rastrear uma nova arma aterrorizante antes que ela caia em mãos erradas e mude o destino da humanidade.',
    imageUrl: 'https://readdy.ai/api/search-image?query=Mission%20Impossible%20Final%20Reckoning%20Tom%20Cruise%20Ethan%20Hunt%20action%20spy%20thriller%20motorcycle%20chase%20explosion%20IMF%20dramatic%20stunts%20cinematic%20poster%20intense&width=1920&height=1080&seq=mission2025&orientation=landscape',
    videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_4mb.mp4',
    category: 'Ação Espionagem',
    year: 2025,
    rating: '14+',
    quality: '4K HDR',
    duration: '163 min',
    director: 'Christopher McQuarrie',
    cast: ['Tom Cruise', 'Hayley Atwell', 'Ving Rhames', 'Simon Pegg'],
    isActive: true
  },
  {
    id: 4,
    title: 'Como Treinar o Seu Dragão',
    subtitle: 'Live-Action',
    description: 'A adaptação em live-action da querida animação da DreamWorks. Soluço descobre sua amizade com Banguela e aprende que nem tudo sobre dragões é o que parece nesta aventura épica.',
    imageUrl: 'https://readdy.ai/api/search-image?query=How%20to%20Train%20Your%20Dragon%20live%20action%20Hiccup%20Toothless%20Night%20Fury%20dragon%20Viking%20village%20friendship%20adventure%20fantasy%20realistic%20cinematic%20epic%20magical&width=1920&height=1080&seq=dragon2025&orientation=landscape',
    videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_2mb.mp4',
    category: 'Aventura Família',
    year: 2025,
    rating: 'Livre',
    quality: '4K HDR',
    duration: '104 min',
    director: 'Dean DeBlois',
    cast: ['Mason Thames', 'Nico Parker', 'Gerard Butler', 'Nick Frost'],
    isActive: true
  },
  {
    id: 5,
    title: 'Avatar: Fogo e Cinzas',
    subtitle: 'James Cameron',
    description: 'Jake Sully e sua família são forçados a deixar sua casa e explorar as diferentes regiões de Pandora. Quando uma antiga ameaça ressurge, Jake deve travar uma guerra difícil contra os humanos.',
    imageUrl: 'https://readdy.ai/api/search-image?query=Avatar%20Fire%20and%20Ash%20Pandora%20alien%20world%20Jake%20Sully%20Neytiri%20Na%20vi%20blue%20skin%20floating%20mountains%20bioluminescent%20forest%20James%20Cameron%20epic%20sci-fi%20fire%20elements&width=1920&height=1080&seq=avatar2025&orientation=landscape',
    videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4',
    category: 'Ficção Científica',
    year: 2025,
    rating: '12+',
    quality: '4K HDR',
    duration: '190 min',
    director: 'James Cameron',
    cast: ['Sam Worthington', 'Zoe Saldana', 'Sigourney Weaver', 'Stephen Lang'],
    isActive: true
  },
  {
    id: 6,
    title: 'Thunderbolts*',
    subtitle: 'Marvel Studios',
    description: 'Um grupo de vilões e anti-heróis da Marvel se unem em uma equipe improvável para uma missão perigosa. Yelena Belova lidera este esquadrão de desajustados em uma aventura cheia de ação.',
    imageUrl: 'https://readdy.ai/api/search-image?query=Thunderbolts%20Marvel%20villains%20anti-heroes%20Yelena%20Belova%20Winter%20Soldier%20Red%20Guardian%20team%20dark%20superhero%20action%20cinematic%20poster%20style%20dynamic%20group&width=1920&height=1080&seq=thunderbolts2025&orientation=landscape',
    category: 'Ação Superhero',
    year: 2025,
    rating: '14+',
    quality: '4K HDR',
    duration: '127 min',
    director: 'Jake Schreier',
    cast: ['Florence Pugh', 'Sebastian Stan', 'David Harbour', 'Wyatt Russell'],
    isActive: true
  },
  {
    id: 7,
    title: 'Jurassic World: Recomeço',
    subtitle: 'Universal Pictures',
    description: 'Uma nova era para a franquia Jurassic. Cinco anos após os eventos de Dominion, uma nova aventura começa com dinossauros e humanos coexistindo no mundo moderno de forma perigosa.',
    imageUrl: 'https://readdy.ai/api/search-image?query=Jurassic%20World%20Rebirth%20dinosaurs%20T-Rex%20Velociraptor%20prehistoric%20creatures%20modern%20world%20coexistence%20adventure%20thriller%20cinematic%20jungle%20urban%20environment&width=1920&height=1080&seq=jurassic2025&orientation=landscape',
    videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_5mb.mp4',
    category: 'Aventura Ação',
    year: 2025,
    rating: '12+',
    quality: '4K HDR',
    duration: '142 min',
    director: 'Gareth Edwards',
    cast: ['Scarlett Johansson', 'Jonathan Bailey', 'Mahershala Ali', 'Rupert Friend'],
    isActive: true
  },
  {
    id: 8,
    title: 'Wicked: Parte 2 (For Good)',
    subtitle: 'Musical',
    description: 'A conclusão épica da história de Elphaba e Glinda. A segunda parte explora as consequências de suas escolhas e o verdadeiro significado da amizade e do sacrifício em Oz.',
    imageUrl: 'https://readdy.ai/api/search-image?query=Wicked%20Part%202%20For%20Good%20Elphaba%20Glinda%20Broadway%20musical%20Oz%20witches%20friendship%20emerald%20city%20theatrical%20dramatic%20colorful%20magical%20fantasy%20spectacular&width=1920&height=1080&seq=wicked2025&orientation=landscape',
    videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_3mb.mp4',
    category: 'Musical Drama',
    year: 2025,
    rating: 'Livre',
    quality: '4K HDR',
    duration: '155 min',
    director: 'Jon M. Chu',
    cast: ['Cynthia Erivo', 'Ariana Grande', 'Jonathan Bailey', 'Ethan Slater'],
    isActive: true
  },
  {
    id: 9,
    title: 'Superman: Legacy',
    subtitle: 'DC Studios',
    description: 'Uma nova versão do Homem de Aço para uma nova era. Clark Kent equilibra sua herança kryptoniana com sua educação humana para se tornar o símbolo de esperança que o mundo precisa.',
    imageUrl: 'https://readdy.ai/api/search-image?query=Superman%20Legacy%20Clark%20Kent%20Man%20of%20Steel%20cape%20red%20blue%20yellow%20S%20symbol%20Metropolis%20hope%20hero%20DC%20Comics%20cinematic%20heroic%20inspiring%20powerful%20classic&width=1920&height=1080&seq=superman2025&orientation=landscape',
    videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_4mb.mp4',
    category: 'Superhero Ação',
    year: 2025,
    rating: '12+',
    quality: '4K HDR',
    duration: '135 min',
    director: 'James Gunn',
    cast: ['David Corenswet', 'Rachel Brosnahan', 'Nicholas Hoult', 'Edi Gathegi'],
    isActive: true
  },
  {
    id: 10,
    title: 'Chico Bento e a Goiabeira Maraviósa',
    subtitle: 'Mauricio de Sousa',
    description: 'A primeira aventura cinematográfica do personagem de Mauricio de Sousa. Chico Bento embarca em uma jornada mágica para salvar a goiabeira especial de sua vila da destruição.',
    imageUrl: 'https://readdy.ai/api/search-image?query=Chico%20Bento%20Brazilian%20character%20Mauricio%20de%20Sousa%20countryside%20farm%20goiaba%20tree%20rural%20Brazil%20family%20comedy%20colorful%20animation%20style%20live%20action%20magical%20adventure&width=1920&height=1080&seq=chicobento2025&orientation=landscape',
    category: 'Família Comédia',
    year: 2025,
    rating: 'Livre',
    quality: 'HD',
    duration: '95 min',
    director: 'Fernando Fraiha',
    cast: ['Isaac Amendoim', 'Anna Julia Dias', 'Guilherme Tavares', 'Taís Araújo'],
    isActive: true
  }
];

interface VideoBannerManagerProps {
  onSelectBanner?: (banner: VideoBanner) => void;
}

const VideoBannerManager: React.FC<VideoBannerManagerProps> = ({ onSelectBanner }) => {
  const [banners, setBanners] = useState<VideoBanner[]>(videoBanners);
  const [selectedBanner, setSelectedBanner] = useState<VideoBanner | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('Todos');

  const categories = ['Todos', ...new Set(banners.map(banner => banner.category))];

  const filteredBanners = banners.filter(banner => {
    const matchesSearch = banner.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         banner.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'Todos' || banner.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const handleSelectBanner = (banner: VideoBanner) => {
    setSelectedBanner(banner);
    onSelectBanner?.(banner);
  };

  const toggleBannerStatus = (id: number) => {
    setBanners(prev => prev.map(banner => 
      banner.id === id ? { ...banner, isActive: !banner.isActive } : banner
    ));
  };

  return (
    <div className="p-6 bg-gray-900 min-h-screen text-white">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Gerenciar Banners com Vídeo</h1>
          <p className="text-gray-400">Configure os banners principais com suporte a vídeo de fundo</p>
        </div>

        {/* Controls */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Buscar por título ou descrição..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-red-500"
            />
          </div>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-red-500"
          >
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-gray-800 p-4 rounded-lg">
            <div className="text-2xl font-bold text-red-500">{banners.length}</div>
            <div className="text-gray-400 text-sm">Total de Banners</div>
          </div>
          <div className="bg-gray-800 p-4 rounded-lg">
            <div className="text-2xl font-bold text-green-500">{banners.filter(b => b.isActive).length}</div>
            <div className="text-gray-400 text-sm">Banners Ativos</div>
          </div>
          <div className="bg-gray-800 p-4 rounded-lg">
            <div className="text-2xl font-bold text-blue-500">{banners.filter(b => b.videoUrl).length}</div>
            <div className="text-gray-400 text-sm">Com Vídeo</div>
          </div>
          <div className="bg-gray-800 p-4 rounded-lg">
            <div className="text-2xl font-bold text-yellow-500">{categories.length - 1}</div>
            <div className="text-gray-400 text-sm">Categorias</div>
          </div>
        </div>

        {/* Banner Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredBanners.map(banner => (
            <div key={banner.id} className="bg-gray-800 rounded-lg overflow-hidden hover:bg-gray-750 transition-colors">
              {/* Image/Video Preview */}
              <div className="relative aspect-video overflow-hidden">
                <img
                  src={banner.imageUrl}
                  alt={banner.title}
                  className="w-full h-full object-cover"
                  style={{ width: '100%', height: '100%' }}
                />
                {banner.videoUrl && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center">
                      <i className="ri-play-fill text-white text-xl"></i>
                    </div>
                  </div>
                )}
                <div className="absolute top-2 right-2 flex gap-2">
                  {banner.videoUrl && (
                    <span className="bg-red-600 text-white px-2 py-1 rounded text-xs font-semibold">
                      VÍDEO
                    </span>
                  )}
                  <span className={`px-2 py-1 rounded text-xs font-semibold ${
                    banner.isActive ? 'bg-green-600 text-white' : 'bg-gray-600 text-gray-300'
                  }`}>
                    {banner.isActive ? 'ATIVO' : 'INATIVO'}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-red-600 text-white px-2 py-1 rounded text-xs font-semibold">
                    {banner.category}
                  </span>
                  <span className="text-gray-400 text-xs">{banner.year}</span>
                  <span className="bg-yellow-500 text-black px-2 py-1 rounded text-xs font-bold">
                    {banner.quality}
                  </span>
                </div>

                <h3 className="font-bold text-lg mb-1 line-clamp-2">{banner.title}</h3>
                <p className="text-gray-400 text-sm mb-1">{banner.subtitle}</p>
                <p className="text-gray-300 text-sm mb-3 line-clamp-2">{banner.description}</p>

                {/* Details */}
                <div className="text-xs text-gray-400 mb-4 space-y-1">
                  {banner.duration && <div>Duração: {banner.duration}</div>}
                  {banner.director && <div>Diretor: {banner.director}</div>}
                  {banner.cast && <div>Elenco: {banner.cast.slice(0, 2).join(', ')}...</div>}
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={() => handleSelectBanner(banner)}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Usar Banner
                  </button>
                  <button
                    onClick={() => toggleBannerStatus(banner.id)}
                    className={`px-3 py-2 rounded text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      banner.isActive
                        ? 'bg-gray-600 hover:bg-gray-700 text-white'
                        : 'bg-green-600 hover:bg-green-700 text-white'
                    }`}
                  >
                    {banner.isActive ? 'Desativar' : 'Ativar'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredBanners.length === 0 && (
          <div className="text-center py-12">
            <i className="ri-search-line text-4xl text-gray-600 mb-4"></i>
            <h3 className="text-xl font-semibold text-gray-400 mb-2">Nenhum banner encontrado</h3>
            <p className="text-gray-500">Tente ajustar os filtros de busca</p>
          </div>
        )}

        {/* Selected Banner Preview */}
        {selectedBanner && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-900 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-2xl font-bold">Pré-visualização do Banner</h2>
                  <button
                    onClick={() => setSelectedBanner(null)}
                    className="w-8 h-8 bg-gray-700 hover:bg-gray-600 rounded-full flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <i className="ri-close-line text-white"></i>
                  </button>
                </div>

                <div className="aspect-video rounded-lg overflow-hidden mb-4">
                  {selectedBanner.videoUrl ? (
                    <video
                      className="w-full h-full object-cover"
                      style={{ width: '100%', height: '100%' }}
                      controls
                      poster={selectedBanner.imageUrl}
                    >
                      <source src={selectedBanner.videoUrl} type="video/mp4" />
                    </video>
                  ) : (
                    <img
                      src={selectedBanner.imageUrl}
                      alt={selectedBanner.title}
                      className="w-full h-full object-cover"
                      style={{ width: '100%', height: '100%' }}
                    />
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-xl font-bold mb-2">{selectedBanner.title}</h3>
                    <p className="text-gray-400 mb-4">{selectedBanner.subtitle}</p>
                    <p className="text-gray-300 mb-4">{selectedBanner.description}</p>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div><span className="text-gray-400">Categoria:</span> {selectedBanner.category}</div>
                    <div><span className="text-gray-400">Ano:</span> {selectedBanner.year}</div>
                    <div><span className="text-gray-400">Classificação:</span> {selectedBanner.rating}</div>
                    <div><span className="text-gray-400">Qualidade:</span> {selectedBanner.quality}</div>
                    {selectedBanner.duration && <div><span className="text-gray-400">Duração:</span> {selectedBanner.duration}</div>}
                    {selectedBanner.director && <div><span className="text-gray-400">Diretor:</span> {selectedBanner.director}</div>}
                    {selectedBanner.cast && (
                      <div><span className="text-gray-400">Elenco:</span> {selectedBanner.cast.join(', ')}</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoBannerManager;
