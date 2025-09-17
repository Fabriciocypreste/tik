
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '../../lib/supabase';

interface ResellerData {
  id: number;
  name: string;
  email: string;
  company_name: string;
  affiliate_code: string;
  commission_rate: number;
  total_sales: number;
  total_commission: number;
  performance_level: string;
  status: string;
}

interface Sale {
  id: number;
  customer_email: string;
  customer_name: string;
  sale_amount: number;
  commission_earned: number;
  status: string;
  payment_date: string;
  created_at: string;
}

interface PerformanceLevel {
  level_name: string;
  min_sales: number;
  commission_bonus: number;
  benefits: any;
  color: string;
}

export default function ResellerDashboard() {
  const [resellerData, setResellerData] = useState<ResellerData | null>(null);
  const [sales, setSales] = useState<Sale[]>([]);
  const [performanceLevels, setPerformanceLevels] = useState<PerformanceLevel[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Permitir acesso livre - sem necessidade de login
    const fromShow = location.state?.fromShow || sessionStorage.getItem('fromShow');
    
    // Sempre permitir acesso sem verificação de login
    sessionStorage.setItem('resellerBypass', 'true');
    
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);

      // Dados simulados para demonstração
      const mockResellerData: ResellerData = {
        id: 1,
        name: 'Carlos Silva',
        email: 'reseller@teste.com',
        company_name: 'Silva Tech',
        affiliate_code: 'SILVA001',
        commission_rate: 15.0,
        total_sales: 2500.0,
        total_commission: 375.0,
        performance_level: 'Prata',
        status: 'active',
      };

      const mockSales: Sale[] = [
        {
          id: 1,
          customer_email: 'cliente1@teste.com',
          customer_name: 'Cliente Um',
          sale_amount: 49.9,
          commission_earned: 7.49,
          status: 'paid',
          payment_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: 2,
          customer_email: 'cliente2@teste.com',
          customer_name: 'Cliente Dois',
          sale_amount: 79.9,
          commission_earned: 11.99,
          status: 'paid',
          payment_date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: 3,
          customer_email: 'cliente3@teste.com',
          customer_name: 'Cliente Três',
          sale_amount: 99.9,
          commission_earned: 14.99,
          status: 'pending',
          payment_date: '',
          created_at: new Date().toISOString(),
        },
      ];

      const mockPerformanceLevels: PerformanceLevel[] = [
        { level_name: 'Bronze', min_sales: 0, commission_bonus: 0.0, benefits: {}, color: '#CD7F32' },
        { level_name: 'Prata', min_sales: 10, commission_bonus: 2.5, benefits: {}, color: '#C0C0C0' },
        { level_name: 'Ouro', min_sales: 25, commission_bonus: 5.0, benefits: {}, color: '#FFD700' },
        { level_name: 'Diamante', min_sales: 50, commission_bonus: 10.0, benefits: {}, color: '#B9F2FF' },
      ];

      setResellerData(mockResellerData);
      setSales(mockSales);
      setPerformanceLevels(mockPerformanceLevels);
    } catch (error) {
      console.error('Erro ao buscar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPerformanceBadge = (level: string) => {
    switch (level.toLowerCase()) {
      case 'bronze':
        return { icon: 'ri-medal-line', color: 'text-amber-600' };
      case 'prata':
        return { icon: 'ri-medal-line', color: 'text-gray-400' };
      case 'ouro':
        return { icon: 'ri-medal-line', color: 'text-yellow-500' };
      case 'diamante':
        return { icon: 'ri-vip-diamond-line', color: 'text-cyan-400' };
      default:
        return { icon: 'ri-medal-line', color: 'text-gray-400' };
    }
  };

  const copyAffiliateLink = async () => {
    if (!resellerData) return;
    const link = `https://rmjiptv.com/registro?ref=${resellerData.affiliate_code}`;
    try {
      await navigator.clipboard.writeText(link);
      alert('Link copiado para a área de transferência!');
    } catch (err) {
      console.error('Falha ao copiar o link:', err);
      alert('Não foi possível copiar o link. Tente copiar manualmente.');
    }
  };

  const handleLogout = async () => {
    // Limpar bypass e sessão
    sessionStorage.removeItem('fromShow');
    sessionStorage.removeItem('resellerBypass');
    await supabase.auth.signOut();
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center">
        <div className="text-white text-center">
          <i className="ri-loader-4-line animate-spin text-4xl mb-4"></i>
          <p>Carregando dashboard...</p>
        </div>
      </div>
    );
  }

  if (!resellerData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center">
        <div className="text-white text-center">
          <i className="ri-error-warning-line text-4xl mb-4"></i>
          <p>Carregando dados do revendedor...</p>
        </div>
      </div>
    );
  }

  const badge = getPerformanceBadge(resellerData.performance_level);
  const currentLevel = performanceLevels.find((l) => l.level_name === resellerData.performance_level);
  const paidSalesCount = sales.filter((s) => s.status === 'paid').length;
  const nextLevel = performanceLevels.find((l) => l.min_sales > paidSalesCount);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
      {/* Header */}
      <header className="bg-white/5 backdrop-blur-xl border-b border-white/10 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <img
                src="https://rmjconcept.com/logotipo.png"
                alt="RMJ Concept"
                className="h-12 w-auto object-contain"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const fallback = target.nextElementSibling as HTMLElement;
                  if (fallback) fallback.style.display = 'flex';
                }}
              />
              <div className="bg-gradient-to-r from-red-600 to-red-700 w-12 h-12 rounded-xl items-center justify-center hidden">
                <i className="ri-tv-line text-white"></i>
              </div>
            </div>
            <div>
              <h1 className="text-xl font-bold text-white" style={{ fontFamily: 'Pacifico, serif' }}>
                RMJ IPTV
              </h1>
              <p className="text-red-200 text-sm">Dashboard do Revendedor</p>
            </div>
            
            {/* Badge de Acesso Livre */}
            <div className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-xs font-semibold">
              <i className="ri-shield-check-line mr-1"></i>
              Acesso Livre
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-white font-medium">{resellerData.name}</p>
              <div className="flex items-center space-x-2">
                <i className={`${badge.icon} ${badge.color} text-sm`}></i>
                <span className="text-gray-300 text-sm">{resellerData.performance_level}</span>
              </div>
            </div>
            <button
              onClick={() => navigate('/')}
              className="bg-gradient-to-r from-red-600 to-red-700 text-white px-4 py-2 rounded-lg hover:from-red-700 hover:to-red-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <i className="ri-home-line mr-2"></i>
              Ver Site
            </button>
            <button
              onClick={handleLogout}
              className="bg-white/10 text-white px-4 py-2 rounded-lg hover:bg-white/20 transition-colors cursor-pointer whitespace-nowrap backdrop-blur-sm"
            >
              <i className="ri-logout-box-line mr-2"></i>
              Sair
            </button>
          </div>
        </div>
      </header>

      <div className="p-6 space-y-6">
        {/* Aviso de Demonstração */}
        <div className="bg-green-500/20 border border-green-500/30 rounded-2xl p-4">
          <div className="flex items-center">
            <i className="ri-shield-check-line text-green-400 text-xl mr-3"></i>
            <div>
              <h3 className="text-green-200 font-semibold">Acesso Livre para Demonstração</h3>
              <p className="text-green-300 text-sm">Esta página é acessível sem login para fins de demonstração.</p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-200 text-sm">Vendas Totais</p>
                <p className="text-3xl font-bold text-white">R$ {resellerData.total_sales.toFixed(2)}</p>
              </div>
              <div className="bg-red-500/20 p-3 rounded-xl">
                <i className="ri-money-dollar-circle-line text-red-400 text-2xl"></i>
              </div>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-200 text-sm">Comissões</p>
                <p className="text-3xl font-bold text-white">R$ {resellerData.total_commission.toFixed(2)}</p>
              </div>
              <div className="bg-red-500/20 p-3 rounded-xl">
                <i className="ri-hand-coin-line text-red-400 text-2xl"></i>
              </div>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-200 text-sm">Taxa de Comissão</p>
                <p className="text-3xl font-bold text-white">{resellerData.commission_rate}%</p>
              </div>
              <div className="bg-red-500/20 p-3 rounded-xl">
                <i className="ri-percent-line text-red-400 text-2xl"></i>
              </div>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-200 text-sm">Clientes</p>
                <p className="text-3xl font-bold text-white">{sales.length}</p>
              </div>
              <div className="bg-red-500/20 p-3 rounded-xl">
                <i className="ri-user-star-line text-red-400 text-2xl"></i>
              </div>
            </div>
          </div>
        </div>

        {/* Performance Level Card */}
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
          <h3 className="text-xl font-bold text-white mb-4">Seu Nível de Performance</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-center space-x-4">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center"
                style={{ backgroundColor: `${currentLevel?.color}20` }}
              >
                <i className={`${badge.icon} text-2xl`} style={{ color: currentLevel?.color }}></i>
              </div>
              <div>
                <h4 className="text-2xl font-bold text-white">{resellerData.performance_level}</h4>
                <p className="text-gray-300">Nível atual</p>
                {currentLevel && (
                  <p className="text-green-400 text-sm">+{currentLevel.commission_bonus}% bônus</p>
                )}
              </div>
            </div>

            {nextLevel && (
              <div className="text-right">
                <p className="text-gray-300 mb-2">
                  Próximo nível:{' '}
                  <span className="text-white font-medium">{nextLevel.level_name}</span>
                </p>
                <p className="text-gray-400 text-sm">
                  Faltam {nextLevel.min_sales - paidSalesCount} vendas
                </p>
                <div className="w-full bg-gray-700 rounded-full h-2 mt-2">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full"
                    style={{
                      width: `${Math.min(
                        100,
                        (paidSalesCount / nextLevel.min_sales) * 100
                      )}%`,
                    }}
                  ></div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Affiliate Link Card */}
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-white">Seu Link de Afiliado</h3>
            <button
              onClick={copyAffiliateLink}
              className="bg-red-500/20 text-red-300 px-4 py-2 rounded-lg hover:bg-red-500/30 transition-colors cursor-pointer whitespace-nowrap"
            >
              <i className="ri-clipboard-line mr-2"></i>
              Copiar Link
            </button>
          </div>

          <div className="bg-black/20 p-4 rounded-lg">
            <p className="text-gray-400 text-sm mb-2">Código de Afiliado:</p>
            <p className="text-red-300 font-mono text-lg mb-4">{resellerData.affiliate_code}</p>

            <p className="text-gray-400 text-sm mb-2">Link para compartilhar:</p>
            <p className="text-red-300 break-all">
              https://rmjiptv.com/registro?ref={resellerData.affiliate_code}
            </p>
          </div>
        </div>

        {/* Tabs com conteúdo existente... */}
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 p-6">
          <div className="flex flex-wrap gap-2 mb-6">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-4 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'overview'
                  ? 'bg-red-600 text-white'
                  : 'bg-white/10 text-gray-300 hover:bg-white/20'
              }`}
            >
              <i className="ri-dashboard-line mr-2"></i>
              Visão Geral
            </button>
            <button
              onClick={() => setActiveTab('sales')}
              className={`px-4 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'sales'
                  ? 'bg-red-600 text-white'
                  : 'bg-white/10 text-gray-300 hover:bg-white/20'
              }`}
            >
              <i className="ri-line-chart-line mr-2"></i>
              Minhas Vendas
            </button>
            <button
              onClick={() => setActiveTab('materials')}
              className={`px-4 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'materials'
                  ? 'bg-red-600 text-white'
                  : 'bg-white/10 text-gray-300 hover:bg-white/20'
              }`}
            >
              <i className="ri-download-line mr-2"></i>
              Material de Apoio
            </button>
          </div>

          {/* Tab Content existente... */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <h3 className="text-xl font-bold text-white">Resumo do Mês</h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white/5 rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-400 text-sm">Vendas Pagas</p>
                      <p className="text-2xl font-bold text-green-400">{paidSalesCount}</p>
                    </div>
                    <i className="ri-check-double-line text-green-400 text-2xl"></i>
                  </div>
                </div>

                <div className="bg-white/5 rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-400 text-sm">Vendas Pendentes</p>
                      <p className="text-2xl font-bold text-yellow-400">
                        {sales.filter((s) => s.status === 'pending').length}
                      </p>
                    </div>
                    <i className="ri-time-line text-yellow-400 text-2xl"></i>
                  </div>
                </div>

                <div className="bg-white/5 rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-400 text-sm">Taxa de Conversão</p>
                      <p className="text-2xl font-bold text-blue-400">12.5%</p>
                    </div>
                    <i className="ri-pie-chart-line text-blue-400 text-2xl"></i>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'sales' && (
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-white">Histórico de Vendas</h3>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-white/5">
                    <tr>
                      <th className="text-left py-3 px-4 text-gray-300 font-medium">Cliente</th>
                      <th className="text-left py-3 px-4 text-gray-300 font-medium">Valor</th>
                      <th className="text-left py-3 px-4 text-gray-300 font-medium">Comissão</th>
                      <th className="text-left py-3 px-4 text-gray-300 font-medium">Status</th>
                      <th className="text-left py-3 px-4 text-gray-300 font-medium">Data</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sales.map((sale) => (
                      <tr key={sale.id} className="border-b border-white/10 hover:bg-white/5">
                        <td className="py-3 px-4">
                          <div>
                            <p className="text-white font-medium">{sale.customer_name}</p>
                            <p className="text-gray-400 text-sm">{sale.customer_email}</p>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-white">R$ {sale.sale_amount.toFixed(2)}</td>
                        <td className="py-3 px-4 text-green-400">R$ {sale.commission_earned.toFixed(2)}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-1 rounded text-xs font-medium ${
                              sale.status === 'paid'
                                ? 'bg-green-500/20 text-green-300'
                                : 'bg-yellow-500/20 text-yellow-300'
                            }`}
                          >
                            {sale.status === 'paid' ? 'Pago' : 'Pendente'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-gray-300">
                          {new Date(sale.created_at).toLocaleDateString('pt-BR')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'materials' && (
            <div className="space-y-6">
              <h3 className="text-xl font-bold text-white">Material de Apoio</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-white/5 rounded-xl p-6 text-center">
                  <i className="ri-image-line text-4xl text-blue-400 mb-4"></i>
                  <h4 className="text-white font-medium mb-2">Banners</h4>
                  <p className="text-gray-400 text-sm mb-4">Banners promocionais para redes sociais</p>
                  <button className="bg-blue-500/20 text-blue-300 px-4 py-2 rounded-lg hover:bg-blue-500/30 transition-colors cursor-pointer whitespace-nowrap">
                    <i className="ri-download-line mr-2"></i>
                    Download
                  </button>
                </div>

                <div className="bg-white/5 rounded-xl p-6 text-center">
                  <i className="ri-video-line text-4xl text-purple-400 mb-4"></i>
                  <h4 className="text-white font-medium mb-2">Vídeos</h4>
                  <p className="text-gray-400 text-sm mb-4">Vídeos explicativos do serviço</p>
                  <button className="bg-purple-500/20 text-purple-300 px-4 py-2 rounded-lg hover:bg-purple-500/30 transition-colors cursor-pointer whitespace-nowrap">
                    <i className="ri-download-line mr-2"></i>
                    Download
                  </button>
                </div>

                <div className="bg-white/5 rounded-xl p-6 text-center">
                  <i className="ri-file-text-line text-4xl text-green-400 mb-4"></i>
                  <h4 className="text-white font-medium mb-2">Manual</h4>
                  <p className="text-gray-400 text-sm mb-4">Guia completo de vendas</p>
                  <button className="bg-green-500/20 text-green-300 px-4 py-2 rounded-lg hover:bg-green-500/30 transition-colors cursor-pointer whitespace-nowrap">
                    <i className="ri-download-line mr-2"></i>
                    Download
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
