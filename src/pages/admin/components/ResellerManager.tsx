import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';

interface Reseller {
  id: number;
  name: string;
  email: string;
  phone: string;
  company_name: string;
  affiliate_code: string;
  commission_rate: number;
  total_sales: number;
  total_commission: number;
  performance_level: string;
  status: string;
  created_at: string;
}

interface ResellerSale {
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
  id: number;
  level_name: string;
  min_sales: number;
  commission_bonus: number;
  benefits: any;
  color: string;
}

export default function ResellerManager() {
  const [resellers, setResellers] = useState<Reseller[]>([]);
  const [sales, setSales] = useState<ResellerSale[]>([]);
  const [performanceLevels, setPerformanceLevels] = useState<PerformanceLevel[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedReseller, setSelectedReseller] = useState<Reseller | null>(null);
  const [newReseller, setNewReseller] = useState({
    name: '',
    email: '',
    phone: '',
    company_name: '',
    commission_rate: 10,
    status: 'active'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Buscar revendedores
      const { data: resellersData, error: resellersError } = await supabase
        .from('resellers')
        .select('*')
        .order('total_sales', { ascending: false });

      if (resellersError) throw resellersError;
      setResellers(resellersData || []);

      // Buscar vendas
      const { data: salesData, error: salesError } = await supabase
        .from('reseller_sales')
        .select('*')
        .order('created_at', { ascending: false });

      if (salesError) throw salesError;
      setSales(salesData || []);

      // Buscar níveis de performance
      const { data: levelsData, error: levelsError } = await supabase
        .from('performance_levels')
        .select('*')
        .order('min_sales', { ascending: true });

      if (levelsError) throw levelsError;
      setPerformanceLevels(levelsData || []);

    } catch (error) {
      console.error('Erro ao buscar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateAffiliateCode = (name: string) => {
    const cleanName = name.replace(/[^a-zA-Z]/g, '').toUpperCase();
    const randomNum = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `${cleanName.substring(0, 6)}${randomNum}`;
  };

  const handleAddReseller = async () => {
    try {
      const affiliateCode = generateAffiliateCode(newReseller.name);
      
      const { error } = await supabase
        .from('resellers')
        .insert([{
          ...newReseller,
          affiliate_code: affiliateCode,
          total_sales: 0,
          total_commission: 0,
          performance_level: 'Bronze'
        }]);

      if (error) throw error;

      setNewReseller({
        name: '',
        email: '',
        phone: '',
        company_name: '',
        commission_rate: 10,
        status: 'active'
      });
      setShowAddModal(false);
      fetchData();
    } catch (error) {
      console.error('Erro ao adicionar revendedor:', error);
      alert('Erro ao adicionar revendedor');
    }
  };

  const handleStatusChange = async (resellerId: number, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('resellers')
        .update({ status: newStatus })
        .eq('id', resellerId);

      if (error) throw error;
      fetchData();
    } catch (error) {
      console.error('Erro ao alterar status:', error);
    }
  };

  const getPerformanceColor = (level: string) => {
    const levelData = performanceLevels.find(l => l.level_name.toLowerCase() === level.toLowerCase());
    return levelData?.color || '#gray';
  };

  const getPerformanceBadge = (level: string) => {
    switch(level.toLowerCase()) {
      case 'bronze': return { icon: 'ri-medal-line', color: 'text-amber-600' };
      case 'prata': return { icon: 'ri-medal-line', color: 'text-gray-400' };
      case 'ouro': return { icon: 'ri-medal-line', color: 'text-yellow-500' };
      case 'diamante': return { icon: 'ri-vip-diamond-line', color: 'text-cyan-400' };
      default: return { icon: 'ri-medal-line', color: 'text-gray-400' };
    }
  };

  const totalResellers = resellers.length;
  const activeResellers = resellers.filter(r => r.status === 'active').length;
  const totalSales = resellers.reduce((sum, r) => sum + r.total_sales, 0);
  const totalCommissions = resellers.reduce((sum, r) => sum + r.total_commission, 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <i className="ri-loader-4-line animate-spin text-4xl text-white"></i>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Gerenciar Revendedores</h2>
          <p className="text-gray-300 mt-1">Sistema completo de afiliados e recompensas</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-3 rounded-lg font-medium hover:from-green-700 hover:to-emerald-700 transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center"
        >
          <i className="ri-user-add-line mr-2"></i>
          Cadastrar Revendedor
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-200 text-sm">Total de Revendedores</p>
              <p className="text-3xl font-bold text-white">{totalResellers}</p>
            </div>
            <div className="bg-blue-500/20 p-3 rounded-xl">
              <i className="ri-team-line text-blue-400 text-2xl"></i>
            </div>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-200 text-sm">Revendedores Ativos</p>
              <p className="text-3xl font-bold text-white">{activeResellers}</p>
            </div>
            <div className="bg-green-500/20 p-3 rounded-xl">
              <i className="ri-user-star-line text-green-400 text-2xl"></i>
            </div>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-200 text-sm">Vendas Totais</p>
              <p className="text-3xl font-bold text-white">R$ {totalSales.toFixed(2)}</p>
            </div>
            <div className="bg-purple-500/20 p-3 rounded-xl">
              <i className="ri-money-dollar-circle-line text-purple-400 text-2xl"></i>
            </div>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-200 text-sm">Comissões Pagas</p>
              <p className="text-3xl font-bold text-white">R$ {totalCommissions.toFixed(2)}</p>
            </div>
            <div className="bg-orange-500/20 p-3 rounded-xl">
              <i className="ri-hand-coin-line text-orange-400 text-2xl"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 p-6">
        <div className="flex flex-wrap gap-2 mb-6">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'overview'
                ? 'bg-purple-600 text-white'
                : 'bg-white/10 text-gray-300 hover:bg-white/20'
            }`}
          >
            <i className="ri-dashboard-line mr-2"></i>
            Visão Geral
          </button>
          <button
            onClick={() => setActiveTab('resellers')}
            className={`px-4 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'resellers'
                ? 'bg-purple-600 text-white'
                : 'bg-white/10 text-gray-300 hover:bg-white/20'
            }`}
          >
            <i className="ri-team-line mr-2"></i>
            Revendedores
          </button>
          <button
            onClick={() => setActiveTab('sales')}
            className={`px-4 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'sales'
                ? 'bg-purple-600 text-white'
                : 'bg-white/10 text-gray-300 hover:bg-white/20'
            }`}
          >
            <i className="ri-line-chart-line mr-2"></i>
            Vendas
          </button>
          <button
            onClick={() => setActiveTab('performance')}
            className={`px-4 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'performance'
                ? 'bg-purple-600 text-white'
                : 'bg-white/10 text-gray-300 hover:bg-white/20'
            }`}
          >
            <i className="ri-trophy-line mr-2"></i>
            Níveis de Performance
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-white mb-4">Top Revendedores</h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {resellers.slice(0, 6).map((reseller, index) => {
                const badge = getPerformanceBadge(reseller.performance_level);
                return (
                  <div key={reseller.id} className="bg-white/5 rounded-xl p-4 border border-white/10">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <div className="bg-gradient-to-r from-blue-500 to-purple-500 w-10 h-10 rounded-full flex items-center justify-center text-white font-bold">
                          {index + 1}
                        </div>
                        <div>
                          <h4 className="text-white font-medium">{reseller.name}</h4>
                          <p className="text-gray-400 text-sm">{reseller.company_name}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <i className={`${badge.icon} ${badge.color} text-xl`}></i>
                        <span className="text-white font-medium">{reseller.performance_level}</span>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-400">Vendas Totais</p>
                        <p className="text-white font-medium">R$ {reseller.total_sales.toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-gray-400">Comissões</p>
                        <p className="text-green-400 font-medium">R$ {reseller.total_commission.toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-gray-400">Taxa</p>
                        <p className="text-white font-medium">{reseller.commission_rate}%</p>
                      </div>
                      <div>
                        <p className="text-gray-400">Código</p>
                        <p className="text-purple-400 font-mono">{reseller.affiliate_code}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'resellers' && (
          <div className="space-y-4">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-white/5">
                  <tr>
                    <th className="text-left py-3 px-4 text-gray-300 font-medium">Revendedor</th>
                    <th className="text-left py-3 px-4 text-gray-300 font-medium">Empresa</th>
                    <th className="text-left py-3 px-4 text-gray-300 font-medium">Código</th>
                    <th className="text-left py-3 px-4 text-gray-300 font-medium">Nível</th>
                    <th className="text-left py-3 px-4 text-gray-300 font-medium">Taxa</th>
                    <th className="text-left py-3 px-4 text-gray-300 font-medium">Vendas</th>
                    <th className="text-left py-3 px-4 text-gray-300 font-medium">Status</th>
                    <th className="text-left py-3 px-4 text-gray-300 font-medium">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {resellers.map((reseller) => {
                    const badge = getPerformanceBadge(reseller.performance_level);
                    return (
                      <tr key={reseller.id} className="border-b border-white/10 hover:bg-white/5">
                        <td className="py-3 px-4">
                          <div>
                            <p className="text-white font-medium">{reseller.name}</p>
                            <p className="text-gray-400 text-sm">{reseller.email}</p>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-white">{reseller.company_name}</td>
                        <td className="py-3 px-4">
                          <span className="bg-purple-500/20 text-purple-300 px-2 py-1 rounded font-mono text-sm">
                            {reseller.affiliate_code}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center space-x-2">
                            <i className={`${badge.icon} ${badge.color}`}></i>
                            <span className="text-white">{reseller.performance_level}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-white">{reseller.commission_rate}%</td>
                        <td className="py-3 px-4 text-green-400">R$ {reseller.total_sales.toFixed(2)}</td>
                        <td className="py-3 px-4">
                          <select
                            value={reseller.status}
                            onChange={(e) => handleStatusChange(reseller.id, e.target.value)}
                            className={`px-2 py-1 rounded text-xs font-medium cursor-pointer pr-8 ${
                              reseller.status === 'active' 
                                ? 'bg-green-500/20 text-green-300' 
                                : 'bg-red-500/20 text-red-300'
                            }`}
                          >
                            <option value="active">Ativo</option>
                            <option value="pending">Pendente</option>
                            <option value="suspended">Suspenso</option>
                          </select>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => setSelectedReseller(reseller)}
                              className="bg-blue-500/20 text-blue-400 p-2 rounded hover:bg-blue-500/30 transition-colors cursor-pointer"
                            >
                              <i className="ri-eye-line"></i>
                            </button>
                            <button className="bg-purple-500/20 text-purple-400 p-2 rounded hover:bg-purple-500/30 transition-colors cursor-pointer">
                              <i className="ri-share-line"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'sales' && (
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-white">Últimas Vendas</h3>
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
                  {sales.slice(0, 10).map((sale) => (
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
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          sale.status === 'paid' 
                            ? 'bg-green-500/20 text-green-300' 
                            : 'bg-yellow-500/20 text-yellow-300'
                        }`}>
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

        {activeTab === 'performance' && (
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-white">Níveis de Performance</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {performanceLevels.map((level) => (
                <div 
                  key={level.id} 
                  className="bg-white/5 rounded-xl p-6 border border-white/10"
                  style={{ borderColor: `${level.color}40` }}
                >
                  <div className="text-center mb-4">
                    <div 
                      className="w-16 h-16 rounded-full mx-auto mb-3 flex items-center justify-center"
                      style={{ backgroundColor: `${level.color}20` }}
                    >
                      <i 
                        className={`${getPerformanceBadge(level.level_name).icon} text-2xl`}
                        style={{ color: level.color }}
                      ></i>
                    </div>
                    <h4 className="text-xl font-bold text-white">{level.level_name}</h4>
                  </div>

                  <div className="space-y-3 text-sm">
                    <div>
                      <p className="text-gray-400">Vendas Mínimas</p>
                      <p className="text-white font-medium">{level.min_sales} vendas</p>
                    </div>
                    <div>
                      <p className="text-gray-400">Bônus de Comissão</p>
                      <p className="text-green-400 font-medium">+{level.commission_bonus}%</p>
                    </div>
                    <div>
                      <p className="text-gray-400">Benefícios</p>
                      <div className="text-white text-xs space-y-1">
                        {level.benefits && Object.entries(level.benefits).map(([key, value]) => (
                          <p key={key}>• {String(value)}</p>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-white/10">
                    <p className="text-gray-400 text-xs">
                      {resellers.filter(r => r.performance_level.toLowerCase() === level.level_name.toLowerCase()).length} revendedores
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Add Reseller Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Cadastrar Revendedor</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-300 hover:text-white cursor-pointer"
              >
                <i className="ri-close-line text-2xl"></i>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Nome Completo</label>
                <input
                  type="text"
                  value={newReseller.name}
                  onChange={(e) => setNewReseller({...newReseller, name: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  placeholder="Ex: João Silva"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
                <input
                  type="email"
                  value={newReseller.email}
                  onChange={(e) => setNewReseller({...newReseller, email: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  placeholder="joao@exemplo.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Telefone</label>
                <input
                  type="tel"
                  value={newReseller.phone}
                  onChange={(e) => setNewReseller({...newReseller, phone: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  placeholder="(11) 99999-9999"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Nome da Empresa</label>
                <input
                  type="text"
                  value={newReseller.company_name}
                  onChange={(e) => setNewReseller({...newReseller, company_name: e.target.value})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  placeholder="Silva Tech"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Taxa de Comissão (%)</label>
                <input
                  type="number"
                  value={newReseller.commission_rate}
                  onChange={(e) => setNewReseller({...newReseller, commission_rate: parseFloat(e.target.value)})}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white backdrop-blur-sm"
                  min="0"
                  max="50"
                  step="0.1"
                />
              </div>
            </div>

            <div className="flex space-x-3 pt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 bg-white/10 text-white py-2 rounded-lg hover:bg-white/20 transition-colors cursor-pointer whitespace-nowrap backdrop-blur-sm"
              >
                Cancelar
              </button>
              <button
                onClick={handleAddReseller}
                className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 text-white py-2 rounded-lg hover:from-green-700 hover:to-emerald-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                Cadastrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reseller Details Modal */}
      {selectedReseller && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 w-full max-w-2xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Detalhes do Revendedor</h3>
              <button
                onClick={() => setSelectedReseller(null)}
                className="text-gray-300 hover:text-white cursor-pointer"
              >
                <i className="ri-close-line text-2xl"></i>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <h4 className="text-white font-semibold mb-2">Informações Pessoais</h4>
                  <div className="space-y-2 text-sm">
                    <p><span className="text-gray-400">Nome:</span> <span className="text-white">{selectedReseller.name}</span></p>
                    <p><span className="text-gray-400">Email:</span> <span className="text-white">{selectedReseller.email}</span></p>
                    <p><span className="text-gray-400">Telefone:</span> <span className="text-white">{selectedReseller.phone}</span></p>
                    <p><span className="text-gray-400">Empresa:</span> <span className="text-white">{selectedReseller.company_name}</span></p>
                  </div>
                </div>

                <div>
                  <h4 className="text-white font-semibold mb-2">Link de Afiliado</h4>
                  <div className="bg-black/20 p-3 rounded-lg">
                    <p className="text-xs text-gray-400 mb-1">Código:</p>
                    <p className="text-purple-300 font-mono">{selectedReseller.affiliate_code}</p>
                    <p className="text-xs text-gray-400 mt-2 mb-1">Link:</p>
                    <p className="text-blue-300 text-xs break-all">
                      https://rmjiptv.com/registro?ref={selectedReseller.affiliate_code}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="text-white font-semibold mb-2">Performance</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Nível:</span>
                      <div className="flex items-center space-x-2">
                        <i className={`${getPerformanceBadge(selectedReseller.performance_level).icon} ${getPerformanceBadge(selectedReseller.performance_level).color}`}></i>
                        <span className="text-white">{selectedReseller.performance_level}</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Taxa de Comissão:</span>
                      <span className="text-white">{selectedReseller.commission_rate}%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Total de Vendas:</span>
                      <span className="text-green-400">R$ {selectedReseller.total_sales.toFixed(2)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Comissões Ganhas:</span>
                      <span className="text-green-400">R$ {selectedReseller.total_commission.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-white font-semibold mb-2">Status</h4>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    selectedReseller.status === 'active' 
                      ? 'bg-green-500/20 text-green-300' 
                      : 'bg-red-500/20 text-red-300'
                  }`}>
                    {selectedReseller.status === 'active' ? 'Ativo' : 'Inativo'}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-white/10">
              <div className="flex space-x-3">
                <button
                  onClick={() => navigator.clipboard.writeText(`https://rmjiptv.com/registro?ref=${selectedReseller.affiliate_code}`)}
                  className="flex-1 bg-purple-500/20 text-purple-300 py-2 px-4 rounded-lg hover:bg-purple-500/30 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <i className="ri-clipboard-line mr-2"></i>
                  Copiar Link
                </button>
                <button
                  onClick={() => setSelectedReseller(null)}
                  className="flex-1 bg-white/10 text-white py-2 px-4 rounded-lg hover:bg-white/20 transition-colors cursor-pointer whitespace-nowrap backdrop-blur-sm"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}