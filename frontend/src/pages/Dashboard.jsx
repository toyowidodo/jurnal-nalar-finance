import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Users, BookOpen, CreditCard, DollarSign, FileText, AlertCircle, Loader2, BarChart3 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import api from '../utils/axios';

const formatRupiah = (val) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val || 0);

const formatRupiahShort = (val) => {
  if (val >= 1_000_000) return `Rp ${(val / 1_000_000).toFixed(1)}jt`;
  if (val >= 1_000) return `Rp ${(val / 1_000).toFixed(0)}rb`;
  return `Rp ${val}`;
};

// Custom tooltip for the chart
const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg p-4 min-w-[180px]">
      <p className="text-sm font-semibold text-slate-900 dark:text-white mb-2">{label}</p>
      {payload.map((entry, i) => (
        <div key={i} className="flex items-center justify-between gap-4 text-sm">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
            <span className="text-slate-500 dark:text-slate-400">{entry.name}</span>
          </div>
          <span className="font-semibold text-slate-900 dark:text-white">{formatRupiah(entry.value)}</span>
        </div>
      ))}
    </div>
  );
};

const Dashboard = () => {
  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [chartData,       setChartData]       = useState([]);
  const [recentIncomes,   setRecentIncomes]   = useState([]);
  const [recentExpenses,  setRecentExpenses]  = useState([]);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [statsRes, chartRes, incomeRes, expenseRes] = await Promise.all([
          api.get('/dashboard/stats'),
          api.get('/dashboard/chart'),
          api.get('/incomes'),
          api.get('/expenses'),
        ]);
        setStats(statsRes.data.data);
        setChartData(chartRes.data.data);
        setRecentIncomes(incomeRes.data.data.slice(0, 3));
        setRecentExpenses(expenseRes.data.data.slice(0, 3));
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3 text-slate-400">
          <Loader2 size={32} className="animate-spin text-primary" />
          <p className="text-sm">Memuat data dashboard...</p>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Pemasukan',
      value: formatRupiah(stats?.total_pemasukan),
      icon: <TrendingUp className="text-green-500" size={22} />,
      iconBg: 'bg-green-50 dark:bg-green-500/10',
      badge: 'text-green-700 bg-green-100 dark:bg-green-500/10 dark:text-green-400',
      badgeText: 'Pemasukan',
    },
    {
      title: 'Total Pengeluaran',
      value: formatRupiah(stats?.total_pengeluaran),
      icon: <TrendingDown className="text-red-500" size={22} />,
      iconBg: 'bg-red-50 dark:bg-red-500/10',
      badge: 'text-red-700 bg-red-100 dark:bg-red-500/10 dark:text-red-400',
      badgeText: 'Pengeluaran',
    },
    {
      title: 'Total Saldo',
      value: formatRupiah(stats?.total_saldo),
      icon: <DollarSign className="text-blue-500" size={22} />,
      iconBg: 'bg-blue-50 dark:bg-blue-500/10',
      badge: stats?.total_saldo >= 0 ? 'text-blue-700 bg-blue-100 dark:bg-blue-500/10 dark:text-blue-400' : 'text-red-700 bg-red-100 dark:bg-red-500/10 dark:text-red-400',
      badgeText: 'Saldo',
    },
    {
      title: 'Jurnal Aktif',
      value: stats?.total_jurnal ?? 0,
      icon: <BookOpen className="text-indigo-500" size={22} />,
      iconBg: 'bg-indigo-50 dark:bg-indigo-500/10',
      badge: 'text-indigo-700 bg-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-400',
      badgeText: 'Jurnal',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Dashboard Keuangan</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Ringkasan aktivitas keuangan Jurnal Nalar.
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {statCards.map((stat, index) => (
          <div key={index} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start">
              <div className={`p-2.5 rounded-xl ${stat.iconBg}`}>
                {stat.icon}
              </div>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${stat.badge}`}>
                {stat.badgeText}
              </span>
            </div>
            <div className="mt-4">
              <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{stat.title}</p>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-1 leading-tight">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Artikel',    value: stats?.total_artikel ?? 0,       icon: <FileText size={18} className="text-violet-500" />, bg: 'bg-violet-50 dark:bg-violet-500/10' },
          { label: 'Total Author',     value: stats?.total_author ?? 0,        icon: <Users size={18} className="text-cyan-500" />,     bg: 'bg-cyan-50 dark:bg-cyan-500/10' },
          { label: 'Tagihan Belum Lunas', value: stats?.tagihan_belum_lunas ?? 0, icon: <AlertCircle size={18} className="text-orange-500" />, bg: 'bg-orange-50 dark:bg-orange-500/10' },
        ].map((s, i) => (
          <div key={i} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 flex items-center gap-4">
            <div className={`p-2.5 rounded-xl ${s.bg}`}>{s.icon}</div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">{s.label}</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Monthly Chart */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/10">
              <BarChart3 size={20} className="text-indigo-500" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Arus Keuangan Bulanan</h3>
              <p className="text-xs text-slate-400 mt-0.5">6 bulan terakhir — pemasukan vs pengeluaran</p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-emerald-500" />
              <span className="text-slate-500 dark:text-slate-400">Pemasukan</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-rose-500" />
              <span className="text-slate-500 dark:text-slate-400">Pengeluaran</span>
            </div>
          </div>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} barCategoryGap="20%" barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis
                dataKey="bulan"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#94a3b8', fontSize: 12 }}
                dy={8}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#94a3b8', fontSize: 12 }}
                tickFormatter={formatRupiahShort}
                width={70}
              />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(148, 163, 184, 0.08)' }} />
              <Bar
                dataKey="pemasukan"
                name="Pemasukan"
                fill="#10b981"
                radius={[6, 6, 0, 0]}
                maxBarSize={40}
              />
              <Bar
                dataKey="pengeluaran"
                name="Pengeluaran"
                fill="#f43f5e"
                radius={[6, 6, 0, 0]}
                maxBarSize={40}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Pemasukan */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Pemasukan Terakhir</h3>
            <a href="/pemasukan" className="text-sm text-primary hover:text-blue-700 font-medium">Lihat Semua →</a>
          </div>
          <div className="space-y-3">
            {recentIncomes.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-4">Belum ada data pemasukan.</p>
            ) : recentIncomes.map(item => (
              <div key={item.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-green-100 text-green-600 dark:bg-green-500/10 dark:text-green-400 flex items-center justify-center">
                    <TrendingUp size={16} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900 dark:text-white">{item.deskripsi}</p>
                    <p className="text-xs text-slate-400">{item.tanggal || '-'} · {item.kategori}</p>
                  </div>
                </div>
                <span className="text-sm font-bold text-green-600 dark:text-green-400">
                  +{formatRupiah(item.nominal)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Pengeluaran */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Pengeluaran Terakhir</h3>
            <a href="/pengeluaran" className="text-sm text-primary hover:text-blue-700 font-medium">Lihat Semua →</a>
          </div>
          <div className="space-y-3">
            {recentExpenses.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-4">Belum ada data pengeluaran.</p>
            ) : recentExpenses.map(item => (
              <div key={item.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-red-100 text-red-600 dark:bg-red-500/10 dark:text-red-400 flex items-center justify-center">
                    <CreditCard size={16} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900 dark:text-white">{item.deskripsi}</p>
                    <p className="text-xs text-slate-400">{item.tanggal || '-'} · {item.kategori}</p>
                  </div>
                </div>
                <span className="text-sm font-bold text-red-500 dark:text-red-400">
                  -{formatRupiah(item.nominal)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
