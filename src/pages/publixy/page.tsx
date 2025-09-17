import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';

interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  duration: string;
  features: string[];
  popular?: boolean;
  badge?: string;
  color: string;
  icon: string;
  discount?: string;
  bonus?: string[];
}

interface Testimonial {
  id: string;
  name: string;
  avatar: string;
  rating: number;
  comment: string;
  plan: string;
  location: string;
  verified: boolean;
}

interface Benefit {
  icon: string;
  title: string;
  description: string;
  highlight?: boolean;
}

export default function PublixyLandingPage() {
  const [selectedPlan, setSelectedPlan] = useState<string>('anual');
  const [isLoading, setIsLoading] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [fullName, setFullName] = useState('');
  const [timeLeft, setTimeLeft] = useState({ hours: 23, minutes: 45, seconds: 30 });
  const navigate = useNavigate();

  // Countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        }
        return { hours: 23, minutes: 59, seconds: 59 };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const plans: SubscriptionPlan[] = [
    {
      id: 'mensal',
      name: 'Mensal',
      price: 39.90,
      originalPrice: 59.90,
      duration: 'mês',
      features: [
        '5.000+ Canais HD/4K',
        'Filmes e Séries Ilimitados',
        '3 Telas Simultâneas',
        'Suporte 24/7',
        'Sem Contrato',
        'Ativação Imediata'
      ],
      color: 'from-blue-500 to-cyan-500',
      icon: 'ri-calendar-line',
      discount: '33% OFF'
    },
    {
      id: 'anual',
      name: 'Anual',
      price: 19.90,
      originalPrice: 39.90,
      duration: 'mês',
      features: [
        'TUDO do Plano Mensal',
        '8.000+ Canais Premium',
        '5 Telas Simultâneas',
        'Suporte VIP Prioritário',
        'Acesso Antecipado',
        'Sem Mensalidades por 12 meses',
        '🎁 2 MESES GRÁTIS',
        '🎁 Netflix Premium Grátis'
      ],
      popular: true,
      badge: 'MAIS ECONÔMICO',
      color: 'from-green-500 to-emerald-500',
      icon: 'ri-vip-crown-fill',
      discount: '50% OFF',
      bonus: ['2 meses grátis', 'Netflix Premium']
    },
    {
      id: 'trimestral',
      name: 'Trimestral',
      price: 29.90,
      originalPrice: 49.90,
      duration: 'mês',
      features: [
        '6.000+ Canais HD/4K',
        'Biblioteca Completa',
        '4 Telas Simultâneas',
        'Suporte Prioritário',
        'Qualidade Garantida',
        '🎁 1 MÊS GRÁTIS'
      ],
      color: 'from-purple-500 to-pink-500',
      icon: 'ri-calendar-event-line',
      discount: '40% OFF',
      bonus: ['1 mês grátis']
    }
  ];

  const benefits: Benefit[] = [
    {
      icon: 'ri-tv-2-fill',
      title: 'Mais de 8.000 Canais',
      description: 'Canais premium do Brasil e mundo todo em qualidade 4K/8K',
      highlight: true
    },
    {
      icon: 'ri-movie-2-fill',
      title: 'Filmes e Séries Atualizados',
      description: 'Lançamentos diários e biblioteca completa sempre atualizada'
    },
    {
      icon: 'ri-hd-fill',
      title: 'Qualidade HD/4K Garantida',
      description: 'Transmissão em ultra alta definição com som surround'
    },
    {
      icon: 'ri-device-fill',
      title: 'Funciona em Qualquer Dispositivo',
      description: 'TV, celular, tablet, computador - assista onde quiser'
    },
    {
      icon: 'ri-shield-check-fill',
      title: 'Estabilidade Sem Travamentos',
      description: 'Servidores premium garantem transmissão sem interrupções'
    },
    {
      icon: 'ri-customer-service-2-fill',
      title: 'Suporte Imediato 24/7',
      description: 'Equipe especializada via WhatsApp, chat e telefone'
    }
  ];

  const testimonials: Testimonial[] = [
    {
      id: '1',
      name: 'Carlos Mendes',
      avatar: 'https://readdy.ai/api/search-image?query=happy%20satisfied%20brazilian%20man%20customer%20testimonial%20portrait%20professional%20smile%20genuine&width=100&height=100&seq=testimonial-carlos&orientation=squarish',
      rating: 5,
      comment: 'Incrível! Cancelei Netflix, Prime e todas as outras. Aqui tenho TUDO em um lugar só e pago muito menos. Qualidade perfeita!',
      plan: 'Anual',
      location: 'São Paulo, SP',
      verified: true
    },
    {
      id: '2',
      name: 'Mariana Silva',
      avatar: 'https://readdy.ai/api/search-image?query=happy%20woman%20customer%20testimonial%20portrait%20professional%20satisfied%20genuine%20smile&width=100&height=100&seq=testimonial-mariana&orientation=squarish',
      rating: 5,
      comment: 'Uso há 1 ano e nunca tive problemas. Suporte fantástico, qualidade excepcional. Recomendo de olhos fechados!',
      plan: 'Anual',
      location: 'Rio de Janeiro, RJ',
      verified: true
    },
    {
      id: '3',
      name: 'Roberto Oliveira',
      avatar: 'https://readdy.ai/api/search-image?query=satisfied%20man%20customer%20testimonial%20portrait%20professional%20happy%20genuine%20expression&width=100&height=100&seq=testimonial-roberto&orientation=squarish',
      rating: 5,
      comment: 'Melhor investimento que fiz! Toda família usa, nunca trava e tem canais que nem sabia que existiam. Vale muito a pena!',
      plan: 'Trimestral',
      location: 'Belo Horizonte, MG',
      verified: true
    },
    {
      id: '4',
      name: 'Ana Costa',
      avatar: 'https://readdy.ai/api/search-image?query=happy%20woman%20testimonial%20customer%20portrait%20satisfied%20professional%20genuine%20smile&width=100&height=100&seq=testimonial-ana&orientation=squarish',
      rating: 5,
      comment: 'Impressionante a estabilidade! Assisto esportes ao vivo sem delay. Suporte resolveu tudo em minutos. Excelente serviço!',
      plan: 'Mensal',
      location: 'Salvador, BA',
      verified: true
    }
  ];

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (isRegistering) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
            }
          }
        });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
      }

      setShowLoginModal(false);
      navigate('/dashboard');
    } catch (error: any) {
      alert(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/dashboard`
        }
      });
      if (error) throw error;
    } catch (error: any) {
      alert(error.message);
    }
  };

  const scrollToPlans = () => {
    document.getElementById('plans')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen gradient-bg-logo text-white overflow-hidden">
      {/* Header Fixo */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-black/20 backdrop-blur-xl border-b border-white/10">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center space-x-3">
              <img
                src="https://rmjconcept.com/logotipo.png"
                alt="RMJ Concept"
                className="h-10 w-auto object-contain"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const fallback = target.nextElementSibling as HTMLElement;
                  if (fallback) fallback.style.display = 'flex';
                }}
              />
              <div className="bg-blue-600 w-10 h-10 rounded-lg items-center justify-center hidden">
                <i className="ri-tv-line text-white"></i>
              </div>
            </Link>

            <div className="hidden md:flex items-center space-x-8">
              <a href="#beneficios" className="text-gray-200 hover:text-blue-400 transition-colors cursor-pointer">Benefícios</a>
              <a href="#plans" className="text-gray-200 hover:text-blue-400 transition-colors cursor-pointer">Planos</a>
              <a href="#depoimentos" className="text-gray-200 hover:text-blue-400 transition-colors cursor-pointer">Depoimentos</a>
              <button
                onClick={() => setShowLoginModal(true)}
                className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg font-bold transition-all duration-300 cursor-pointer whitespace-nowrap"
              >
                Entrar
              </button>
            </div>

            <button className="md:hidden text-white">
              <i className="ri-menu-line text-2xl"></i>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section com Vídeo de Fundo - Banner Limpo */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Vídeo de Fundo - Sem efeitos */}
        <div className="absolute inset-0 w-full h-full">
          <video
            autoPlay
            muted
            loop
            playsInline
            className="w-full h-full object-cover"
          >
            <source src="https://rmjconcept.com/banner.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-gradient-to-t from-[#0C0E1A]/80 via-transparent to-transparent"></div>
        </div>

        {/* Apenas Logo Centralizada - Sem texto */}
        <div className="relative z-10 flex justify-center items-center">
          <img
            src="https://rmjconcept.com/logotipo.png"
            alt="RMJ Concept - PUBLIXY IPTV"
            className="h-32 md:h-40 lg:h-48 w-auto object-contain"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
              const fallback = target.nextElementSibling as HTMLElement;
              if (fallback) fallback.style.display = 'flex';
            }}
          />
          <div className="publixy-gradient-primary w-32 h-32 md:w-40 md:h-40 lg:w-48 lg:h-48 rounded-2xl items-center justify-center hidden">
            <i className="ri-tv-line text-white text-4xl md:text-5xl lg:text-6xl"></i>
          </div>
        </div>
      </section>

      {/* Cards de Conteúdo Abaixo do Banner */}
      <section className="relative z-20 -mt-32 bg-gradient-to-br from-black/90 via-red-900/30 to-black/90 px-4 sm:px-6 lg:px-8 pb-20">
        <div className="max-w-7xl mx-auto">
          {/* Card Principal com Conteúdo */}
          <div className="bg-gradient-to-br from-black/80 to-red-900/20 backdrop-blur-xl rounded-3xl border border-red-600/30 p-8 sm:p-12 mb-8 shadow-2xl">
            <div className="text-center mb-8">
              {/* Badge de Oferta */}
              <div className="inline-flex items-center bg-gradient-to-br from-black/60 to-red-900/20 border border-red-500/50 rounded-full px-8 py-3 mb-8 backdrop-blur-sm">
                <i className="ri-fire-line text-red-500 mr-3 text-xl"></i>
                <span className="text-red-500 font-bold text-lg">OFERTA LIMITADA - ÚLTIMAS {timeLeft.hours}H {timeLeft.minutes}M {timeLeft.seconds}S</span>
              </div>

              {/* Título Principal */}
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black mb-6 leading-tight">
                <span className="bg-gradient-to-r from-red-400 via-white to-red-400 bg-clip-text text-transparent">
                  Transforme sua TV
                </span><br />
                <span className="text-white">
                  com a <span className="bg-gradient-to-r from-red-400 to-red-600 bg-clip-text text-transparent">PUBLIXY IPTV</span>
                </span>
              </h1>

              {/* Subtítulo */}
              <p className="text-xl md:text-3xl text-gray-200 mb-12 max-w-4xl mx-auto leading-relaxed font-light">
                <span className="text-red-400 font-semibold">Todos os canais, filmes e séries</span> em qualquer lugar, a qualquer hora.
                <br className="hidden md:block" />
                <strong className="text-white"> A experiência premium que você merece!</strong>
              </p>

              {/* Botões de CTA */}
              <div className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-16">
                <button
                  onClick={scrollToPlans}
                  className="bg-red-600 hover:bg-red-700 text-white px-12 py-5 rounded-2xl font-bold text-xl hover:shadow-lg hover:shadow-red-500/25 transition-all duration-300 cursor-pointer whitespace-nowrap transform hover:scale-105"
                >
                  <i className="ri-gift-line mr-3 text-2xl"></i>
                  TESTE GRÁTIS AGORA
                </button>
                <button
                  onClick={() => setShowLoginModal(true)}
                  className="bg-red-600 hover:bg-red-700 text-white px-12 py-5 rounded-2xl font-bold text-xl transition-all duration-300 cursor-pointer whitespace-nowrap shadow-2xl hover:shadow-red-500/25 transform hover:scale-105"
                >
                  <i className="ri-vip-crown-line mr-3 text-2xl"></i>
                  ASSINE JÁ - 50% OFF
                </button>
              </div>
            </div>
          </div>

          {/* Cards de Estatísticas */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-gradient-to-br from-black/60 to-red-900/20 backdrop-blur-sm rounded-2xl p-6 border border-red-600/30 hover:border-red-500/50 transition-all duration-300">
              <div className="text-center">
                <div className="text-3xl sm:text-4xl font-black text-red-400 mb-3">8K+</div>
                <div className="text-gray-300 text-sm sm:text-base">Canais Premium</div>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-black/60 to-red-900/20 backdrop-blur-sm rounded-2xl p-6 border border-red-600/30 hover:border-red-500/50 transition-all duration-300">
              <div className="text-center">
                <div className="text-3xl sm:text-4xl font-black text-red-400 mb-3">99.9%</div>
                <div className="text-gray-300 text-sm sm:text-base">Estabilidade</div>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-black/60 to-red-900/20 backdrop-blur-sm rounded-2xl p-6 border border-red-600/30 hover:border-red-500/50 transition-all duration-300">
              <div className="text-center">
                <div className="text-3xl sm:text-4xl font-black text-red-400 mb-3">50K+</div>
                <div className="text-gray-300 text-sm sm:text-base">Clientes Felizes</div>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-black/60 to-red-900/20 backdrop-blur-sm rounded-2xl p-6 border border-red-600/30 hover:border-red-500/50 transition-all duration-300">
              <div className="text-center">
                <div className="text-3xl sm:text-4xl font-black text-red-400 mb-3">24/7</div>
                <div className="text-gray-300 text-sm sm:text-base">Suporte VIP</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Seção de Benefícios */}
      <section id="beneficios" className="py-20 bg-gradient-to-br from-black/80 to-red-900/20">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-6xl font-black text-white mb-6">
              Por que <span className="bg-gradient-to-r from-red-400 to-red-600 bg-clip-text text-transparent">PUBLIXY</span> é diferente?
            </h2>
            <p className="text-xl md:text-2xl text-gray-300 max-w-4xl mx-auto">
              Não somos apenas mais uma IPTV. Somos a <strong className="text-red-400">revolução do entretenimento</strong> que você estava esperando!
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {benefits.map((benefit, index) => (
              <div 
                key={index} 
                className={`group relative p-8 rounded-3xl transition-all duration-500 cursor-pointer transform hover:scale-105 ${
                  benefit.highlight 
                    ? 'bg-gradient-to-br from-red-600/20 to-red-800/20 border-2 border-red-500/50 shadow-2xl shadow-red-500/25' 
                    : 'bg-gradient-to-br from-black/60 to-red-900/20 border border-red-600/30 hover:border-red-500/50'
                } hover:shadow-2xl`}
              >
                {benefit.highlight && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <div className="bg-gradient-to-r from-red-600 to-red-700 text-white px-4 py-2 rounded-full text-sm font-bold">
                      DESTAQUE
                    </div>
                  </div>
                )}

                <div className={`${benefit.highlight ? 'bg-gradient-to-r from-red-600 to-red-700' : 'bg-gradient-to-r from-red-500 to-red-600'} w-20 h-20 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                  <i className={`${benefit.icon} text-white text-3xl`}></i>
                </div>

                <h3 className="text-2xl font-bold text-white mb-4 group-hover:text-red-300 transition-colors duration-300">
                  {benefit.title}
                </h3>
                <p className="text-gray-300 text-lg leading-relaxed group-hover:text-white transition-colors duration-300">
                  {benefit.description}
                </p>

                {benefit.highlight && (
                  <div className="absolute top-4 right-4">
                    <i className="ri-star-fill text-red-400 text-2xl"></i>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Seção de Diferenciais */}
      <section className="py-20 bg-gradient-to-r from-[#E63EFF]/20 via-[#6C3BFF]/20 to-[#00C6FF]/20">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-6xl font-black text-white mb-6">
              Seus <span className="publixy-gradient-text">Diferenciais</span> Exclusivos
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center group">
              <div className="publixy-gradient-primary w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-all duration-300 shadow-xl">
                <i className="ri-infinite-line text-white text-4xl"></i>
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">Acesso Ilimitado</h3>
              <p className="text-gray-300 text-lg">Assista sem limites, quantas horas quiser, onde estiver.</p>
            </div>

            <div className="text-center group">
              <div className="bg-gradient-to-r from-[#00C6FF] to-[#6C3BFF] w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-all duration-300 shadow-xl">
                <i className="ri-money-dollar-circle-fill text-white text-4xl"></i>
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">Preço Justo</h3>
              <p className="text-gray-300 text-lg">Pague menos que uma pizza e tenha entretenimento para o mês todo.</p>
            </div>

            <div className="text-center group">
              <div className="bg-gradient-to-r from-[#6C3BFF] to-[#E63EFF] w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-all duration-300 shadow-xl">
                <i className="ri-vip-crown-2-fill text-white text-4xl"></i>
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">Experiência Premium</h3>
              <p className="text-gray-300 text-lg">Qualidade cinema na sua casa, sem filas, sem horários.</p>
            </div>

            <div className="text-center group">
              <div className="bg-gradient-to-r from-[#E63EFF] to-[#00C6FF] w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-all duration-300 shadow-xl">
                <i className="ri-refresh-fill text-white text-4xl"></i>
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">Sempre Atualizado</h3>
              <p className="text-gray-300 text-lg">Lançamentos e novidades adicionados diariamente.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Seção de Depoimentos */}
      <section id="depoimentos" className="py-20 bg-gradient-to-br from-black/80 to-red-900/20">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-6xl font-black text-white mb-6">
              O que nossos <span className="bg-gradient-to-r from-red-400 to-red-600 bg-clip-text text-transparent">clientes</span> falam
            </h2>
            <p className="text-xl md:text-2xl text-gray-300 max-w-4xl mx-auto">
              Mais de <strong className="text-[#E63EFF]">50.000 famílias satisfeitas</strong> em todo o Brasil confiam na PUBLIXY
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {testimonials.map((testimonial) => (
              <div key={testimonial.id} className="bg-gradient-to-br from-black/60 to-red-900/20 backdrop-blur-xl rounded-3xl p-8 border border-red-600/30 hover:border-red-500/50 transition-all duration-300 group hover:scale-105">
                <div className="flex items-center mb-6">
                  <img
                    src={testimonial.avatar}
                    alt={testimonial.name}
                    className="w-16 h-16 rounded-full object-cover mr-4 border-2 border-[#00C6FF]"
                  />
                  <div>
                    <h4 className="text-white font-bold text-lg">{testimonial.name}</h4>
                    <p className="text-gray-300 text-sm">{testimonial.location}</p>
                    <div className="flex items-center mt-1">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <i key={i} className="ri-star-fill text-[#00C6FF] text-lg"></i>
                      ))}
                    </div>
                  </div>
                </div>
                
                <p className="text-gray-200 mb-6 italic text-lg leading-relaxed">"{testimonial.comment}"</p>
                
                <div className="flex items-center justify-between">
                  <span className="publixy-gradient-primary text-white px-4 py-2 rounded-full text-sm font-bold">
                    Plano {testimonial.plan}
                  </span>
                  {testimonial.verified && (
                    <span className="text-[#E63EFF] text-sm font-semibold">
                      <i className="ri-verified-badge-fill mr-1 text-lg"></i>
                      Verificado
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Seção de Planos e Preços */}
      <section id="plans" className="py-20 bg-gradient-to-r from-[#0C0E1A]/60 via-[#E63EFF]/20 to-[#0C0E1A]/60">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-6xl font-black text-white mb-6">
              Escolha seu <span className="publixy-gradient-text">Plano</span>
            </h2>
            <p className="text-xl md:text-2xl text-gray-300 max-w-4xl mx-auto mb-8">
              <strong className="text-[#00C6FF]">Garantia de 7 dias</strong> ou seu dinheiro de volta • Suporte 24/7 incluído • Ativação instantânea
            </p>
            
            <div className="inline-flex bg-gradient-to-r from-[#E63EFF]/50 to-[#6C3BFF]/50 rounded-2xl px-8 py-4 backdrop-blur-sm">
              <i className="ri-time-line text-[#E63EFF] mr-3 text-xl"></i>
              <span className="text-[#E63EFF] font-bold text-lg">
                OFERTA EXPIRA EM: {String(timeLeft.hours).padStart(2, '0')}h {String(timeLeft.minutes).padStart(2, '0')}m {String(timeLeft.seconds).padStart(2, '0')}s
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className={`relative rounded-3xl p-8 transition-all duration-500 cursor-pointer transform hover:scale-105 ${
                  plan.popular 
                    ? 'bg-gradient-to-br from-[#E63EFF]/20 to-[#6C3BFF]/20 border-2 border-[#E63EFF]/50 shadow-2xl shadow-[#E63EFF]/25 scale-110' 
                    : 'bg-gradient-to-br from-black/60 to-red-900/20 border border-red-600/30 hover:border-red-500/50'
                } hover:shadow-2xl`}
                onClick={() => setSelectedPlan(plan.id)}
              >
                {plan.badge && (
                  <div className="absolute -top-6 left-1/2 transform -translate-x-1/2">
                    <div className="bg-gradient-to-r from-red-600 to-red-700 text-white px-6 py-3 rounded-2xl text-sm font-bold shadow-xl">
                      {plan.badge}
                    </div>
                  </div>
                )}

                {plan.discount && (
                  <div className="absolute -top-4 -right-4">
                    <div className="bg-gradient-to-r from-[#00C6FF] to-[#6C3BFF] text-white px-4 py-2 rounded-full text-sm font-bold shadow-xl">
                      {plan.discount}
                    </div>
                  </div>
                )}

                <div className={`bg-gradient-to-r ${plan.color} w-20 h-20 rounded-2xl flex items-center justify-center mb-8 mx-auto`}>
                  <i className={`${plan.icon} text-white text-3xl`}></i>
                </div>

                <div className="text-center mb-8">
                  <h3 className="text-3xl font-bold text-white mb-4">{plan.name}</h3>
                  <div className="mb-6">
                    {plan.originalPrice && (
                      <div className="text-gray-400 line-through text-xl mb-2">
                        R$ {plan.originalPrice.toFixed(2)}
                      </div>
                    )}
                    <div className="text-5xl font-black text-white mb-2">
                      R$ {plan.price.toFixed(2)}
                    </div>
                    <div className="text-gray-300 text-lg">por {plan.duration}</div>
                    {plan.id === 'anual' && (
                      <div className="text-[#E63EFF] font-bold text-lg mt-2">
                        💰 Economia de R$ 240/ano
                      </div>
                    )}
                  </div>
                </div>

                <ul className="space-y-4 mb-10">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start text-gray-200 text-lg">
                      <i className="ri-check-double-line text-[#E63EFF] mr-3 mt-1 text-xl flex-shrink-0"></i>
                      <span className={feature.includes('🎁') ? 'text-[#00C6FF] font-semibold' : ''}>{feature}</span>
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => setShowLoginModal(true)}
                  className={`w-full py-4 rounded-2xl font-bold text-lg transition-all duration-300 cursor-pointer whitespace-nowrap transform hover:scale-105 shadow-xl ${
                    plan.popular
                      ? 'bg-red-600 hover:bg-red-700 text-white hover:shadow-lg hover:shadow-red-500/25'
                      : 'bg-red-500 hover:bg-red-600 text-white'
                  }`}
                >
                  {plan.popular ? '🚀 ASSINAR AGORA' : `Escolher ${plan.name}`}
                </button>

                {plan.bonus && (
                  <div className="mt-4 text-center">
                    <p className="text-[#00C6FF] text-sm font-semibold">
                      🎁 Bônus: {plan.bonus.join(' + ')}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="text-center mt-16">
            <div className="bg-gradient-to-br from-black/60 to-red-900/20 backdrop-blur-xl rounded-3xl p-8 max-w-4xl mx-auto border border-red-600/30">
              <h3 className="text-2xl font-bold text-white mb-6">
                <i className="ri-shield-check-fill text-[#E63EFF] mr-3 text-3xl"></i>
                Garantia Total de Satisfação
              </h3>
              <p className="text-gray-200 text-lg mb-6">
                <strong className="text-[#00C6FF]">7 dias para testar</strong> sem risco. Não ficou satisfeito? 
                Devolvemos 100% do seu dinheiro, sem perguntas, sem burocracia.
              </p>
              <div className="flex flex-wrap justify-center gap-8 text-sm text-gray-300">
                <span><i className="ri-bank-card-line mr-2 text-[#00C6FF]"></i>PIX Instantâneo</span>
                <span><i className="ri-bank-line mr-2 text-[#E63EFF]"></i>Cartão de Crédito</span>
                <span><i className="ri-file-list-2-line mr-2 text-[#6C3BFF]"></i>Boleto Bancário</span>
                <span><i className="ri-paypal-line mr-2 text-[#00C6FF]"></i>PayPal</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Chamada Final */}
      <section className="py-20 bg-gradient-to-r from-[#E63EFF]/20 via-[#6C3BFF]/20 to-[#00C6FF]/20 border-y border-[#E63EFF]/30">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-4xl md:text-6xl font-black text-white mb-8">
            Está esperando o quê?
          </h2>
          <p className="text-2xl md:text-4xl text-gray-200 mb-12 max-w-5xl mx-auto leading-relaxed">
            <span className="publixy-gradient-text font-bold">
              PUBLIXY IPTV é a solução definitiva
            </span>
            <br />
            em entretenimento para sua família!
          </p>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-16">
            <button
              onClick={scrollToPlans}
              className="publixy-gradient-primary text-white px-16 py-6 rounded-2xl font-bold text-2xl hover:shadow-lg hover:shadow-[#6C3BFF]/25 transition-all duration-300 cursor-pointer whitespace-nowrap transform hover:scale-110"
            >
              <i className="ri-rocket-line mr-3 text-3xl"></i>
              COMEÇAR AGORA - 50% OFF
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="flex flex-col items-center bg-gradient-to-br from-black/60 to-red-900/20 backdrop-blur-sm rounded-2xl p-6 border border-red-600/30">
              <i className="ri-time-line text-4xl text-[#E63EFF] mb-4"></i>
              <span className="text-white font-bold text-lg">Ativação em 2 minutos</span>
              <span className="text-gray-300 text-sm mt-2">Processo 100% automático</span>
            </div>
            <div className="flex flex-col items-center bg-gradient-to-br from-black/60 to-red-900/20 backdrop-blur-sm rounded-2xl p-6 border border-red-600/30">
              <i className="ri-shield-check-line text-4xl text-[#00C6FF] mb-4"></i>
              <span className="text-white font-bold text-lg">100% Seguro e Confiável</span>
              <span className="text-gray-300 text-sm mt-2">Dados protegidos</span>
            </div>
            <div className="flex flex-col items-center bg-gradient-to-br from-black/60 to-red-900/20 backdrop-blur-sm rounded-2xl p-6 border border-red-600/30">
              <i className="ri-customer-service-2-line text-4xl text-[#6C3BFF] mb-4"></i>
              <span className="text-white font-bold text-lg">Suporte 24/7</span>
              <span className="text-gray-300 text-sm mt-2">Sempre que precisar</span>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gradient-to-br from-[#E63EFF]/20 via-[#6C3BFF]/20 to-[#00C6FF]/20 border-t border-[#E63EFF]/30 py-12">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <div className="flex items-center mb-6">
                <img
                  src="https://rmjconcept.com/logotipo.png"
                  alt="RMJ Concept"
                  className="h-12 w-auto object-contain mr-4"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                    const fallback = target.nextElementSibling as HTMLElement;
                    if (fallback) fallback.style.display = 'flex';
                  }}
                />
                <div className="bg-gradient-to-r from-[#00C6FF] to-[#6C3BFF] w-12 h-12 rounded-xl items-center justify-center hidden">
                  <i className="ri-tv-line text-white"></i>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">PUBLIXY IPTV</h3>
                  <p className="text-[#00C6FF] text-sm">2025</p>
                </div>
              </div>
              <p className="text-gray-300 mb-6 max-w-lg text-lg">
                A revolução do streaming chegou. Mais de 8.000 canais, qualidade superior e preços justos para toda família brasileira.
              </p>
              <div className="flex space-x-4">
                <a href="#" className="publixy-gradient-primary text-white p-4 rounded-full hover:shadow-lg hover:shadow-[#6C3BFF]/25 transition-colors cursor-pointer">
                  <i className="ri-facebook-fill text-xl"></i>
                </a>
                <a href="#" className="bg-gradient-to-r from-[#6C3BFF] to-[#E63EFF] text-white p-4 rounded-full hover:shadow-lg hover:shadow-[#E63EFF]/25 transition-colors cursor-pointer">
                  <i className="ri-twitter-fill text-xl"></i>
                </a>
                <a href="#" className="bg-gradient-to-r from-[#E63EFF] to-[#6C3BFF] text-white p-4 rounded-full hover:shadow-lg hover:shadow-[#E63EFF]/25 transition-colors cursor-pointer">
                  <i className="ri-instagram-fill text-xl"></i>
                </a>
                <a href="https://wa.me/5511999999999" className="bg-gradient-to-r from-[#00C6FF] to-[#6C3BFF] text-white p-4 rounded-full hover:shadow-lg hover:shadow-[#00C6FF]/25 transition-colors cursor-pointer">
                  <i className="ri-whatsapp-fill text-xl"></i>
                </a>
              </div>
            </div>

            <div>
              <h4 className="text-white font-bold mb-6 text-lg">Links Rápidos</h4>
              <ul className="space-y-3">
                <li><a href="#beneficios" className="text-gray-300 hover:text-[#00C6FF] transition-colors cursor-pointer text-lg">Benefícios</a></li>
                <li><a href="#plans" className="text-gray-300 hover:text-[#00C6FF] transition-colors cursor-pointer text-lg">Planos</a></li>
                <li><a href="#depoimentos" className="text-gray-300 hover:text-[#00C6FF] transition-colors cursor-pointer text-lg">Depoimentos</a></li>
                <li><Link to="/" className="text-gray-300 hover:text-[#00C6FF] transition-colors cursor-pointer text-lg">Voltar ao Site</Link></li>
                <li><a href="https://readdy.ai/?origin=logo" className="text-[#6C3BFF] hover:text-[#00C6FF] transition-colors">Made with Readdy</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-bold mb-6 text-lg">Suporte VIP</h4>
              <ul className="space-y-3">
                <li><a href="https://wa.me/5511999999999" className="text-gray-300 hover:text-[#00C6FF] transition-colors cursor-pointer text-lg">WhatsApp 24/7</a></li>
                <li><a href="mailto:suporte@publixy.com" className="text-gray-300 hover:text-[#00C6FF] transition-colors cursor-pointer text-lg">Email Suporte</a></li>
                <li><a href="tel:+5511999999999" className="text-gray-300 hover:text-[#00C6FF] transition-colors cursor-pointer text-lg">Telefone</a></li>
                <li><span className="text-gray-300 text-lg">Telegram: @PublixySupport</span></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-[#6C3BFF]/30 mt-12 pt-8 text-center">
            <p className="text-gray-400 text-lg">
              © 2025 PUBLIXY IPTV - RMJ Concept. Todos os direitos reservados. Criado por Cyprese Designer.
            </p>
            <p className="text-gray-500 text-sm mt-2">
              Desenvolvido com ❤️ para revolucionar seu entretenimento
            </p>
          </div>
        </div>
      </footer>

      {/* Modal de Login/Cadastro */}
      {showLoginModal && (
        <div className="fixed inset-0 bg-[#0C0E1A]/90 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-black/80 to-red-900/20 backdrop-blur-xl border border-red-600/50 rounded-3xl p-10 w-full max-w-lg">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-3xl font-bold text-white">
                {isRegistering ? '🚀 Criar Conta' : '🎯 Fazer Login'}
              </h3>
              <button
                onClick={() => setShowLoginModal(false)}
                className="text-gray-300 hover:text-white cursor-pointer bg-[#E63EFF]/20 rounded-full p-2"
              >
                <i className="ri-close-line text-2xl"></i>
              </button>
            </div>

            {/* Social Login */}
            <div className="space-y-4 mb-8">
              <button
                onClick={handleGoogleAuth}
                className="w-full bg-white hover:bg-gray-100 text-gray-800 py-4 px-6 rounded-xl font-bold transition-all duration-200 flex items-center justify-center space-x-3 cursor-pointer text-lg"
              >
                <i className="ri-google-fill text-2xl text-red-500"></i>
                <span>{isRegistering ? 'Cadastrar' : 'Entrar'} com Google</span>
              </button>
            </div>

            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-red-600/30"></div>
              </div>
              <div className="relative flex justify-center text-lg">
                <span className="px-6 bg-black text-gray-300">ou continue com email</span>
              </div>
            </div>

            <form onSubmit={handleAuth} className="space-y-6">
              {isRegistering && (
                <input
                  type="text"
                  placeholder="Nome completo"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-6 py-4 bg-[#6C3BFF]/10 border border-[#6C3BFF]/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#E63EFF] focus:border-transparent backdrop-blur-sm text-lg"
                  required
                />
              )}
              
              <input
                type="email"
                placeholder="Seu melhor email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-6 py-4 bg-[#6C3BFF]/10 border border-[#6C3BFF]/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#E63EFF] focus:border-transparent backdrop-blur-sm text-lg"
                required
              />
              
              <input
                type="password"
                placeholder="Senha segura (mín. 6 caracteres)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-6 py-4 bg-[#6C3BFF]/10 border border-[#6C3BFF]/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#E63EFF] focus:border-transparent backdrop-blur-sm text-lg"
                required
                minLength={6}
              />

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-red-600 hover:bg-red-700 text-white py-4 px-6 rounded-xl font-bold text-lg hover:shadow-lg hover:shadow-red-500/25 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-transparent disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer whitespace-nowrap transform hover:scale-105"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <i className="ri-loader-4-line animate-spin mr-3 text-xl"></i>
                    {isRegistering ? 'Criando sua conta...' : 'Entrando...'}
                  </div>
                ) : (
                  <span>
                    <i className="ri-rocket-line mr-3 text-xl"></i>
                    {isRegistering ? 'Criar Conta e Assinar' : 'Entrar e Continuar'}
                  </span>
                )}
              </button>
            </form>

            <div className="mt-6 text-center">
              <button
                onClick={() => setIsRegistering(!isRegistering)}
                className="text-[#00C6FF] hover:text-white transition-colors text-lg cursor-pointer font-semibold"
              >
                {isRegistering 
                  ? 'Já tem conta? Fazer login →' 
                  : 'Não tem conta? Criar conta →'
                }
              </button>
            </div>

            {isRegistering && (
              <div className="mt-6 bg-gradient-to-br from-black/60 to-red-900/20 backdrop-blur-xl rounded-xl p-4">
                <p className="text-[#E63EFF] text-sm text-center">
                  <i className="ri-gift-line mr-2"></i>
                  <strong>Bônus de Boas-vindas:</strong> 7 dias grátis + Desconto especial no primeiro mês!
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
