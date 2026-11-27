import { useEffect, useState } from 'react';
import { UserCheck, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { getCurrentMonthString, getTodayDateString } from '../utils/dateUtils';

export default function StaffAttendancePage() {
  const { showToast } = useToast();
  const [month, setMonth] = useState(getCurrentMonthString());
  const [records, setRecords] = useState([]);

  const load = () => api.attendance.getAll({ month }).then((res) => setRecords(res.attendance));

  useEffect(() => {
    load();
  }, [month]);

  const todayStr = getTodayDateString();
  const todayMarked = records.find((r) => r.date === todayStr);

  const handleCheckIn = async () => {
    try {
      await api.attendance.checkIn();
      showToast('Checked in for today!');
      load();
    } catch (err) {
      showToast(err.message || 'Could not check in', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Attendance</h1>
          <p className="text-sm text-slate-500">One-click daily check-in and monthly attendance log</p>
        </div>
        <input
          type="month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium"
        />
      </div>

      <div className="bg-white rounded-2xl p-6 border border-slate-200/70 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase text-slate-400">Today ({todayStr})</p>
          <p className="text-lg font-bold text-slate-900 mt-0.5">
            {todayMarked ? `Marked as ${todayMarked.status.toUpperCase()}` : 'Not Checked In Yet'}
          </p>
        </div>
        <button
          onClick={handleCheckIn}
          disabled={Boolean(todayMarked)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-500 text-white font-semibold text-sm transition-colors"
        >
          <UserCheck className="w-4 h-4" />
          {todayMarked ? 'Already Marked Today' : "Mark Today's Attendance"}
        </button>
      </div>

      <div className="bg-white rounded-2xl p-6 border border-slate-200/70 shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs font-semibold uppercase text-slate-400 border-b border-slate-100">
              <th className="pb-3">Date</th>
              <th className="pb-3">Status</th>
              <th className="pb-3">Waiver</th>
              <th className="pb-3">Check-In Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {records.map((r) => (
              <tr key={r._id}>
                <td className="py-3 font-mono text-xs">{r.date}</td>
                <td className="py-3">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                      r.status === 'present'
                        ? 'bg-emerald-50 text-emerald-700'
                        : r.status === 'absent'
                        ? 'bg-rose-50 text-rose-700'
                        : r.status === 'half-day'
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-sky-50 text-sky-700'
                    }`}
                  >
                    {r.status}
                  </span>
                </td>
                <td className="py-3">
                  {r.waiveDeduction ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <ShieldCheck className="w-3.5 h-3.5" /> Waived
                    </span>
                  ) : (
                    <span className="text-xs text-slate-400">—</span>
                  )}
                </td>
                <td className="py-3 text-xs text-slate-500">
                  {r.checkInTime ? new Date(r.checkInTime).toLocaleTimeString('en-IN') : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
