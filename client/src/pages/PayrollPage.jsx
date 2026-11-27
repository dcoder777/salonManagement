import { useEffect, useState } from 'react';
import { Wallet } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, getCurrentMonthString } from '../utils/dateUtils';

export default function PayrollPage() {
  const { settings } = useAuth();
  const cur = settings?.currencySymbol || '₹';
  const [month, setMonth] = useState(getCurrentMonthString());
  const [payroll, setPayroll] = useState([]);

  useEffect(() => {
    api.analytics.payroll(month).then((res) => setPayroll(res.payroll));
  }, [month]);

  const totals = payroll.reduce(
    (acc, p) => ({
      base: acc.base + p.baseSalary,
      deduction: acc.deduction + p.absenceDeduction,
      commission: acc.commission + p.earnedCommission,
      net: acc.net + p.netPayableSalary,
    }),
    { base: 0, deduction: 0, commission: 0, net: 0 }
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Payroll &amp; Salary Summary</h1>
          <p className="text-sm text-slate-500">
            Base salary minus unwaived absence deductions plus per-service commissions
          </p>
        </div>
        <input
          type="month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium"
        />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/70 shadow-sm overflow-x-auto">
        <div className="p-5 border-b border-slate-100 flex items-center gap-2">
          <Wallet className="w-5 h-5 text-indigo-600" />
          <h2 className="font-bold text-slate-900">Monthly Staff Payroll ({month})</h2>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs font-semibold uppercase text-slate-400 border-b border-slate-100">
              <th className="p-4">Staff Code</th>
              <th className="p-4">Name</th>
              <th className="p-4 text-right">Base Salary</th>
              <th className="p-4 text-center">Present</th>
              <th className="p-4 text-center">Unwaived Abs</th>
              <th className="p-4 text-center">Waived Abs</th>
              <th className="p-4 text-right">Deduction</th>
              <th className="p-4 text-right">Commission</th>
              <th className="p-4 text-right">Net Payable</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {payroll.map((p) => (
              <tr key={p.staffId} className="hover:bg-slate-50/70">
                <td className="p-4 font-mono font-bold text-indigo-600">{p.staffCode}</td>
                <td className="p-4">
                  <div className="font-semibold text-slate-900">{p.name}</div>
                  <div className="text-xs text-slate-400 capitalize">{p.status}</div>
                </td>
                <td className="p-4 text-right">{formatCurrency(p.baseSalary, cur)}</td>
                <td className="p-4 text-center font-medium text-emerald-700">{p.presentDays}</td>
                <td className="p-4 text-center font-medium text-rose-600">{p.unwaivedAbsences}</td>
                <td className="p-4 text-center font-medium text-sky-600">{p.waivedAbsences}</td>
                <td className="p-4 text-right text-rose-600">-{formatCurrency(p.absenceDeduction, cur)}</td>
                <td className="p-4 text-right text-indigo-600 font-semibold">
                  +{formatCurrency(p.earnedCommission, cur)}
                </td>
                <td className="p-4 text-right font-extrabold text-slate-900">
                  {formatCurrency(p.netPayableSalary, cur)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-slate-50 font-bold text-slate-900 border-t border-slate-200">
              <td colSpan={2} className="p-4">Totals</td>
              <td className="p-4 text-right">{formatCurrency(totals.base, cur)}</td>
              <td colSpan={3} />
              <td className="p-4 text-right text-rose-600">-{formatCurrency(totals.deduction, cur)}</td>
              <td className="p-4 text-right text-indigo-600">+{formatCurrency(totals.commission, cur)}</td>
              <td className="p-4 text-right text-emerald-700">{formatCurrency(totals.net, cur)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
