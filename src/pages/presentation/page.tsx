
import React, { useState } from 'react';
import { Link } from 'react-router-dom';

interface ColorTheme {
  name: string;
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  gradient: string;
}

const colorThemes: ColorTheme[] = [
  {
    name: 'Original',
    primary: '#ef4444',
    secondary: '#1f2937',
    accent: '#3b82f6',
    background: '#111827',
    gradient: 'from-red-600 to-yellow-500'
  },
  {
    name: 'Ocean Blue',
    primary: '#0ea5e9',
    secondary: '#0f172a',
    accent: '#06b6d4',
    background: '#020617',
    gradient: 'from-blue-600 to-cyan-500'
  },
  {
    name: 'Forest Green',
    primary: '#10b981',
    secondary: '#064e3b',
    accent: '#34d399',
    background: '#022c22',
    gradient: 'from-green-600 to-emerald-500'
  },
  {
    name: 'Purple Dream',
    primary: '#8b5cf6',
    secondary: '#581c87',
    accent: '#a78bfa',
    background: '#2e1065',
    gradient: 'from-purple-600 to-pink-500'
  },
  {
    name: 'Orange Fire',
    primary: '#f97316',
    secondary: '#9a3412',
    accent: '#fb923c',
    background: '#431407',
    gradient: 'from-orange-600 to-red-500'
  },
  {
    name: 'Pink Rose',
    primary: '#ec4899',
    secondary: '#831843',
    accent: '#f472b6',
    background: '#500724',
    gradient: 'from-pink-600 to-rose-500'
  }
];

const features = [
  {
    title: 'Streaming IPTV',
    description: 'Canais HD/4K profissionais com qualidade superior',
    icon: 'ri-tv-line',
    color: 'text-red-400',
    bgColor: 'bg-red-500/10',
    route: '/channels',
    details: ['Mais de 1000 canais', 'Qualidade 4K', 'Stream estável']
  },
  {
    title: 'Filmes & Séries',
    description: 'Catálogo extenso com últimos lançamentos',
    icon: 'ri-movie-line',
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/10',
    route: '/movies',
    details: ['Catálogo atualizado', 'Legendas PT/BR', 'Múltiplas qualidades']
  },
  {
    title: 'Esportes ao Vivo',
    description: 'Transmissões esportivas em tempo real',
    icon: 'ri-football-line',
    color: 'text-green-400',
    bgColor: 'bg-green-500/10',
    route: '/sports',
    details: ['Futebol internacional', 'Eventos ao vivo', 'Múltiplas câmeras']
  },
  {
    title: 'Notícias 24h',
    description: 'Canais informativos nacionais e internacionais',
    icon: 'ri-newspaper-line',
    color: 'text-purple-400',
    bgColor: 'bg-purple-500/10',
    route: '/news',
    details: ['Canais globais', 'Notícias em tempo real', 'Múltiplos idiomas']
  },
  {
    title: 'Conteúdo Infantil',
    description: 'Área segura e educativa para crianças',
    icon: 'ri-bear-smile-line',
    color: 'text-yellow-400',
    bgColor: 'bg-yellow-500/10',
    route: '/kids',
    details: ['Conteúdo seguro', 'Desenhos educativos', 'Controle parental']
  },
  {
    title: 'Painel Admin',
    description: 'Sistema completo de administração',
    icon: 'ri-settings-3-line',
    color: 'text-indigo-400',
    bgColor: 'bg-indigo-500/10',
    route: '/admin',
    details: ['Gestão completa', 'Analytics avançado', 'Controle total']
  }
];

const PresentationPage: React.FC = () => {
  const [selectedTheme, setSelectedTheme] = useState<ColorTheme>(colorThemes[0]);
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);

  const applyTheme = (theme: ColorTheme) => {
    setSelectedTheme(theme);
    document.documentElement.style.setProperty('--primary-color', theme.primary);
    document.documentElement.style.setProperty('--secondary-color', theme.secondary);
    document.documentElement.style.setProperty('--accent-color', theme.accent);
    document.documentElement.style.setProperty('--background-color', theme.background);
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white transition-all duration-1000`}>
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/60 to-transparent z-10"></div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900/20 via-purple-900/20 to-pink-900/20"></div>
        
        <div className="relative z-20 max-w-7xl mx-auto px-4 py-24">
          <div className="text-center space-y-8">
            <div className="inline-block">
              <h1 className={`text-6xl md:text-8xl font-bold bg-gradient-to-r ${selectedTheme.gradient} bg-clip-text text-transparent mb-4 animate-pulse`}>
                PUBLIXY IPTV
              </h1>
              <div className="h-1 bg-gradient-to-r from-transparent via-white to-transparent rounded-full"></div>
            </div>
            
            <p className="text-xl md:text-2xl text-gray-300 max-w-4xl mx-auto leading-relaxed">
              A plataforma mais avançada de streaming IPTV do Brasil. Com tecnologia de ponta, 
              interface intuitiva e milhares de canais em qualidade 4K. Experimente a revolução 
              do entretenimento digital com recursos únicos de personalização.
            </p>

            <div className="flex flex-wrap justify-center gap-6 pt-8">
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-center transform hover:scale-105 transition-all duration-300">
                <div className="text-3xl font-bold text-yellow-400">1000+</div>
                <div className="text-sm text-gray-300">Canais HD/4K</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-center transform hover:scale-105 transition-all duration-300">
                <div className="text-3xl font-bold text-green-400">99.9%</div>
                <div className="text-sm text-gray-300">Uptime</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-center transform hover:scale-105 transition-all duration-300">
                <div className="text-3xl font-bold text-blue-400">24/7</div>
                <div className="text-sm text-gray-300">Suporte</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-center transform hover:scale-105 transition-all duration-300">
                <div className="text-3xl font-bold text-purple-400">Premium</div>
                <div className="text-sm text-gray-300">Qualidade</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Recursos <span className={`bg-gradient-to-r ${selectedTheme.gradient} bg-clip-text text-transparent`}>Exclusivos</span>
          </h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Descubra todas as funcionalidades que fazem da PUBLIXY IPTV a melhor plataforma de streaming do mercado
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Link
              key={index}
              to={feature.route}
              className="group relative"
              onMouseEnter={() => setHoveredCard(index)}
              onMouseLeave={() => setHoveredCard(null)}
            >
              <div className="relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/20 transform transition-all duration-500 hover:scale-105 hover:rotate-1 group-hover:shadow-2xl group-hover:shadow-purple-500/20">
                <div className="absolute inset-0 bg-gradient-to-br from-transparent to-black/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                
                <div className="relative z-10">
                  <div className={`inline-flex items-center justify-center w-16 h-16 ${feature.bgColor} rounded-2xl mb-6 group-hover:scale-110 transition-transform duration-300`}>
                    <i className={`${feature.icon} text-2xl ${feature.color} group-hover:rotate-12 transition-transform duration-300`}></i>
                  </div>
                  
                  <h3 className="text-2xl font-bold mb-4 group-hover:text-white transition-colors duration-300">
                    {feature.title}
                  </h3>
                  
                  <p className="text-gray-300 mb-6 group-hover:text-gray-200 transition-colors duration-300">
                    {feature.description}
                  </p>
                  
                  <div className={`space-y-2 opacity-0 max-h-0 overflow-hidden group-hover:opacity-100 group-hover:max-h-40 transition-all duration-500 ${hoveredCard === index ? 'opacity-100 max-h-40' : ''}`}>
                    {feature.details.map((detail, idx) => (
                      <div key={idx} className="flex items-center text-sm text-gray-400">
                        <i className="ri-check-line text-green-400 mr-2"></i>
                        {detail}
                      </div>
                    ))}
                  </div>
                  
                  <div className="mt-6 flex items-center text-blue-400 group-hover:text-blue-300 transition-colors duration-300">
                    <span className="text-sm font-medium mr-2">Explorar</span>
                    <i className="ri-arrow-right-line group-hover:translate-x-2 transition-transform duration-300"></i>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Color Theme Simulator */}
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Personalize <span className={`bg-gradient-to-r ${selectedTheme.gradient} bg-clip-text text-transparent`}>Sua Experiência</span>
          </h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto mb-12">
            Teste nossa funcionalidade exclusiva de temas personalizáveis. Clique em uma cor abaixo e veja a interface mudar em tempo real!
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Computer Mockup */}
          <div className="relative">
            <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-3xl p-8 shadow-2xl">
              <div className="bg-black rounded-2xl p-4 shadow-inner">
                <div className="flex items-center space-x-2 mb-4">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                </div>
                
                {/* Mini Interface Preview */}
                <div className="bg-gray-900 rounded-xl p-6 min-h-[300px] transition-all duration-1000" style={{
                  background: `linear-gradient(135deg, ${selectedTheme.background}dd, ${selectedTheme.secondary}dd)`
                }}>
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-2xl font-bold" style={{ color: selectedTheme.primary }}>
                      PUBLIXY
                    </h3>
                    <div className="flex space-x-2">
                      <div className="w-8 h-8 rounded-lg" style={{ backgroundColor: selectedTheme.primary }}></div>
                      <div className="w-8 h-8 bg-gray-600 rounded-lg"></div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
                        <div className="w-full h-16 rounded mb-2" style={{ backgroundColor: `${selectedTheme.accent}40` }}></div>
                        <div className="h-2 bg-white/20 rounded mb-1"></div>
                        <div className="h-2 bg-white/10 rounded w-3/4"></div>
                      </div>
                    ))}
                  </div>
                  
                  <div className="flex space-x-4">
                    <button 
                      className="px-6 py-3 rounded-xl font-medium transition-all duration-300 hover:scale-105"
                      style={{ backgroundColor: selectedTheme.primary, color: 'white' }}
                    >
                      Assistir Agora
                    </button>
                    <button 
                      className="px-6 py-3 rounded-xl font-medium border-2 transition-all duration-300 hover:scale-105"
                      style={{ borderColor: selectedTheme.accent, color: selectedTheme.accent }}
                    >
                      Saiba Mais
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Color Palette */}
          <div className="space-y-8">
            <div className="text-center">
              <h3 className="text-2xl font-bold mb-4">Paleta de Cores</h3>
              <p className="text-gray-300 mb-8">
                Clique em qualquer cor para ver a transformação instantânea da interface
              </p>
            </div>

            <div className="grid grid-cols-2 gap-6">
              {colorThemes.map((theme, index) => (
                <button
                  key={index}
                  onClick={() => applyTheme(theme)}
                  className={`group relative p-6 rounded-2xl border-2 transition-all duration-300 hover:scale-105 ${
                    selectedTheme.name === theme.name 
                      ? 'border-white shadow-lg shadow-white/20' 
                      : 'border-white/20 hover:border-white/40'
                  }`}
                  style={{
                    background: `linear-gradient(135deg, ${theme.primary}20, ${theme.accent}20)`
                  }}
                >
                  <div className="flex items-center space-x-4">
                    <div className="flex space-x-2">
                      <div 
                        className="w-8 h-8 rounded-full border-2 border-white/30 group-hover:scale-110 transition-transform duration-300"
                        style={{ backgroundColor: theme.primary }}
                      ></div>
                      <div 
                        className="w-8 h-8 rounded-full border-2 border-white/30 group-hover:scale-110 transition-transform duration-300"
                        style={{ backgroundColor: theme.accent }}
                      ></div>
                    </div>
                    <div className="text-left">
                      <div className="font-bold text-white">{theme.name}</div>
                      <div className="text-sm text-gray-300">Tema {theme.name.toLowerCase()}</div>
                    </div>
                  </div>
                  
                  {selectedTheme.name === theme.name && (
                    <div className="absolute -top-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                      <i className="ri-check-line text-white text-sm"></i>
                    </div>
                  )}
                </button>
              ))}
            </div>

            <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10">
              <h4 className="font-bold mb-3">Tema Atual: {selectedTheme.name}</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-300">Primária:</span>
                  <span style={{ color: selectedTheme.primary }}>{selectedTheme.primary}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Secundária:</span>
                  <span style={{ color: selectedTheme.secondary }}>{selectedTheme.secondary}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Destaque:</span>
                  <span style={{ color: selectedTheme.accent }}>{selectedTheme.accent}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Technology Stack */}
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Tecnologia <span className={`bg-gradient-to-r ${selectedTheme.gradient} bg-clip-text text-transparent`}>Avançada</span>
          </h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Desenvolvido com as mais modernas tecnologias para garantir performance, segurança e escalabilidade
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { name: 'React 18', icon: 'ri-reactjs-line', color: 'text-cyan-400' },
            { name: 'TypeScript', icon: 'ri-code-s-slash-line', color: 'text-blue-400' },
            { name: 'Tailwind CSS', icon: 'ri-palette-line', color: 'text-teal-400' },
            { name: 'Supabase', icon: 'ri-database-2-line', color: 'text-green-400' }
          ].map((tech, index) => (
            <div key={index} className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 text-center border border-white/10 hover:border-white/30 transition-all duration-300 hover:scale-105">
              <i className={`${tech.icon} text-4xl ${tech.color} mb-4 block`}></i>
              <h3 className="font-bold text-white">{tech.name}</h3>
            </div>
          ))}
        </div>
      </div>

      {/* Call to Action */}
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="text-center bg-gradient-to-r from-white/10 to-white/5 backdrop-blur-sm rounded-3xl p-12 border border-white/20">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Pronto para <span className={`bg-gradient-to-r ${selectedTheme.gradient} bg-clip-text text-transparent`}>Começar?</span>
          </h2>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Junte-se a milhares de usuários que já descobriram a melhor experiência de streaming IPTV
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/home"
              className="px-8 py-4 rounded-xl font-bold text-white transition-all duration-300 hover:scale-105 hover:shadow-lg whitespace-nowrap"
              style={{ backgroundColor: selectedTheme.primary }}
            >
              <i className="ri-play-line mr-2"></i>
              Começar Agora
            </Link>
            <Link
              to="/channels"
              className="px-8 py-4 rounded-xl font-bold border-2 transition-all duration-300 hover:scale-105 whitespace-nowrap"
              style={{ borderColor: selectedTheme.accent, color: selectedTheme.accent }}
            >
              <i className="ri-tv-line mr-2"></i>
              Ver Canais
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PresentationPage;
