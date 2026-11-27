import { useEffect, useState } from 'react';
import { UserPlus, Edit2, UserX, X, AlertTriangle } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/dateUtils';

export default function StaffDirectoryPage() {
  const { settings } = useAuth();
  const { showToast } = useToast();
  const cur = settings?.currencySymbol || '₹';

  const [staff, setStaff] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [terminateTarget, setTerminateTarget] = useState(null);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    specialty: '',
    baseSalary: '',
    password: '',
  });

  const loadStaff = () => api.staff.getAll().then((res) => setStaff(res.staff));

  useEffect(() => {
    loadStaff();
  }, []);

  const openAdd = () => {
    setEditing(null);
    setForm({ name: '', email: '', phone: '', specialty: '', baseSalary: '', password: '' });
    setModalOpen(true);
  };

  const openEdit = (st) => {
    setEditing(st);
    setForm({
      name: st.name,
      email: st.email,
      phone: st.phone,
      specialty: st.specialty,
      baseSalary: st.baseSalary,
      password: '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.staff.update(editing._id, form);
        showToast('Staff details updated');
      } else {
        const { staff: created } = await api.staff.create(form);
        showToast(`Registered ${created.name} (${created.staffCode})`);
      }
      setModalOpen(false);
      loadStaff();
    } catch (err) {
      showToast(err.message || 'Operation failed', 'error');
    }
  };

  const handleTerminate = async () => {
    if (!terminateTarget) return;
    await api.staff.terminate(terminateTarget._id);
    showToast(`${terminateTarget.name} (${terminateTarget.staffCode}) terminated`, 'info');
    setTerminateTarget(null);
    loadStaff();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Staff Directory</h1>
          <p className="text-sm text-slate-500">
            Manage salon staff, auto-generated Staff Codes, salaries, and access status
          </p>
        </div>
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
        >
          <UserPlus className="w-4 h-4" /> Register New Staff
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/70 shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs font-semibold uppercase text-slate-400 border-b border-slate-100">
              <th className="p-4">Staff Code</th>
              <th className="p-4">Name &amp; Contact</th>
              <th className="p-4">Specialty</th>
              <th className="p-4 text-right">Base Salary</th>
              <th className="p-4">Month Attendance</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {staff.map((s) => (
              <tr key={s._id} className={s.status === 'terminated' ? 'bg-slate-50/70 opacity-75' : 'hover:bg-slate-50/50'}>
                <td className="p-4 font-mono font-bold text-indigo-600">{s.staffCode}</td>
                <td className="p-4">
                  <div className="font-semibold text-slate-900">{s.name}</div>
                  <div className="text-xs text-slate-500">{s.email}</div>
                  {s.phone && <div className="text-xs text-slate-400">{s.phone}</div>}
                </td>
                <td className="p-4 text-slate-700">{s.specialty}</td>
                <td className="p-4 text-right font-semibold text-slate-900">
                  {formatCurrency(s.baseSalary, cur)}
                </td>
                <td className="p-4 text-xs text-slate-600">
                  {s.attendanceSummary ? (
                    <span>
                      P: <b>{s.attendanceSummary.present}</b> · A: <b>{s.attendanceSummary.absent}</b> · H: <b>{s.attendanceSummary.halfDay}</b>
                    </span>
                  ) : (
                    '—'
                  )}
                </td>
                <td className="p-4">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                      s.status === 'active'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {s.status}
                  </span>
                </td>
                <td className="p-4 text-right">
                  <div className="inline-flex gap-1.5">
                    <button
                      onClick={() => openEdit(s)}
                      className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
                      title="Edit Staff"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    {s.status === 'active' && (
                      <button
                        onClick={() => setTerminateTarget(s)}
                        className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                        title="Terminate Staff"
                      >
                        <UserX className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900">
                {editing ? `Edit ${editing.staffCode}` : 'Register New Staff'}
              </h2>
              <button onClick={() => setModalOpen(false)} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              {!editing && (
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Phone</label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                    Base Salary ({cur})
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={form.baseSalary}
                    onChange={(e) => setForm({ ...form, baseSalary: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                  Specialty / Designation
                </label>
                <input
                  type="text"
                  required
                  value={form.specialty}
                  onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                  placeholder="e.g. Senior Hair Stylist"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              {!editing && (
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                    Initial Password
                  </label>
                  <input
                    type="text"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Default: staff123"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              )}
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm"
              >
                {editing ? 'Save Changes' : 'Register Staff (Auto-Generate Code)'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Terminate Confirmation Modal */}
      {terminateTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h3 className="text-lg font-bold">Terminate Staff Member?</h3>
            </div>
            <p className="text-sm text-slate-600">
              Terminating <b>{terminateTarget.name}</b> ({terminateTarget.staffCode}) will
              immediately block them from logging in while preserving all historical receipts and
              commission records.
            </p>
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setTerminateTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleTerminate}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold"
              >
                Confirm Terminate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
