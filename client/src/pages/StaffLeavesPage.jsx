import { useEffect, useState } from 'react';
import { CalendarPlus } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { getTodayDateString } from '../utils/dateUtils';

export default function StaffLeavesPage() {
  const { showToast } = useToast();
  const [leaves, setLeaves] = useState([]);
  const [form, setForm] = useState({
    startDate: getTodayDateString(),
    endDate: getTodayDateString(),
    leaveType: 'Casual Leave',
    reason: '',
  });

  const load = () => api.leaves.getAll().then((res) => setLeaves(res.leaves));

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.leaves.apply(form);
      showToast('Leave application submitted');
      setForm({ ...form, reason: '' });
      load();
    } catch (err) {
      showToast(err.message || 'Failed to submit leave', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Apply for Leave</h1>
        <p className="text-sm text-slate-500">Submit leave requests and track approval status</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200/70 shadow-sm space-y-4 h-fit"
        >
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <CalendarPlus className="w-5 h-5 text-indigo-600" />
            New Leave Request
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Start Date</label>
              <input
                type="date"
                required
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">End Date</label>
              <input
                type="date"
                required
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Leave Type</label>
            <select
              value={form.leaveType}
              onChange={(e) => setForm({ ...form, leaveType: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
            >
              <option>Casual Leave</option>
              <option>Sick Leave</option>
              <option>Personal Leave</option>
              <option>Emergency Leave</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Reason</label>
            <textarea
              required
              rows={3}
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              placeholder="Reason for leave..."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm"
          >
            Submit Request
          </button>
        </form>

        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200/70 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4">My Leave History</h2>
          {leaves.length === 0 ? (
            <p className="text-sm text-slate-400">No leave requests yet.</p>
          ) : (
            <div className="space-y-3">
              {leaves.map((lv) => (
                <div key={lv._id} className="p-4 rounded-xl border border-slate-200/70 flex justify-between items-start gap-4">
                  <div>
                    <p className="font-semibold text-slate-900">{lv.leaveType}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {lv.startDate} to {lv.endDate}
                    </p>
                    <p className="text-sm text-slate-600 mt-1.5">{lv.reason}</p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                      lv.status === 'approved'
                        ? 'bg-emerald-50 text-emerald-700'
                        : lv.status === 'rejected'
                        ? 'bg-rose-50 text-rose-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {lv.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
