
import { useState } from 'react';

export default function AnalyticsPanel() {
  const [timeRange, setTimeRange] = useState('7d');

  const timeRanges = [
    { value: '24h', label: 'Últimas 24h' },
    { value: '7d', label: 'Últimos 7 dias' },
    { value: '30d', label: 'Últimos 30 dias' },
    { value: '90d', label: 'Últimos 90 dias' }
  ];

  const stats = [
    { title: 'Usuários Ativos', value: '23,491', change: '+12.5%', trend: 'up', icon: 'ri-user-line', color: 'blue' },
    { title: 'Tempo de Visualização', value: '2.4h', change: '+8.2%', trend: 'up', icon: 'ri-time-line', color: 'green' },
    { title: 'Conteúdo Assistido', value: '1,847', change: '+15.3%', trend: 'up', icon: 'ri-play-line', color: 'purple' },
    { title: 'Taxa de Retenção', value: '68.5%', change: '-2.1%', trend: 'down', icon: 'ri-heart-line', color: 'orange' }
  ];

  const topContent = [
    { title: 'La Casa de Papel', views: 15234, duration: '2h 15m', category: 'Série', rating: 9.2 },
    { title: 'Velozes e Furiosos 9', views: 12876, duration: '1h 58m', category: 'Filme', rating: 8.5 },
    { title: 'Stranger Things', views: 11432, duration: '3h 42m', category: 'Série', rating: 9.1 },
    { title: 'Top Gun: Maverick', views: 9876, duration: '2h 10m', category: 'Filme', rating: 8.8 },
    { title: 'The Mandalorian', views: 8932, duration: '2h 35m', category: 'Série', rating: 9.0 }
  ];

  const deviceStats = [
    { device: 'Desktop', percentage: 45, users: 10654, color: 'blue' },
    { device: 'Mobile', percentage: 35, users: 8272, color: 'green' },
    { device: 'Tablet', percentage: 12, users: 2839, color: 'purple' },
    { device: 'Smart TV', percentage: 8, users: 1892, color: 'orange' }
  ];

  const recentActivity = [
    { user: 'João Silva', action: 'Assistiu', content: 'La Casa de Papel S5E1', time: '2 min atrás', avatar: 'JS' },
    { user: 'Maria Santos', action: 'Curtiu', content: 'Velozes e Furiosos 9', time: '5 min atrás', avatar: 'MS' },
    { user: 'Pedro Costa', action: 'Adicionou à lista', content: 'Stranger Things', time: '8 min atrás', avatar: 'PC' },
    { user: 'Ana Oliveira', action: 'Compartilhou', content: 'Top Gun: Maverick', time: '12 min atrás', avatar: 'AO' },
    { user: 'Carlos Ferreira', action: 'Avaliou', content: 'The Mandalorian', time: '15 min atrás', avatar: 'CF' }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Analytics</h2>
          <p className="text-gray-600">Acompanhe o desempenho da sua plataforma</p>
        </div>
        <div>
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent pr-8"
          >
            {timeRanges.map(range => (
              <option key={range.value} value={range.value}>{range.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">{stat.value}</p>
                <p className={`text-sm mt-2 flex items-center ${
                  stat.trend === 'up' ? 'text-green-600' : 'text-red-600'
                }`}>
                  <i className={`${stat.trend === 'up' ? 'ri-arrow-up-line' : 'ri-arrow-down-line'} mr-1`}></i>
                  {stat.change} vs período anterior
                </p>
              </div>
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center bg-${stat.color}-100`}>
                <i className={`${stat.icon} text-xl text-${stat.color}-600`}></i>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Content */}
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <i className="ri-trophy-line mr-2 text-yellow-600"></i>
              Top Conteúdo
            </h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {topContent.map((content, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                      index === 0 ? 'bg-yellow-100 text-yellow-800' :
                      index === 1 ? 'bg-gray-100 text-gray-600' :
                      index === 2 ? 'bg-orange-100 text-orange-600' :
                      'bg-gray-50 text-gray-500'
                    }`}>
                      {index + 1}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{content.title}</p>
                      <p className="text-xs text-gray-500">{content.category} • {content.duration}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">{content.views.toLocaleString()}</p>
                    <div className="flex items-center space-x-1">
                      <i className="ri-star-fill text-yellow-400 text-xs"></i>
                      <span className="text-xs text-gray-600">{content.rating}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Device Stats */}
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <i className="ri-device-line mr-2 text-blue-600"></i>
              Dispositivos
            </h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {deviceStats.map((device, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-900">{device.device}</span>
                    <span className="text-sm text-gray-600">{device.percentage}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full bg-${device.color}-500`}
                      style={{ width: `${device.percentage}%` }}
                    ></div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>{device.users.toLocaleString()} usuários</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Activity Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <i className="ri-line-chart-line mr-2 text-green-600"></i>
              Atividade Semanal
            </h3>
          </div>
          <div className="p-6">
            <div className="h-64 flex items-end justify-between space-x-2">
              {['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].map((day, index) => (
                <div key={day} className="flex-1 flex flex-col items-center space-y-2">
                  <div 
                    className="w-full bg-blue-500 rounded-t"
                    style={{ height: `${Math.random() * 80 + 20}%` }}
                  ></div>
                  <span className="text-xs text-gray-600">{day}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <i className="ri-pulse-line mr-2 text-purple-600"></i>
              Atividade Recente
            </h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {recentActivity.map((activity, index) => (
                <div key={index} className="flex items-start space-x-3">
                  <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-600">
                    {activity.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900">
                      <span className="font-medium">{activity.user}</span> {activity.action.toLowerCase()}
                    </p>
                    <p className="text-sm text-blue-600 truncate">{activity.content}</p>
                    <p className="text-xs text-gray-500">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
          <i className="ri-dashboard-line mr-2 text-indigo-600"></i>
          Métricas de Performance
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-green-100 flex items-center justify-center">
              <i className="ri-speed-line text-2xl text-green-600"></i>
            </div>
            <h4 className="font-semibold text-gray-900">Tempo de Carregamento</h4>
            <p className="text-2xl font-bold text-green-600">2.1s</p>
            <p className="text-sm text-gray-500">Médio da página</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-blue-100 flex items-center justify-center">
              <i className="ri-wifi-line text-2xl text-blue-600"></i>
            </div>
            <h4 className="font-semibold text-gray-900">Qualidade do Stream</h4>
            <p className="text-2xl font-bold text-blue-600">98.5%</p>
            <p className="text-sm text-gray-500">Sem buffering</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-purple-100 flex items-center justify-center">
              <i className="ri-error-warning-line text-2xl text-purple-600"></i>
            </div>
            <h4 className="font-semibold text-gray-900">Taxa de Erro</h4>
            <p className="text-2xl font-bold text-purple-600">0.3%</p>
            <p className="text-sm text-gray-500">Últimas 24h</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-orange-100 flex items-center justify-center">
              <i className="ri-rocket-line text-2xl text-orange-600"></i>
            </div>
            <h4 className="font-semibold text-gray-900">Uptime</h4>
            <p className="text-2xl font-bold text-orange-600">99.9%</p>
            <p className="text-sm text-gray-500">Este mês</p>
          </div>
        </div>
      </div>
    </div>
  );
}
