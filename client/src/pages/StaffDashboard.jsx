import { useEffect, useState } from 'react';
import { Scissors, IndianRupee, Award, Wallet, UserCheck } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency, getCurrentMonthString } from '../utils/dateUtils';

export default function StaffDashboard() {
  const { user, settings } = useAuth();
  const { showToast } = useToast();
  const cur = settings?.currencySymbol || '₹';

  const [month, setMonth] = useState(getCurrentMonthString());
  const [data, setData] = useState(null);

  const load = () => api.analytics.mySummary(month).then(setData);

  useEffect(() => {
    load();
  }, [month]);

  const handleCheckIn = async () => {
    try {
      await api.attendance.checkIn();
      showToast("Today's attendance marked!");
      load();
    } catch (err) {
      showToast(err.message || 'Already checked in', 'info');
    }
  };

  if (!data) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-9 w-9 border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  const { summary, serviceHistory } = data;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Welcome, {user?.name}{' '}
            <span className="text-base font-mono text-indigo-600">({user?.staffCode})</span>
          </h1>
          <p className="text-sm text-slate-500">Your personal performance, commission &amp; salary estimate</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleCheckIn}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
          >
            <UserCheck className="w-4 h-4" /> Mark Today&apos;s Attendance
          </button>
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium"
          />
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-sm">
          <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center mb-3">
            <Scissors className="w-4 h-4" />
          </div>
          <p className="text-xs text-slate-500">Services Performed</p>
          <p className="text-xl font-bold text-slate-900 mt-0.5">{summary.servicesCount}</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-sm">
          <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center mb-3">
            <IndianRupee className="w-4 h-4" />
          </div>
          <p className="text-xs text-slate-500">Revenue Generated</p>
          <p className="text-xl font-bold text-slate-900 mt-0.5">{formatCurrency(summary.revenueGenerated, cur)}</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-sm">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3">
            <Award className="w-4 h-4" />
          </div>
          <p className="text-xs text-slate-500">Commission Earned</p>
          <p className="text-xl font-bold text-indigo-600 mt-0.5">{formatCurrency(summary.earnedCommission, cur)}</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-sm">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
            <Wallet className="w-4 h-4" />
          </div>
          <p className="text-xs text-slate-500">Estimated Net Salary</p>
          <p className="text-xl font-bold text-emerald-700 mt-0.5">{formatCurrency(summary.netPayableSalary, cur)}</p>
        </div>
      </div>

      {/* Salary Breakdown */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/70 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 mb-4">Salary &amp; Attendance Breakdown ({month})</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 text-sm">
          <div className="p-3 rounded-xl bg-slate-50">
            <p className="text-xs text-slate-500">Base Salary</p>
            <p className="font-bold text-slate-900 mt-1">{formatCurrency(summary.baseSalary, cur)}</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50">
            <p className="text-xs text-slate-500">Days Present</p>
            <p className="font-bold text-emerald-700 mt-1">{summary.presentDays}</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50">
            <p className="text-xs text-slate-500">Unwaived Absences</p>
            <p className="font-bold text-rose-600 mt-1">{summary.unwaivedAbsences}</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50">
            <p className="text-xs text-slate-500">Waived Absences</p>
            <p className="font-bold text-sky-600 mt-1">{summary.waivedAbsences}</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50">
            <p className="text-xs text-slate-500">Absence Deduction</p>
            <p className="font-bold text-rose-600 mt-1">-{formatCurrency(summary.absenceDeduction, cur)}</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50">
            <p className="text-xs text-slate-500">+ Commission</p>
            <p className="font-bold text-indigo-600 mt-1">+{formatCurrency(summary.earnedCommission, cur)}</p>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
            <p className="text-xs text-emerald-700 font-semibold">Net Payable</p>
            <p className="font-extrabold text-emerald-800 mt-1">{formatCurrency(summary.netPayableSalary, cur)}</p>
          </div>
        </div>
      </div>

      {/* Service History */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/70 shadow-sm overflow-x-auto">
        <h2 className="text-lg font-bold text-slate-900 mb-4">My Service &amp; Commission History</h2>
        {serviceHistory.length === 0 ? (
          <p className="text-sm text-slate-400">No services logged for this month yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs font-semibold uppercase text-slate-400 border-b border-slate-100">
                <th className="pb-3">Receipt #</th>
                <th className="pb-3">Client</th>
                <th className="pb-3">Service</th>
                <th className="pb-3 text-center">Qty</th>
                <th className="pb-3 text-right">Service Total</th>
                <th className="pb-3 text-right">Comm %</th>
                <th className="pb-3 text-right">Earned</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {serviceHistory.map((h, i) => (
                <tr key={i}>
                  <td className="py-3 font-mono text-xs text-indigo-600 font-semibold">{h.receiptNumber}</td>
                  <td className="py-3 text-slate-800">{h.clientName}</td>
                  <td className="py-3 font-medium text-slate-900">{h.serviceName}</td>
                  <td className="py-3 text-center">{h.quantity}</td>
                  <td className="py-3 text-right">{formatCurrency(h.price * h.quantity, cur)}</td>
                  <td className="py-3 text-right text-slate-500">{h.commissionPercent}%</td>
                  <td className="py-3 text-right font-bold text-indigo-600">
                    {formatCurrency(h.commissionAmount, cur)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
