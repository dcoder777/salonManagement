import { useEffect, useState } from 'react';
import { Save, Upload } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function SettingsPage() {
  const { refreshSettings } = useAuth();
  const { showToast } = useToast();
  const [form, setForm] = useState({
    salonName: '',
    address: '',
    phone: '',
    currencySymbol: '₹',
    defaultTaxPercent: 5,
    staticQrImage: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.settings.get().then((res) => {
      if (res.settings) setForm(res.settings);
    });
  }, []);

  const handleQrUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, staticQrImage: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.settings.update(form);
      await refreshSettings();
      showToast('Salon settings updated');
    } catch {
      showToast('Failed to update settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Salon Settings</h1>
        <p className="text-sm text-slate-500">
          Configure salon details, default GST %, and your static payment QR code for PDF receipts
        </p>
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-2xl p-6 border border-slate-200/70 shadow-sm space-y-4">
        <div>
          <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Salon Name</label>
          <input
            type="text"
            required
            value={form.salonName}
            onChange={(e) => setForm({ ...form, salonName: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Address</label>
          <input
            type="text"
            required
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Currency</label>
            <input
              type="text"
              value={form.currencySymbol}
              onChange={(e) => setForm({ ...form, currencySymbol: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Default GST (%)</label>
            <input
              type="number"
              min="0"
              step="0.5"
              value={form.defaultTaxPercent}
              onChange={(e) => setForm({ ...form, defaultTaxPercent: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>

        <div className="pt-2">
          <label className="block text-xs font-semibold uppercase text-slate-500 mb-2">
            Static Payment QR Code (Printed on Every Receipt)
          </label>
          <div className="flex items-center gap-5">
            {form.staticQrImage && (
              <img
                src={form.staticQrImage}
                alt="Payment QR"
                className="w-28 h-28 object-contain border border-slate-200 rounded-xl p-1.5 bg-white"
              />
            )}
            <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-sm font-medium text-slate-700">
              <Upload className="w-4 h-4" />
              <span>Upload New QR Image</span>
              <input type="file" accept="image/*" onChange={handleQrUpload} className="hidden" />
            </label>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Settings'}</span>
        </button>
      </form>
    </div>
  );
}
