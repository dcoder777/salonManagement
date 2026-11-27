import { useEffect, useState } from 'react';
import {
  IndianRupee,
  TrendingUp,
  Scissors,
  Users,
  Clock,
  Award,
  Calculator,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, getCurrentMonthString } from '../utils/dateUtils';

const PIE_COLORS = ['#4f46e5', '#f43f5e', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4'];

export default function AdminDashboard() {
  const { settings } = useAuth();
  const cur = settings?.currencySymbol || '₹';
  const [month, setMonth] = useState(getCurrentMonthString());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.analytics
      .dashboard(month)
      .then(setData)
      .finally(() => setLoading(false));
  }, [month]);

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-9 w-9 border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  const { kpis, calculator, dailyTrend, categoryBreakdown, topServices, staffLeaderboard } = data;

  const kpiCards = [
    { label: "Today's Revenue", value: formatCurrency(kpis.todayRevenue, cur), icon: IndianRupee, color: 'bg-indigo-50 text-indigo-600' },
    { label: 'Month Gross Revenue', value: formatCurrency(kpis.grossRevenue, cur), icon: TrendingUp, color: 'bg-emerald-50 text-emerald-600' },
    { label: 'Services Completed', value: kpis.totalServicesCompleted, icon: Scissors, color: 'bg-rose-50 text-rose-600' },
    { label: 'Active Staff', value: kpis.activeStaffCount, icon: Users, color: 'bg-sky-50 text-sky-600' },
    { label: 'Pending Leaves', value: kpis.pendingLeavesCount, icon: Clock, color: 'bg-amber-50 text-amber-600' },
    { label: 'Commissions Payable', value: formatCurrency(kpis.totalCommissions, cur), icon: Award, color: 'bg-purple-50 text-purple-600' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
          <p className="text-sm text-slate-500">Salon performance, revenue &amp; profit overview</p>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold uppercase text-slate-500">Month:</label>
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {kpiCards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="bg-white rounded-2xl p-4 border border-slate-200/70 shadow-sm">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${c.color}`}>
                <Icon className="w-4 h-4" />
              </div>
              <p className="text-xs font-medium text-slate-500">{c.label}</p>
              <p className="text-lg font-bold text-slate-900 mt-0.5">{c.value}</p>
            </div>
          );
        })}
      </div>

      {/* Monthly Revenue Calculator Panel */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/70 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Calculator className="w-5 h-5 text-indigo-600" />
          <h2 className="text-lg font-bold text-slate-900">Monthly Revenue &amp; Profit Calculator</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
            <p className="text-xs text-slate-500">Gross Service Revenue</p>
            <p className="text-lg font-bold text-slate-900 mt-1">{formatCurrency(calculator.grossRevenue, cur)}</p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
            <p className="text-xs text-slate-500">Discounts Given</p>
            <p className="text-lg font-bold text-amber-600 mt-1">-{formatCurrency(calculator.totalDiscounts, cur)}</p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
            <p className="text-xs text-slate-500">GST / Tax Collected</p>
            <p className="text-lg font-bold text-slate-700 mt-1">{formatCurrency(calculator.totalTax, cur)}</p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
            <p className="text-xs text-slate-500">Net Staff Base Salaries</p>
            <p className="text-lg font-bold text-rose-600 mt-1">-{formatCurrency(calculator.totalNetBaseSalaries, cur)}</p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
            <p className="text-xs text-slate-500">Staff Commissions</p>
            <p className="text-lg font-bold text-rose-600 mt-1">-{formatCurrency(calculator.totalCommissions, cur)}</p>
          </div>
          <div className={`p-3.5 rounded-xl border ${calculator.netProfit >= 0 ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'}`}>
            <p className="text-xs font-semibold text-slate-600">Net Salon Profit</p>
            <p className={`text-lg font-extrabold mt-1 ${calculator.netProfit >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
              {formatCurrency(calculator.netProfit, cur)}
            </p>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 border border-slate-200/70 shadow-sm">
          <h3 className="text-base font-bold text-slate-900 mb-4">Daily Revenue Trend</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyTrend}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => formatCurrency(v, cur)} />
                <Area type="monotone" dataKey="revenue" stroke="#4f46e5" strokeWidth={2} fill="url(#revGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-sm">
          <h3 className="text-base font-bold text-slate-900 mb-4">Revenue by Category</h3>
          <div className="h-64">
            {categoryBreakdown.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-slate-400">No sales this month</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryBreakdown}
                    dataKey="revenue"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={80}
                    paddingAngle={3}
                  >
                    {categoryBreakdown.map((_, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => formatCurrency(v, cur)} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="flex flex-wrap gap-2 mt-2 justify-center">
            {categoryBreakdown.map((c, idx) => (
              <span key={c.category} className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }} />
                {c.category}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Top Services & Staff Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-sm">
          <h3 className="text-base font-bold text-slate-900 mb-4">Top Services by Revenue</h3>
          <div className="h-64">
            {topServices.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-slate-400">No service data</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topServices} layout="vertical" margin={{ left: 10, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v) => formatCurrency(v, cur)} />
                  <Bar dataKey="revenue" fill="#f43f5e" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-sm overflow-x-auto">
          <h3 className="text-base font-bold text-slate-900 mb-4">Staff Performance Leaderboard</h3>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs font-semibold uppercase text-slate-400 border-b border-slate-100">
                <th className="pb-2.5">Staff</th>
                <th className="pb-2.5 text-right">Services</th>
                <th className="pb-2.5 text-right">Revenue</th>
                <th className="pb-2.5 text-right">Commission</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {staffLeaderboard.map((s) => (
                <tr key={s.staffId} className="hover:bg-slate-50/70">
                  <td className="py-2.5">
                    <div className="font-medium text-slate-800">{s.name}</div>
                    <div className="text-xs font-mono text-slate-400">{s.staffCode}</div>
                  </td>
                  <td className="py-2.5 text-right font-medium text-slate-700">{s.servicesCount}</td>
                  <td className="py-2.5 text-right font-semibold text-slate-900">{formatCurrency(s.revenueGenerated, cur)}</td>
                  <td className="py-2.5 text-right font-semibold text-indigo-600">{formatCurrency(s.earnedCommission, cur)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
