import { useEffect, useState } from 'react';
import { Check, X, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { getCurrentMonthString, getTodayDateString } from '../utils/dateUtils';

export default function AttendanceLeavesPage() {
  const { showToast } = useToast();
  const [month, setMonth] = useState(getCurrentMonthString());
  const [selectedDate, setSelectedDate] = useState(getTodayDateString());
  const [staffList, setStaffList] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [leaves, setLeaves] = useState([]);

  const loadAll = async () => {
    const [stfRes, attRes, lvRes] = await Promise.all([
      api.staff.getAll(),
      api.attendance.getAll({ month }),
      api.leaves.getAll(),
    ]);
    setStaffList(stfRes.staff.filter((s) => s.status === 'active'));
    setAttendance(attRes.attendance);
    setLeaves(lvRes.leaves);
  };

  useEffect(() => {
    loadAll();
  }, [month]);

  const handleMark = async (staffId, status) => {
    await api.attendance.mark({ staffId, date: selectedDate, status, waiveDeduction: false });
    showToast(`Marked ${status} for ${selectedDate}`);
    loadAll();
  };

  const handleWaive = async (recordId) => {
    const { attendance: updated } = await api.attendance.waive(recordId);
    showToast(updated.waiveDeduction ? 'Deduction waived' : 'Waiver removed');
    loadAll();
  };

  const handleReviewLeave = async (id, status) => {
    await api.leaves.review(id, status);
    showToast(`Leave ${status}${status === 'approved' ? ' & attendance updated' : ''}`);
    loadAll();
  };

  const dateRecordMap = new Map();
  attendance
    .filter((a) => a.date === selectedDate)
    .forEach((a) => dateRecordMap.set(a.staffId, a));

  const pendingLeaves = leaves.filter((l) => l.status === 'pending');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Attendance &amp; Leave Management</h1>
          <p className="text-sm text-slate-500">
            Mark daily attendance, waive absence deductions, and review leave requests
          </p>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => {
              setSelectedDate(e.target.value);
              setMonth(e.target.value.slice(0, 7));
            }}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium"
          />
        </div>
      </div>

      {/* Daily Attendance Sheet */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/70 shadow-sm overflow-x-auto">
        <h2 className="text-lg font-bold text-slate-900 mb-4">
          Daily Attendance Sheet — <span className="text-indigo-600">{selectedDate}</span>
        </h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs font-semibold uppercase text-slate-400 border-b border-slate-100">
              <th className="pb-3">Staff</th>
              <th className="pb-3">Current Status</th>
              <th className="pb-3">Mark Status</th>
              <th className="pb-3">Deduction Waiver</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {staffList.map((st) => {
              const rec = dateRecordMap.get(st._id);
              const canWaive = rec && (rec.status === 'absent' || rec.status === 'half-day');
              return (
                <tr key={st._id}>
                  <td className="py-3">
                    <div className="font-semibold text-slate-900">{st.name}</div>
                    <div className="text-xs font-mono text-slate-400">{st.staffCode}</div>
                  </td>
                  <td className="py-3">
                    {rec ? (
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                          rec.status === 'present'
                            ? 'bg-emerald-50 text-emerald-700'
                            : rec.status === 'absent'
                            ? 'bg-rose-50 text-rose-700'
                            : rec.status === 'half-day'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-sky-50 text-sky-700'
                        }`}
                      >
                        {rec.status}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">Not Marked</span>
                    )}
                  </td>
                  <td className="py-3">
                    <div className="flex flex-wrap gap-1.5">
                      {['present', 'absent', 'half-day', 'leave'].map((status) => (
                        <button
                          key={status}
                          onClick={() => handleMark(st._id, status)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-medium capitalize border transition-colors ${
                            rec?.status === status
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </td>
                  <td className="py-3">
                    {canWaive ? (
                      <button
                        onClick={() => handleWaive(rec._id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                          rec.waiveDeduction
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        {rec.waiveDeduction ? 'Waived (No Deduction)' : 'Waive Deduction'}
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Monthly Absent / Half-Day Waiver Quick List */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/70 shadow-sm overflow-x-auto">
        <h2 className="text-lg font-bold text-slate-900 mb-4">
          Monthly Absences &amp; Half-Days ({month})
        </h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs font-semibold uppercase text-slate-400 border-b border-slate-100">
              <th className="pb-3">Date</th>
              <th className="pb-3">Staff</th>
              <th className="pb-3">Status</th>
              <th className="pb-3">Waiver</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {attendance
              .filter((a) => a.status === 'absent' || a.status === 'half-day')
              .map((rec) => (
                <tr key={rec._id}>
                  <td className="py-2.5 font-mono text-xs">{rec.date}</td>
                  <td className="py-2.5">
                    <span className="font-medium text-slate-800">{rec.staff?.name}</span>{' '}
                    <span className="text-xs font-mono text-slate-400">({rec.staff?.staffCode})</span>
                  </td>
                  <td className="py-2.5 capitalize font-medium text-rose-600">{rec.status}</td>
                  <td className="py-2.5">
                    <button
                      onClick={() => handleWaive(rec._id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border ${
                        rec.waiveDeduction
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      {rec.waiveDeduction ? 'Deduction Waived' : 'Waive Deduction'}
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* Pending Leave Requests */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/70 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 mb-4">
          Pending Leave Requests ({pendingLeaves.length})
        </h2>
        {pendingLeaves.length === 0 ? (
          <p className="text-sm text-slate-400">No pending leave requests.</p>
        ) : (
          <div className="space-y-3">
            {pendingLeaves.map((lv) => (
              <div
                key={lv._id}
                className="p-4 rounded-xl border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{lv.staff?.name}</span>
                    <span className="px-2 py-0.5 rounded bg-slate-100 font-mono text-xs text-slate-600">
                      {lv.staff?.staffCode}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold">
                      {lv.leaveType}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Dates: <b>{lv.startDate}</b> to <b>{lv.endDate}</b>
                  </p>
                  <p className="text-sm text-slate-700 mt-1">{lv.reason}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => handleReviewLeave(lv._id, 'approved')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                  >
                    <Check className="w-4 h-4" /> Approve
                  </button>
                  <button
                    onClick={() => handleReviewLeave(lv._id, 'rejected')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
                  >
                    <X className="w-4 h-4" /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
