import { useEffect, useState } from 'react';
import { PlusIcon } from '@heroicons/react/24/outline';
import Table from '../../components/Table';
import StatusBadge from '../../components/StatusBadge';
import api from '../../services/api';
import toast from 'react-hot-toast';

const columns = [
  { key: 'woNumber', label: 'WO Number' },
  { key: 'finishedGood', label: 'Product', render: row => row.finishedGood?.name },
  { key: 'plannedQty', label: 'Planned Qty' },
  { key: 'producedQty', label: 'Produced' },
  { key: 'rejectedQty', label: 'Rejected' },
  { key: 'batchNumber', label: 'Batch' },
  { key: 'startDate', label: 'Start Date', render: row => row.startDate ? new Date(row.startDate).toLocaleDateString() : '—' },
  { key: 'status', label: 'Status', render: row => <StatusBadge status={row.status} /> },
  { key: 'isOEM', label: 'Type', render: row => <span className="badge bg-gray-100 text-gray-600">{row.isOEM ? 'OEM' : 'Own'}</span> },
];

export default function WorkOrderList() {
  const [orders, setOrders] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ plannedQty: '', batchNumber: '', startDate: '', isOEM: false, brand: '' });

  useEffect(() => {
    api.get('/work-orders').then(r => setOrders(r.data)).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/work-orders', form);
      setOrders([res.data, ...orders]);
      setShowForm(false);
      toast.success('Work order created');
    } catch { toast.error('Failed to create work order'); }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-800">Work Orders</h2>
        <button className="btn-primary flex items-center gap-2" onClick={() => setShowForm(!showForm)}>
          <PlusIcon className="w-4 h-4" /> New Work Order
        </button>
      </div>

      {showForm && (
        <div className="card">
          <h3 className="text-sm font-semibold mb-4">New Work Order</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Planned Qty</label>
              <input type="number" className="input" value={form.plannedQty} onChange={e => setForm({ ...form, plannedQty: e.target.value })} required />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Batch Number</label>
              <input className="input" value={form.batchNumber} onChange={e => setForm({ ...form, batchNumber: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Start Date</label>
              <input type="date" className="input" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} />
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="isOEM" checked={form.isOEM} onChange={e => setForm({ ...form, isOEM: e.target.checked })} />
              <label htmlFor="isOEM" className="text-sm text-gray-600">OEM / Contract Manufacturing</label>
            </div>
            {form.isOEM && (
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Brand</label>
                <input className="input" value={form.brand} onChange={e => setForm({ ...form, brand: e.target.value })} />
              </div>
            )}
            <div className="col-span-3 flex gap-2 justify-end">
              <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" className="btn-primary">Create</button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        <Table columns={columns} data={orders} />
      </div>
    </div>
  );
}
