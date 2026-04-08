import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline';
import api from '../../services/api';
import toast from 'react-hot-toast';

const emptyItem = { description: '', quantity: 1, unit: 'pcs', basePrice: 0, gstPercent: 18 };

export default function PurchaseOrderForm() {
  const [vendors, setVendors] = useState([]);
  const [form, setForm] = useState({ vendor: '', deliveryDate: '', notes: '', items: [{ ...emptyItem }] });
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/vendors').then(r => setVendors(r.data)).catch(() => {});
  }, []);

  const updateItem = (i, field, value) => {
    const items = [...form.items];
    items[i] = { ...items[i], [field]: value };
    const base = parseFloat(items[i].basePrice) || 0;
    const qty = parseFloat(items[i].quantity) || 0;
    const gst = parseFloat(items[i].gstPercent) || 0;
    items[i].gstAmount = (base * qty * gst) / 100;
    items[i].totalPrice = base * qty + items[i].gstAmount;
    setForm({ ...form, items });
  };

  const totalAmount = form.items.reduce((sum, i) => sum + (i.totalPrice || 0), 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/purchase-orders', { ...form, totalAmount });
      toast.success('Purchase Order created');
      navigate('/purchase-orders');
    } catch { toast.error('Failed to create PO'); }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <h2 className="text-xl font-bold text-gray-800">New Purchase Order</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Vendor</label>
            <select className="input" value={form.vendor} onChange={e => setForm({ ...form, vendor: e.target.value })} required>
              <option value="">Select vendor</option>
              {vendors.map(v => <option key={v._id} value={v._id}>{v.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Delivery Date</label>
            <input type="date" className="input" value={form.deliveryDate} onChange={e => setForm({ ...form, deliveryDate: e.target.value })} />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold">Line Items</h3>
            <button type="button" className="btn-secondary flex items-center gap-1 text-xs"
              onClick={() => setForm({ ...form, items: [...form.items, { ...emptyItem }] })}>
              <PlusIcon className="w-3 h-3" /> Add Item
            </button>
          </div>
          <div className="space-y-3">
            {form.items.map((item, i) => (
              <div key={i} className="grid grid-cols-6 gap-2 items-end">
                <div className="col-span-2">
                  <label className="block text-xs text-gray-500 mb-1">Description</label>
                  <input className="input" value={item.description} onChange={e => updateItem(i, 'description', e.target.value)} />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Qty</label>
                  <input type="number" className="input" value={item.quantity} onChange={e => updateItem(i, 'quantity', e.target.value)} />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Base Price</label>
                  <input type="number" className="input" value={item.basePrice} onChange={e => updateItem(i, 'basePrice', e.target.value)} />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">GST %</label>
                  <input type="number" className="input" value={item.gstPercent} onChange={e => updateItem(i, 'gstPercent', e.target.value)} />
                </div>
                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <label className="block text-xs text-gray-500 mb-1">Total</label>
                    <p className="text-sm font-medium py-2">₹{item.totalPrice?.toFixed(2) || '0.00'}</p>
                  </div>
                  {form.items.length > 1 && (
                    <button type="button" onClick={() => setForm({ ...form, items: form.items.filter((_, idx) => idx !== i) })}>
                      <TrashIcon className="w-4 h-4 text-red-400 hover:text-red-600" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100 text-right">
            <p className="text-sm font-semibold text-gray-800">Total: ₹{totalAmount.toFixed(2)}</p>
          </div>
        </div>

        <div className="card">
          <label className="block text-xs font-medium text-gray-600 mb-1">Notes</label>
          <textarea className="input" rows={3} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
        </div>

        <div className="flex gap-3 justify-end">
          <button type="button" className="btn-secondary" onClick={() => navigate('/purchase-orders')}>Cancel</button>
          <button type="submit" className="btn-primary">Create Purchase Order</button>
        </div>
      </form>
    </div>
  );
}
