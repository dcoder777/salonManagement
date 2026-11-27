import { useEffect, useRef, useState } from 'react';
import {
  Plus,
  Trash2,
  Printer,
  Download,
  Receipt as ReceiptIcon,
  Search,
  CheckCircle2,
} from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/dateUtils';

export default function BillingPage() {
  const { user, settings } = useAuth();
  const { showToast } = useToast();
  const cur = settings?.currencySymbol || '₹';

  const [services, setServices] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [receipts, setReceipts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  // Builder state
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [items, setItems] = useState([]);
  const [discountType, setDiscountType] = useState('flat');
  const [discountValue, setDiscountValue] = useState(0);
  const [taxPercent, setTaxPercent] = useState(settings?.defaultTaxPercent ?? 5);
  const [submitting, setSubmitting] = useState(false);

  const [activeReceipt, setActiveReceipt] = useState(null);
  const receiptRef = useRef(null);

  useEffect(() => {
    Promise.all([api.services.getAll(), api.staff.getAll(), api.receipts.getAll()]).then(
      ([srvRes, stfRes, rcpRes]) => {
        const activeSrvs = srvRes.services.filter((s) => s.isActive);
        const activeStfs = stfRes.staff.filter((s) => s.status === 'active');
        setServices(activeSrvs);
        setStaffList(activeStfs);
        setReceipts(rcpRes.receipts);
        if (rcpRes.receipts.length > 0) setActiveReceipt(rcpRes.receipts[0]);

        if (activeSrvs.length > 0 && activeStfs.length > 0) {
          const defaultStaffId = user?.role === 'staff' ? user._id : activeStfs[0]._id;
          setItems([
            {
              serviceId: activeSrvs[0]._id,
              quantity: 1,
              staffId: defaultStaffId,
            },
          ]);
        }
      }
    );
  }, [user]);

  const serviceMap = new Map(services.map((s) => [s._id, s]));

  const addLineItem = () => {
    if (services.length === 0 || staffList.length === 0) return;
    const defaultStaffId = user?.role === 'staff' ? user._id : staffList[0]._id;
    setItems((prev) => [
      ...prev,
      { serviceId: services[0]._id, quantity: 1, staffId: defaultStaffId },
    ]);
  };

  const updateItem = (idx, field, value) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, [field]: value } : it)));
  };

  const removeItem = (idx) => {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  // Live Totals
  const subtotal = items.reduce((sum, it) => {
    const srv = serviceMap.get(it.serviceId);
    return sum + (srv ? srv.price * Number(it.quantity || 1) : 0);
  }, 0);

  const discount =
    discountType === 'percent'
      ? Math.round(subtotal * (Number(discountValue || 0) / 100) * 100) / 100
      : Math.min(subtotal, Number(discountValue || 0));

  const taxable = Math.max(0, subtotal - discount);
  const tax = Math.round(taxable * (Number(taxPercent || 0) / 100) * 100) / 100;
  const finalTotal = Math.round((taxable + tax) * 100) / 100;

  const handleCreateReceipt = async (e) => {
    e.preventDefault();
    if (!clientName.trim()) {
      showToast('Client name is required', 'error');
      return;
    }
    if (items.length === 0) {
      showToast('Add at least one service item', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const { receipt } = await api.receipts.create({
        clientName,
        clientPhone,
        items,
        discountType,
        discountValue: Number(discountValue || 0),
        taxPercent: Number(taxPercent || 0),
      });
      setReceipts((prev) => [receipt, ...prev]);
      setActiveReceipt(receipt);
      setClientName('');
      setClientPhone('');
      setDiscountValue(0);
      showToast(`Receipt ${receipt.receiptNumber} generated!`);
    } catch (err) {
      showToast(err.message || 'Failed to create receipt', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!receiptRef.current || !activeReceipt) return;
    try {
      const canvas = await html2canvas(receiptRef.current, { scale: 2, useCORS: true });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const imgWidth = Math.min(pdfWidth - 20, 120);
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      const x = (pdfWidth - imgWidth) / 2;
      pdf.addImage(imgData, 'PNG', x, 10, imgWidth, imgHeight);
      pdf.save(`${activeReceipt.receiptNumber}.pdf`);
      showToast('PDF downloaded');
    } catch {
      showToast('Failed to export PDF', 'error');
    }
  };

  const filteredReceipts = receipts.filter(
    (r) =>
      r.receiptNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.staffCodes.some((c) => c.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div className="no-print">
        <h1 className="text-2xl font-bold text-slate-900">Billing &amp; PDF Receipts</h1>
        <p className="text-sm text-slate-500">
          Create multi-staff receipts with automatic per-service commission &amp; static UPI QR
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Receipt Builder */}
        <form
          onSubmit={handleCreateReceipt}
          className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200/70 shadow-sm space-y-5 no-print"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <ReceiptIcon className="w-5 h-5 text-indigo-600" />
              New Client Receipt
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                Client Name *
              </label>
              <input
                type="text"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="e.g. Anjali Mehta"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                Client Phone (Optional)
              </label>
              <input
                type="text"
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                placeholder="+91 98..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Line Items */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase text-slate-500">
                Services &amp; Performing Staff
              </label>
              <button
                type="button"
                onClick={addLineItem}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                <Plus className="w-4 h-4" /> Add Service
              </button>
            </div>

            {items.map((it, idx) => {
              const srv = serviceMap.get(it.serviceId);
              return (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
                >
                  <div className="sm:col-span-5">
                    <label className="block text-[11px] font-medium text-slate-500 mb-1">Service</label>
                    <select
                      value={it.serviceId}
                      onChange={(e) => updateItem(idx, 'serviceId', e.target.value)}
                      className="w-full px-2.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium"
                    >
                      {services.map((s) => (
                        <option key={s._id} value={s._id}>
                          {s.name} ({formatCurrency(s.price, cur)} · {s.commissionPercent}%)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-4">
                    <label className="block text-[11px] font-medium text-slate-500 mb-1">
                      Performed By
                    </label>
                    <select
                      value={it.staffId}
                      onChange={(e) => updateItem(idx, 'staffId', e.target.value)}
                      className="w-full px-2.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium"
                    >
                      {staffList.map((st) => (
                        <option key={st._id} value={st._id}>
                          {st.name} ({st.staffCode})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-medium text-slate-500 mb-1">Qty</label>
                    <input
                      type="number"
                      min="1"
                      value={it.quantity}
                      onChange={(e) => updateItem(idx, 'quantity', Math.max(1, Number(e.target.value)))}
                      className="w-full px-2.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium"
                    />
                  </div>

                  <div className="sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => removeItem(idx)}
                      disabled={items.length === 1}
                      className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg disabled:opacity-30"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {srv && (
                    <div className="sm:col-span-12 flex justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-200/60">
                      <span>Line Total: {formatCurrency(srv.price * it.quantity, cur)}</span>
                      <span className="text-indigo-600 font-medium">
                        Staff Commission ({srv.commissionPercent}%):{' '}
                        {formatCurrency((srv.price * it.quantity * srv.commissionPercent) / 100, cur)}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Discount & Tax */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                Discount Type
              </label>
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="flat">Flat ({cur})</option>
                <option value="percent">Percentage (%)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                Discount Value
              </label>
              <input
                type="number"
                min="0"
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                GST / Tax (%)
              </label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={taxPercent}
                onChange={(e) => setTaxPercent(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          {/* Summary Box */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1.5 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal, cur)}</span>
            </div>
            <div className="flex justify-between text-amber-600">
              <span>Discount</span>
              <span>-{formatCurrency(discount, cur)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>GST / Tax ({taxPercent}%)</span>
              <span>{formatCurrency(tax, cur)}</span>
            </div>
            <div className="flex justify-between text-base font-bold text-slate-900 pt-2 border-t border-slate-200">
              <span>Final Bill</span>
              <span>{formatCurrency(finalTotal, cur)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{submitting ? 'Generating...' : 'Finalize & Generate Receipt'}</span>
          </button>
        </form>

        {/* Printable / Downloadable Receipt Preview */}
        <div className="lg:col-span-5 space-y-4">
          {activeReceipt ? (
            <div className="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-sm">
              <div className="flex items-center justify-between mb-4 no-print">
                <h3 className="font-bold text-slate-900 text-sm">Receipt Preview</h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium hover:bg-slate-50"
                  >
                    <Printer className="w-3.5 h-3.5" /> Print
                  </button>
                  <button
                    onClick={handleDownloadPdf}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-medium hover:bg-indigo-700"
                  >
                    <Download className="w-3.5 h-3.5" /> Download PDF
                  </button>
                </div>
              </div>

              <div
                ref={receiptRef}
                className="p-6 bg-white border border-slate-200 rounded-xl text-slate-800 space-y-4"
              >
                <div className="text-center border-b border-dashed border-slate-300 pb-4">
                  <h4 className="text-lg font-extrabold text-slate-900">
                    {settings?.salonName || 'Aura Luxe Salon & Studio'}
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">{settings?.address}</p>
                  <p className="text-xs text-slate-500">Tel: {settings?.phone}</p>
                </div>

                <div className="flex justify-between text-xs">
                  <div>
                    <p className="text-slate-400">Receipt No.</p>
                    <p className="font-mono font-bold text-slate-800">{activeReceipt.receiptNumber}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-slate-400">Date &amp; Time</p>
                    <p className="font-medium text-slate-700">
                      {new Date(activeReceipt.createdAt).toLocaleString('en-IN', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </p>
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-50 text-xs flex justify-between">
                  <div>
                    <span className="text-slate-400">Client: </span>
                    <span className="font-semibold text-slate-800">{activeReceipt.clientName}</span>
                  </div>
                  {activeReceipt.clientPhone && (
                    <span className="text-slate-600">{activeReceipt.clientPhone}</span>
                  )}
                </div>

                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 text-left">
                      <th className="py-1.5">Service</th>
                      <th className="py-1.5">Staff</th>
                      <th className="py-1.5 text-center">Qty</th>
                      <th className="py-1.5 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {activeReceipt.items.map((it, i) => (
                      <tr key={i}>
                        <td className="py-2 font-medium text-slate-800">{it.serviceName}</td>
                        <td className="py-2 font-mono text-[11px] text-indigo-600">{it.staffCode}</td>
                        <td className="py-2 text-center">{it.quantity}</td>
                        <td className="py-2 text-right font-medium">
                          {formatCurrency(it.price * it.quantity, cur)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="text-[11px] text-slate-500">
                  Contributing Staff:{' '}
                  <span className="font-mono font-semibold text-slate-700">
                    {activeReceipt.staffCodes.join(', ')}
                  </span>
                </div>

                <div className="border-t border-dashed border-slate-300 pt-3 space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Subtotal</span>
                    <span>{formatCurrency(activeReceipt.subtotal, cur)}</span>
                  </div>
                  {activeReceipt.discount > 0 && (
                    <div className="flex justify-between text-amber-600">
                      <span>Discount</span>
                      <span>-{formatCurrency(activeReceipt.discount, cur)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-slate-500">GST / Tax</span>
                    <span>{formatCurrency(activeReceipt.tax, cur)}</span>
                  </div>
                  <div className="flex justify-between text-base font-extrabold text-slate-900 pt-1.5 border-t border-slate-200">
                    <span>Total Paid</span>
                    <span>{formatCurrency(activeReceipt.finalTotal, cur)}</span>
                  </div>
                </div>

                {settings?.staticQrImage && (
                  <div className="pt-3 border-t border-dashed border-slate-300 flex flex-col items-center text-center">
                    <img
                      src={settings.staticQrImage}
                      alt="Scan to Pay QR"
                      className="w-28 h-28 object-contain border border-slate-200 rounded-lg p-1"
                    />
                    <p className="text-[11px] font-semibold text-slate-600 mt-1.5">
                      Scan to Pay via UPI
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-8 border border-slate-200/70 text-center text-sm text-slate-400">
              Select or generate a receipt to preview
            </div>
          )}
        </div>
      </div>

      {/* Receipt History */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/70 shadow-sm no-print">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <h3 className="text-lg font-bold text-slate-900">Receipt History</h3>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search receipt #, client, staff code..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs font-semibold uppercase text-slate-400 border-b border-slate-100">
                <th className="pb-3">Receipt #</th>
                <th className="pb-3">Client</th>
                <th className="pb-3">Staff Codes</th>
                <th className="pb-3">Date</th>
                <th className="pb-3 text-right">Total</th>
                <th className="pb-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredReceipts.map((r) => (
                <tr key={r._id} className="hover:bg-slate-50/70">
                  <td className="py-3 font-mono font-semibold text-indigo-600">{r.receiptNumber}</td>
                  <td className="py-3 font-medium text-slate-800">{r.clientName}</td>
                  <td className="py-3">
                    <div className="flex flex-wrap gap-1">
                      {r.staffCodes.map((c) => (
                        <span key={c} className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-xs">
                          {c}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3 text-slate-500 text-xs">
                    {new Date(r.createdAt).toLocaleDateString('en-IN')}
                  </td>
                  <td className="py-3 text-right font-bold text-slate-900">
                    {formatCurrency(r.finalTotal, cur)}
                  </td>
                  <td className="py-3 text-right">
                    <button
                      onClick={() => setActiveReceipt(r)}
                      className="text-xs font-semibold text-indigo-600 hover:underline"
                    >
                      View / Print
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
