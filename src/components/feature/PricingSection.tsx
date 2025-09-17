import React from 'react';
import { useNavigate } from 'react-router-dom';

interface PricingPlan {
  id: string;
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  popular?: boolean;
  buttonText: string;
  buttonAction: () => void;
}

interface PricingSectionProps {
  title?: string;
  subtitle?: string;
  plans?: PricingPlan[];
}

export default function PricingSection({
  title = "Escolha seu plano",
  subtitle = "Preços justos para todos os perfis de uso"
}: PricingSectionProps) {
  const navigate = useNavigate();

  const defaultPlans: PricingPlan[] = [
    {
      id: "basic",
      name: "Básico",
      price: "R$ 29,90",
      period: "/mês",
      description: "Perfeito para quem está começando",
      features: [
        "Acesso a 2.000+ canais",
        "Qualidade HD",
        "2 dispositivos simultâneos",
        "Suporte por email",
        "Filmes e séries básicos"
      ],
      buttonText: "Começar Agora",
      buttonAction: () => navigate('/auth/register')
    },
    {
      id: "premium",
      name: "Premium",
      price: "R$ 49,90",
      period: "/mês",
      description: "Nossa opção mais popular",
      features: [
        "Acesso a 5.000+ canais",
        "Qualidade 4K/HD",
        "4 dispositivos simultâneos",
        "Suporte 24/7 prioritário",
        "Filmes e séries completos",
        "Canais internacionais",
        "EPG (Guia de programação)"
      ],
      popular: true,
      buttonText: "Mais Popular",
      buttonAction: () => navigate('/auth/register')
    },
    {
      id: "ultimate",
      name: "Ultimate",
      price: "R$ 79,90",
      period: "/mês",
      description: "Para quem quer tudo sem limites",
      features: [
        "Acesso a 8.000+ canais",
        "Qualidade 4K Ultra HD",
        "Dispositivos ilimitados",
        "Suporte VIP 24/7",
        "Biblioteca completa",
        "Canais premium esportivos",
        "PPV inclusos",
        "Catch-up TV (7 dias)",
        "Gravação na nuvem"
      ],
      buttonText: "Escolher Ultimate",
      buttonAction: () => navigate('/auth/register')
    }
  ];

  const plans = defaultPlans;

  return (
    <div className="py-20">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-white mb-6">{title}</h2>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">{subtitle}</p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {plans.map((plan) => (
            <div 
              key={plan.id}
              className={`relative rounded-2xl p-8 border transition-all duration-300 hover:scale-105 ${
                plan.popular 
                  ? 'bg-gradient-to-br from-red-600/20 to-yellow-600/20 border-red-500 hover:border-red-400' 
                  : 'bg-gray-900/50 border-gray-700 hover:border-red-500'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="bg-red-600 text-white px-6 py-2 rounded-full text-sm font-bold">
                    Mais Popular
                  </div>
                </div>
              )}
              
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
                <p className="text-gray-400 mb-6">{plan.description}</p>
                
                <div className="flex items-baseline justify-center mb-6">
                  <span className="text-5xl font-black text-white">{plan.price}</span>
                  <span className="text-gray-400 ml-2">{plan.period}</span>
                </div>
                
                <button
                  onClick={plan.buttonAction}
                  className={`w-full py-4 rounded-xl font-bold text-lg transition-all duration-300 whitespace-nowrap ${
                    plan.popular
                      ? 'bg-red-600 hover:bg-red-700 text-white'
                      : 'bg-white/10 hover:bg-white/20 text-white border border-white/30'
                  }`}
                >
                  {plan.buttonText}
                </button>
              </div>
              
              <div className="space-y-4">
                <h4 className="text-lg font-semibold text-white mb-4">Incluído:</h4>
                {plan.features.map((feature, index) => (
                  <div key={index} className="flex items-center">
                    <i className="ri-check-line text-green-400 text-xl mr-3 flex-shrink-0"></i>
                    <span className="text-gray-300">{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        
        <div className="text-center mt-12">
          <p className="text-gray-400 mb-4">
            Todos os planos incluem 7 dias de teste grátis
          </p>
          <div className="flex items-center justify-center space-x-6 text-sm text-gray-500">
            <span className="flex items-center">
              <i className="ri-shield-check-line mr-2 text-green-400"></i>
              Pagamento Seguro
            </span>
            <span className="flex items-center">
              <i className="ri-refund-line mr-2 text-blue-400"></i>
              Cancelamento a qualquer momento
            </span>
            <span className="flex items-center">
              <i className="ri-customer-service-2-line mr-2 text-yellow-400"></i>
              Suporte 24/7
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}