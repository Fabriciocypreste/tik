import React from 'react';

interface StatItem {
  number: string;
  label: string;
  icon: string;
  color: string;
}

interface StatsSectionProps {
  title?: string;
  subtitle?: string;
  stats?: StatItem[];
}

const defaultStats: StatItem[] = [
  {
    number: "50k+",
    label: "Usuários Ativos",
    icon: "ri-user-line",
    color: "text-blue-400"
  },
  {
    number: "8k+",
    label: "Canais Premium",
    icon: "ri-tv-line",
    color: "text-red-400"
  },
  {
    number: "99.9%",
    label: "Uptime",
    icon: "ri-shield-check-line",
    color: "text-green-400"
  },
  {
    number: "24/7",
    label: "Suporte",
    icon: "ri-customer-service-2-line",
    color: "text-yellow-400"
  }
];

export default function StatsSection({
  title = "Números que impressionam",
  subtitle = "Estatísticas que comprovam nossa excelência",
  stats = defaultStats
}: StatsSectionProps) {
  return (
    <div className="py-20 bg-gradient-to-br from-gray-900/50 to-black/50 rounded-3xl border border-gray-800">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-white mb-6">{title}</h2>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">{subtitle}</p>
        </div>
        
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <div 
              key={index}
              className="text-center p-8 bg-black/30 rounded-2xl border border-gray-700 hover:border-red-500 transition-all duration-300 hover:bg-black/50 group"
            >
              <div className={`w-16 h-16 ${stat.color.replace('text-', 'bg-').replace('-400', '-600')} rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300`}>
                <i className={`${stat.icon} text-white text-2xl`}></i>
              </div>
              <div className={`text-4xl font-black ${stat.color} mb-2`}>{stat.number}</div>
              <div className="text-gray-300 font-medium">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}