import { useState, useMemo } from 'react';
import {
  PlusIcon, ClipboardDocumentListIcon, CurrencyRupeeIcon,
  TruckIcon, BuildingOfficeIcon, XMarkIcon
} from '@heroicons/react/24/outline';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import toast from 'react-hot-toast';

// ── Mock Data ─────────────────────────────────────────────────────────────────
const MOCK_CUSTOMERS = [
  { _id: 'c1', name: 'Reliance Industries Ltd', type: 'corporate', gstin: '27AAACR5055K1ZZ', city: 'Mumbai', creditLimit: 500000 },
  { _id: 'c2', name: 'ABB India Pvt Ltd', type: 'corporate', gstin: '29AAACA1234B1ZZ', city: 'Bangalore', creditLimit: 300000 },
  { _id: 'c3', name: 'Ravi Electricals', type: 'dealer', gstin: '29AABCR1234C1ZZ', city: 'Bangalore', creditLimit: 100000 },
  { _id: 'c4', name: 'Patel Distributors', type: 'distributor', gstin: '24AABCP5678D1ZZ', city: 'Ahmedabad', creditLimit: 200000 },
  { _id: 'c5', name: 'Kirloskar Electric', type: 'corporate', gstin: '29AAACK1234E1ZZ', city: 'Mysore', creditLimit: 400000 },
];

const MOCK_ORDERS = [
  { _id: 's1', soNumber: 'SO-2024-001', customer: MOCK_CUSTOMERS[0], items: [{ name: 'Steel Frame Assembly', qty: 100, basePrice: 2500, gst: 18, total: 295000 }], totalAmount: 295000, deliveryDate: new Date(Date.now() + 7 * 86400000), status: 'confirmed', isBulkOrder: true, customPackaging: 'Branded Box', paymentTerms: 'Net 30', tallyPending: false },
  { _id: 's2', soNumber: 'SO-2024-002', customer: MOCK_CUSTOMERS[1], items: [{ name: 'Motor Housing', qty: 50, basePrice: 1800, gst: 18, total: 106200 }], totalAmount: 106200, deliveryDate: new Date(Date.now() + 3 * 86400000), status: 'processing', isBulkOrder: false, customPackaging: '', paymentTerms: 'Net 15', tallyPending: true },
  { _id: 's3', soNumber: 'SO-2024-003', customer: MOCK_CUSTOMERS[2], items: [{ name: 'Copper Coil Unit', qty: 20, basePrice: 3200, gst: 18, total: 75520 }], totalAmount: 75520, deliveryDate: new Date(Date.now() + 10 * 86400000), status: 'draft', isBulkOrder: false, customPackaging: '', paymentTerms: 'Advance', tallyPending: false },
  { _id: 's4', soNumber: 'SO-2024-004', customer: MOCK_CUSTOMERS[3], items: [{ name: 'PVC Conduit Box', qty: 500, basePrice: 120, gst: 12, total: 67200 }], totalAmount: 67200, deliveryDate: new Date(Date.now() + 5 * 86400000), status: 'dispatched', isBulkOrder: true, customPackaging: 'Custom Label', paymentTerms: 'Net 45', tallyPending: false },
  { _id: 's5', soNumber: 'SO-2024-005', customer: MOCK_CUSTOMERS[4], items: [{ name: 'Bearing 6205', qty: 200, basePrice: 450, gst: 18, total: 106200 }], totalAmount: 106200, deliveryDate: new Date(Date.now() - 2 * 86400000), status: 'delivered', isBulkOrder: true, customPackaging: '', paymentTerms: 'Net 30', tallyPending: false },
];

const MOCK_QUOTATIONS = [
  { _id: 'q1', qNumber: 'QT-2024-001', customer: MOCK_CUSTOMERS[0], items: 3, totalAmount: 850000, validTill: new Date(Date.now() + 15 * 86400000), status: 'sent' },
  { _id: 'q2', qNumber: 'QT-2024-002', customer: MOCK_CUSTOMERS[1], items: 2, totalAmount: 220000, validTill: new Date(Date.now() + 7 * 86400000), status: 'draft' },
  { _id: 'q3', qNumber: 'QT-2024-003', customer: MOCK_CUSTOMERS[4], items: 5, totalAmount: 1200000, validTill: new Date(Date.now() - 3 * 86400000), status: 'expired' },
];

const TABS = ['orders', 'corporate', 'quotations', 'delivery'];
const STATUS_FLOW = ['draft', 'confirmed', 'processing', 'dispatched', 'delivered'];

const emptyForm = { customerName: '', customerType: 'dealer', totalAmount: '', deliveryDate: '', isBulkOrder: false, customPackaging: '', paymentTerms: 'Net 30', notes: '' };

// ── Status Update Modal ───────────────────────────────────────────────────────
function StatusModal({ order, onClose, onSave }) {
  const [status, setStatus] = useState(order.status);
  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-800">Update Order Status</h3>
          <button onClick={onClose}><XMarkIcon className="w-5 h-5 text-gray-400" /></button>
        </div>
        <p className="text-sm text-gray-500 mb-4">{order.soNumber} · {order.customer?.name}</p>
        <div className="space-y-2 mb-4">
          {STATUS_FLOW.map(s => (
            <button key={s} onClick={() => setStatus(s)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${status === s ? 'bg-blue-600 text-white' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'}`}>
              {s.replace('_', ' ')}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button onClick={() => { onSave(status); onClose(); }} className="btn-primary flex-1">Update</button>
        </div>
      </div>
    </div>
  );
}

export default function SalesOrderList() {
  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState(MOCK_ORDERS);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [statusOrder, setStatusOrder] = useState(null);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterType, setFilterType] = useState('');

  const filtered = useMemo(() => orders.filter(o => {
    if (filterStatus && o.status !== filterStatus) return false;
    if (filterType === 'bulk' && !o.isBulkOrder) return false;
    if (filterType === 'regular' && o.isBulkOrder) return false;
    if (filterType === 'corporate' && o.customer?.type !== 'corporate') return false;
    return true;
  }), [orders, filterStatus, filterType]);

  const metrics = useMemo(() => ({
    total: orders.length,
    totalRevenue: orders.reduce((a, o) => a + o.totalAmount, 0),
    pending: orders.filter(o => ['draft','confirmed','processing'].includes(o.status)).length,
    bulk: orders.filter(o => o.isBulkOrder).length,
  }), [orders]);

  const handleCreate = (e) => {
    e.preventDefault();
    const so = {
      _id: `s${Date.now()}`,
      soNumber: `SO-2024-00${orders.length + 1}`,
      customer: { name: form.customerName, type: form.customerType },
      items: [], totalAmount: +form.totalAmount,
      deliveryDate: form.deliveryDate ? new Date(form.deliveryDate) : null,
      status: 'draft', isBulkOrder: form.isBulkOrder,
      customPackaging: form.customPackaging, paymentTerms: form.paymentTerms,
      tallyPending: true,
    };
    setOrders(prev => [so, ...prev]);
    setShowForm(false); setForm(emptyForm);
    toast.success('Sales order created');
  };

  const handleStatusSave = (id, status) => {
    setOrders(prev => prev.map(o => o._id === id ? { ...o, status } : o));
    toast.success('Order status updated');
  };

  return (
    <div className="space-y-4">
      {statusOrder && (
        <StatusModal order={statusOrder} onClose={() => setStatusOrder(null)}
          onSave={s => handleStatusSave(statusOrder._id, s)} />
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Sales Orders</h2>
          <p className="text-xs text-gray-500 mt-0.5">Orders · Corporate · Quotations · Delivery Schedule</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={() => setShowForm(!showForm)}>
          <PlusIcon className="w-4 h-4" /> New Order
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Orders" value={metrics.total} icon={ClipboardDocumentListIcon} color="blue" />
        <StatCard title="Total Revenue" value={`₹${(metrics.totalRevenue / 100000).toFixed(1)}L`} icon={CurrencyRupeeIcon} color="green" />
        <StatCard title="Pending" value={metrics.pending} icon={TruckIcon} color="orange" />
        <StatCard title="Bulk Orders" value={metrics.bulk} icon={BuildingOfficeIcon} color="purple" />
      </div>

      {/* Tabs */}
      <div className="flex gap-2 flex-wrap">
        {[['orders','Orders'],['corporate','Corporate'],['quotations','Quotations'],['delivery','Delivery']].map(([t, l]) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${tab === t ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border border-gray-200'}`}>
            {l}
          </button>
        ))}
      </div>

      {/* New Order Form */}
      {showForm && (
        <div className="card">
          <h3 className="text-sm font-semibold mb-4">New Sales Order</h3>
          <form onSubmit={handleCreate} className="grid grid-cols-3 gap-4">
            <div className="col-span-2">
              <label className="block text-xs font-medium text-gray-600 mb-1">Customer Name</label>
              <input className="input" required value={form.customerName} onChange={e => setForm({ ...form, customerName: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Customer Type</label>
              <select className="input" value={form.customerType} onChange={e => setForm({ ...form, customerType: e.target.value })}>
                {['dealer','distributor','corporate','corporate_client'].map(t => <option key={t} value={t}>{t.replace('_',' ')}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Total Amount (₹)</label>
              <input type="number" className="input" value={form.totalAmount} onChange={e => setForm({ ...form, totalAmount: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Delivery Date</label>
              <input type="date" className="input" value={form.deliveryDate} onChange={e => setForm({ ...form, deliveryDate: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Payment Terms</label>
              <select className="input" value={form.paymentTerms} onChange={e => setForm({ ...form, paymentTerms: e.target.value })}>
                {['Advance','Net 15','Net 30','Net 45','Net 60'].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Custom Packaging</label>
              <input className="input" placeholder="e.g. Branded Box" value={form.customPackaging} onChange={e => setForm({ ...form, customPackaging: e.target.value })} />
            </div>
            <div className="flex items-center gap-2 pt-5">
              <input type="checkbox" id="isBulk" checked={form.isBulkOrder} onChange={e => setForm({ ...form, isBulkOrder: e.target.checked })} />
              <label htmlFor="isBulk" className="text-sm text-gray-600">Bulk Order</label>
            </div>
            <div className="col-span-3 flex gap-2 justify-end">
              <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" className="btn-primary">Create Order</button>
            </div>
          </form>
        </div>
      )}

      {/* Orders Tab */}
      {tab === 'orders' && (
        <div className="space-y-3">
          <div className="flex gap-3 flex-wrap">
            <select className="input w-44" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
              <option value="">All Status</option>
              {STATUS_FLOW.map(s => <option key={s} value={s}>{s.replace('_',' ')}</option>)}
            </select>
            <select className="input w-40" value={filterType} onChange={e => setFilterType(e.target.value)}>
              <option value="">All Types</option>
              <option value="bulk">Bulk</option>
              <option value="regular">Regular</option>
              <option value="corporate">Corporate</option>
            </select>
          </div>
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  {['SO Number','Customer','Type','Amount','Delivery Date','Payment','Packaging','Bulk','Status','Actions'].map(h => (
                    <th key={h} className="text-left py-3 px-3 text-xs font-semibold text-gray-500 uppercase whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map(o => (
                  <tr key={o._id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-3 px-3 font-mono text-xs font-semibold text-blue-700">{o.soNumber}</td>
                    <td className="py-3 px-3">
                      <p className="font-medium text-sm">{o.customer?.name}</p>
                      {o.tallyPending && <span className="text-xs text-orange-500">⏳ Tally Pending</span>}
                    </td>
                    <td className="py-3 px-3">
                      <span className={`badge ${o.customer?.type === 'corporate' ? 'bg-blue-100 text-blue-700' : o.customer?.type === 'distributor' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'}`}>
                        {o.customer?.type}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-semibold">₹{o.totalAmount?.toLocaleString()}</td>
                    <td className="py-3 px-3 text-xs">{o.deliveryDate ? new Date(o.deliveryDate).toLocaleDateString() : '—'}</td>
                    <td className="py-3 px-3 text-xs">{o.paymentTerms}</td>
                    <td className="py-3 px-3 text-xs">{o.customPackaging || '—'}</td>
                    <td className="py-3 px-3">{o.isBulkOrder ? <span className="badge bg-purple-100 text-purple-700">Bulk</span> : '—'}</td>
                    <td className="py-3 px-3"><StatusBadge status={o.status} /></td>
                    <td className="py-3 px-3">
                      <button onClick={() => setStatusOrder(o)}
                        className="text-xs bg-blue-50 text-blue-700 hover:bg-blue-100 px-2 py-1 rounded-md">
                        Update
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Corporate Tab */}
      {tab === 'corporate' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            {MOCK_CUSTOMERS.filter(c => c.type === 'corporate').map(c => {
              const cOrders = orders.filter(o => o.customer?._id === c._id);
              const revenue = cOrders.reduce((a, o) => a + o.totalAmount, 0);
              return (
                <div key={c._id} className="card">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-blue-50 rounded-lg"><BuildingOfficeIcon className="w-5 h-5 text-blue-600" /></div>
                    <div>
                      <p className="font-semibold text-sm text-gray-800">{c.name}</p>
                      <p className="text-xs text-gray-500">{c.city} · {c.gstin}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-gray-50 rounded p-2">
                      <p className="text-gray-400">Credit Limit</p>
                      <p className="font-semibold">₹{c.creditLimit.toLocaleString()}</p>
                    </div>
                    <div className="bg-gray-50 rounded p-2">
                      <p className="text-gray-400">Revenue</p>
                      <p className="font-semibold text-green-700">₹{revenue.toLocaleString()}</p>
                    </div>
                    <div className="bg-gray-50 rounded p-2">
                      <p className="text-gray-400">Orders</p>
                      <p className="font-semibold">{cOrders.length}</p>
                    </div>
                    <div className="bg-gray-50 rounded p-2">
                      <p className="text-gray-400">Bulk Orders</p>
                      <p className="font-semibold">{cOrders.filter(o => o.isBulkOrder).length}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Quotations Tab */}
      {tab === 'quotations' && (
        <div className="card">
          <h3 className="text-sm font-semibold mb-4">Bulk Quotations</h3>
          <table className="w-full text-sm">
            <thead><tr className="border-b border-gray-200">
              {['QT Number','Customer','Items','Amount','Valid Till','Status','Action'].map(h => (
                <th key={h} className="text-left py-3 px-3 text-xs font-semibold text-gray-500 uppercase">{h}</th>
              ))}
            </tr></thead>
            <tbody className="divide-y divide-gray-100">
              {MOCK_QUOTATIONS.map(q => (
                <tr key={q._id} className="hover:bg-gray-50">
                  <td className="py-3 px-3 font-mono text-xs text-blue-700">{q.qNumber}</td>
                  <td className="py-3 px-3 font-medium">{q.customer?.name}</td>
                  <td className="py-3 px-3">{q.items} items</td>
                  <td className="py-3 px-3 font-semibold">₹{q.totalAmount.toLocaleString()}</td>
                  <td className="py-3 px-3 text-xs">{new Date(q.validTill).toLocaleDateString()}</td>
                  <td className="py-3 px-3">
                    <span className={`badge ${q.status === 'sent' ? 'bg-blue-100 text-blue-700' : q.status === 'expired' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'}`}>
                      {q.status}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    {q.status !== 'expired' && (
                      <button onClick={() => toast.success(`Converting ${q.qNumber} to Sales Order`)}
                        className="text-xs bg-green-50 text-green-700 hover:bg-green-100 px-2 py-1 rounded-md">
                        Convert to SO
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Delivery Tab */}
      {tab === 'delivery' && (
        <div className="card">
          <h3 className="text-sm font-semibold mb-4">Delivery Schedule</h3>
          <div className="space-y-3">
            {orders.filter(o => o.status !== 'delivered' && o.status !== 'cancelled' && o.deliveryDate)
              .sort((a, b) => new Date(a.deliveryDate) - new Date(b.deliveryDate))
              .map(o => {
                const dDate = new Date(o.deliveryDate);
                const daysLeft = Math.ceil((dDate - new Date()) / 86400000);
                const isOverdue = daysLeft < 0;
                const isUrgent = daysLeft >= 0 && daysLeft <= 2;
                return (
                  <div key={o._id} className={`flex items-center gap-4 p-3 rounded-lg border ${isOverdue ? 'bg-red-50 border-red-200' : isUrgent ? 'bg-orange-50 border-orange-200' : 'bg-white border-gray-200'}`}>
                    <div className="w-20 text-center flex-shrink-0">
                      <p className="text-xs font-bold text-gray-600">{dDate.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</p>
                      <p className={`text-xs font-semibold ${isOverdue ? 'text-red-600' : isUrgent ? 'text-orange-600' : 'text-gray-400'}`}>
                        {isOverdue ? `${Math.abs(daysLeft)}d overdue` : daysLeft === 0 ? 'Today' : `${daysLeft}d left`}
                      </p>
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-sm">{o.soNumber} · {o.customer?.name}</p>
                      <p className="text-xs text-gray-500">₹{o.totalAmount.toLocaleString()} · {o.paymentTerms} {o.customPackaging ? `· ${o.customPackaging}` : ''}</p>
                    </div>
                    <StatusBadge status={o.status} />
                    {o.isBulkOrder && <span className="badge bg-purple-100 text-purple-700 text-xs">Bulk</span>}
                    <button onClick={() => setStatusOrder(o)}
                      className="text-xs bg-blue-50 text-blue-700 hover:bg-blue-100 px-2 py-1 rounded-md flex-shrink-0">
                      Update
                    </button>
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
}
