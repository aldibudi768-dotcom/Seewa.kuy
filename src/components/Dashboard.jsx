import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../contexts/AuthContext";
import api from "../services/api";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, AreaChart, Area
} from 'recharts';
import { 
  TrendingUp, TrendingDown, DollarSign, Calendar, Building, 
  RefreshCw, ShoppingCart, Activity,
  ArrowUpRight, ArrowDownRight, Clock
} from "lucide-react";

export const Dashboard = () => {
  const { user } = useAuth();
  const [dailyData, setDailyData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [branches, setBranches] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const isSuperAdmin = user?.role === 'super_admin';

  useEffect(() => {
    if (isSuperAdmin) {
      const fetchBranches = async () => {
        try {
          const res = await api.get('/branches');
          const uniqueBranches = Array.from(
            new Map(res.data.data.map(b => [b.id, b])).values()
          );
          setBranches(uniqueBranches);
        } catch (err) {
          console.error(err);
        }
      };
      fetchBranches();
    }
  }, [isSuperAdmin]);

  const fetchRevenue = useCallback(async () => {
    setLoading(true);
    try {
      const params = isSuperAdmin && selectedBranch ? { branch_id: selectedBranch } : {};
      const res = await api.get('/dashboard/revenue', { params });
      setDailyData(res.data.data.daily);
      setMonthlyData(res.data.data.monthly);
      setTotalRevenue(res.data.data.total_revenue);
      setLastUpdated(new Date());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [isSuperAdmin, selectedBranch]);

  useEffect(() => {
    const loadRevenue = async () => {
      await fetchRevenue();
    };
    loadRevenue();
  }, [fetchRevenue]);

  const getRevenueChange = () => {
    if (dailyData.length < 2) return { value: 0, isPositive: true };
    const today = dailyData[dailyData.length - 1]?.total || 0;
    const yesterday = dailyData[dailyData.length - 2]?.total || 0;
    if (yesterday === 0) return { value: today > 0 ? 100 : 0, isPositive: today > 0 };
    const change = ((today - yesterday) / yesterday) * 100;
    return { value: Math.abs(change).toFixed(1), isPositive: change >= 0 };
  };

  const revenueChange = getRevenueChange();
  const todayRevenue = dailyData[dailyData.length - 1]?.total || 0;
  const avgRevenue = dailyData.length 
    ? Math.floor(dailyData.reduce((a, b) => a + b.total, 0) / dailyData.length) 
    : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat data dashboard...</p>
        </div>
      </div>
    );
  }

  // Format Rupiah
  const formatRupiah = (angka) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(angka || 0);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 rounded-2xl p-6 md:p-8 text-white shadow-xl">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 opacity-10">
          <Activity className="h-64 w-64" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-3 flex-wrap">
              <span>📊</span> Dashboard Omzet
              <span className="inline-flex items-center gap-1 text-xs bg-green-500/20 px-2 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span>
                Live
              </span>
            </h1>
            <p className="text-blue-100 mt-1 flex items-center gap-2 flex-wrap">
              <span className="bg-white/20 px-2 py-0.5 rounded text-xs">
                {user?.role === 'super_admin' ? '🌐 Akses Global' : '🏢 ' + (user?.branch?.nama_cabang || 'Cabang')}
              </span>
              <span className="text-blue-200 text-sm">Selamat datang, {user?.nama}</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {isSuperAdmin && branches.length > 0 && (
              <div className="relative">
                <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-300 h-4 w-4" />
                <select
                  className="pl-9 pr-4 py-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-white/50 cursor-pointer"
                  value={selectedBranch}
                  onChange={(e) => setSelectedBranch(e.target.value)}
                >
                  <option value="" className="text-gray-800">🏢 Semua Cabang</option>
                  {branches.map(b => (
                    <option key={b.id} value={b.id} className="text-gray-800">
                      {b.nama_cabang}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <button
              onClick={fetchRevenue}
              className="p-2 bg-white/20 backdrop-blur-sm rounded-lg hover:bg-white/30 transition-all"
              title="Refresh data"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
            <div className="text-blue-100 text-xs flex items-center gap-1">
              <Clock className="h-3 w-3" />
              <span>{lastUpdated.toLocaleTimeString()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Cards - Responsif & Keren */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 md:gap-5">
        
        {/* Card 1: Total Pendapatan */}
        <div className="group bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-5 border border-gray-100 hover:border-blue-200 hover:-translate-y-1">
          <div className="flex justify-between items-start">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-500 truncate">Total Pendapatan</p>
              <p className="text-xl md:text-2xl font-bold text-gray-800 mt-1 truncate">
                {formatRupiah(totalRevenue)}
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-xl group-hover:scale-110 transition-transform duration-300 flex-shrink-0 ml-2">
              <DollarSign className="h-5 w-5 text-blue-600" />
            </div>
          </div>
          <div className="mt-3 flex items-center text-xs text-gray-400">
            <Calendar className="h-3 w-3 mr-1 flex-shrink-0" />
            <span className="truncate">Semua waktu</span>
          </div>
        </div>

        {/* Card 2: Pendapatan Hari Ini */}
        <div className="group bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-5 border border-gray-100 hover:border-green-200 hover:-translate-y-1">
          <div className="flex justify-between items-start">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-500 truncate">Pendapatan Hari Ini</p>
              <p className="text-xl md:text-2xl font-bold text-gray-800 mt-1 truncate">
                {formatRupiah(todayRevenue)}
              </p>
            </div>
            <div className={`p-3 rounded-xl group-hover:scale-110 transition-transform duration-300 flex-shrink-0 ml-2 ${
              revenueChange.isPositive ? 'bg-green-100' : 'bg-red-100'
            }`}>
              {revenueChange.isPositive ? 
                <TrendingUp className="h-5 w-5 text-green-600" /> : 
                <TrendingDown className="h-5 w-5 text-red-600" />
              }
            </div>
          </div>
          <div className="mt-3 flex items-center text-xs flex-wrap">
            {revenueChange.isPositive ? (
              <span className="text-green-600 font-medium flex items-center">
                <ArrowUpRight className="h-3 w-3 mr-0.5" /> ↑ {revenueChange.value}%
              </span>
            ) : (
              <span className="text-red-600 font-medium flex items-center">
                <ArrowDownRight className="h-3 w-3 mr-0.5" /> ↓ {revenueChange.value}%
              </span>
            )}
            <span className="text-gray-400 ml-1 truncate">dibanding kemarin</span>
          </div>
        </div>

        {/* Card 3: Rata-rata per Hari */}
        <div className="group bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-5 border border-gray-100 hover:border-purple-200 hover:-translate-y-1">
          <div className="flex justify-between items-start">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-500 truncate">Rata-rata per Hari</p>
              <p className="text-xl md:text-2xl font-bold text-gray-800 mt-1 truncate">
                {formatRupiah(avgRevenue)}
              </p>
            </div>
            <div className="p-3 bg-purple-100 rounded-xl group-hover:scale-110 transition-transform duration-300 flex-shrink-0 ml-2">
              <Activity className="h-5 w-5 text-purple-600" />
            </div>
          </div>
          <div className="mt-3 flex items-center text-xs text-gray-400">
            <span className="truncate">berdasarkan 7 hari terakhir</span>
          </div>
        </div>

        {/* Card 4: Total Transaksi */}
        <div className="group bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-5 border border-gray-100 hover:border-orange-200 hover:-translate-y-1">
          <div className="flex justify-between items-start">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-500 truncate">Total Transaksi</p>
              <p className="text-xl md:text-2xl font-bold text-gray-800 mt-1 truncate">
                {dailyData.reduce((a, b) => a + (b.total > 0 ? 1 : 0), 0)}
              </p>
            </div>
            <div className="p-3 bg-orange-100 rounded-xl group-hover:scale-110 transition-transform duration-300 flex-shrink-0 ml-2">
              <ShoppingCart className="h-5 w-5 text-orange-600" />
            </div>
          </div>
          <div className="mt-3 flex items-center text-xs text-gray-400">
            <span className="truncate">transaksi aktif</span>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
              <span className="h-3 w-3 bg-blue-500 rounded-full"></span>
              Pendapatan 7 Hari Terakhir
            </h2>
            <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded">Harian</span>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={dailyData}>
              <defs>
                <linearGradient id="dailyGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={(value) => `Rp${value/1000}k`} />
              <Tooltip 
                formatter={(value) => `Rp ${value.toLocaleString('id-ID')}`}
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              />
              <Area 
                type="monotone" 
                dataKey="total" 
                stroke="#3b82f6" 
                strokeWidth={2}
                fill="url(#dailyGradient)" 
                name="Omzet" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
              <span className="h-3 w-3 bg-emerald-500 rounded-full"></span>
              Pendapatan 12 Bulan Terakhir
            </h2>
            <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded">Bulanan</span>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" tick={{ fontSize: 10 }} />
              <YAxis tickFormatter={(value) => `Rp${value/1000}k`} />
              <Tooltip 
                formatter={(value) => `Rp ${value.toLocaleString('id-ID')}`}
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              />
              <Bar 
                dataKey="total" 
                fill="url(#monthlyGradient)" 
                radius={[4,4,0,0]} 
                name="Omzet" 
              />
              <defs>
                <linearGradient id="monthlyGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity={0.9}/>
                  <stop offset="100%" stopColor="#059669" stopOpacity={0.7}/>
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="text-right text-xs text-gray-400 border-t border-gray-100 pt-4">
        Terakhir diperbarui: {lastUpdated.toLocaleString('id-ID')}
      </div>
    </div>
  );
};

export default Dashboard;