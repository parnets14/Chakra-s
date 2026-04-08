import { useState, useMemo } from 'react';
import {
  PlusIcon, WrenchScrewdriverIcon, ChartBarIcon,
  ClipboardDocumentListIcon, ExclamationTriangleIcon,
  XMarkIcon, ArrowPathIcon, CurrencyRupeeIcon
} from '@heroicons/react/24/outline';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import toast from 'react-hot-toast';

// ── Mock Data ─────────────────────────────────────────────────────────────────
const MOCK_WORK_ORDERS = [
  { _id: 'w1', woNumber: 'WO-2024-001', finishedGood: { name: 'Steel Frame Assembly', sku: 'FG-001' }, plannedQty: 500, producedQty: 480, rejectedQty: 12, wastageQty: 8, batchNumber: 'BATCH-A01', startDate: new Date(Date.now() - 5 * 86400000), endDate: new Date(Date.now() - 1 * 86400000), status: 'completed', isOEM: false, brand: '', efficiency: 96, rmCost: 120000, labourCost: 24000, overheadCost: 12000, tallySynced: true },
  { _id: 'w2', woNumber: 'WO-2024-002', finishedGood: { name: 'Copper Coil Unit', sku: 'FG-002' }, plannedQty: 200, producedQty: 140, rejectedQty: 5, wastageQty: 3, batchNumber: 'BATCH-B02', startDate: new Date(Date.now() - 2 * 86400000), endDate: null, status: 'in_progress', isOEM: false, brand: '', efficiency: 70, rmCost: 56000, labourCost: 14000, overheadCost: 7000, tallySynced: false },
  { _id: 'w3', woNumber: 'WO-2024-003', finishedGood: { name: 'PVC Conduit Box', sku: 'FG-003' }, plannedQty: 1000, producedQty: 0, rejectedQty: 0, wastageQty: 0, batchNumber: 'BATCH-C03', startDate: new Date(Date.now() + 1 * 86400000), endDate: null, status: 'planned', isOEM: false, brand: '', efficiency: 0, rmCost: 0, labourCost: 0, overheadCost: 0, tallySynced: false },
  { _id: 'w4', woNumber: 'WO-2024-004', finishedGood: { name: 'Motor Housing (OEM)', sku: 'FG-004' }, plannedQty: 300, producedQty: 300, rejectedQty: 8, wastageQty: 4, batchNumber: 'BATCH-D04', startDate: new Date(Date.now() - 10 * 86400000), endDate: new Date(Date.now() - 3 * 86400000), status: 'completed', isOEM: true, brand: 'Kirloskar', efficiency: 100, rmCost: 90000, labourCost: 18000, overheadCost: 9000, tallySynced: true },
  { _id: 'w5', woNumber: 'WO-2024-005', finishedGood: { name: 'Aluminium Bracket Set', sku: 'FG-005' }, plannedQty: 750, producedQty: 200, rejectedQty: 20, wastageQty: 10, batchNumber: 'BATCH-E05', startDate: new Date(Date.now() - 1 * 86400000), endDate: null, status: 'in_progress', isOEM: true, brand: 'ABB', efficiency: 27, rmCost: 37500, labourCost: 9000, overheadCost: 4500, tallySynced: false },
];

const MOCK_BOMS = [
  { _id: 'b1', product: 'Steel Frame Assembly', sku: 'FG-001', version: 'v2.1', components: [{ name: 'Steel Rod 10mm', qty: 4, unit: 'pcs' }, { name: 'Bolt M12', qty: 16, unit: 'pcs' }, { name: 'Welding Wire', qty: 0.5, unit: 'kg' }] },
  { _id: 'b2', product: 'Copper Coil Unit', sku: 'FG-002', version: 'v1.3', components: [{ name: 'Copper Wire 2.5mm', qty: 10, unit: 'm' }, { name: 'Insulation Tape', qty: 2, unit: 'rolls' }] },
  { _id: 'b3', product: 'Motor Housing (OEM)', sku: 'FG-004', version: 'v3.0', components: [{ name: 'Aluminium Sheet 3mm', qty: 2, unit: 'sheets' }, { name: 'Bearing 6205', qty: 2, unit: 'pcs' }, { name: 'Rubber Gasket', qty: 4, unit: 'pcs' }] },
];

const TABS = ['orders', 'bom', 'schedule', 'efficiency', 'oem', 'tally'];

const emptyForm = { finishedGoodName: '', plannedQty: '', batchNumber: '', startDate: '', isOEM: false, brand: '', notes: '' };

// ── Progress Bar ──────────────────────────────────────────────────────────────
function ProgressBar({ value, max, color = 'blue' }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  const colors = { blue: 'bg-blue-500', green: 'bg-green-500', orange: 'bg-orange-500', red: 'bg-red-500' };
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 bg-gray-100 rounded-full h-1.5">
        <div className={`h-1.5 rounded-full ${colors[color]}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs text-gray-500 w-8 text-right">{pct}%</span>
    </div>
  );
}

// ── Update Status Modal ───────────────────────────────────────────────────────
function UpdateModal({ wo, onClose, onSave }) {
  const [form, setForm] = useState({ producedQty: wo.producedQty, rejectedQty: wo.rejectedQty, wastageQty: wo.wastageQty, status: wo.status });
  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-800">Update Production</h3>
          <button onClick={onClose}><XMarkIcon className="w-5 h-5 text-gray-400" /></button>
        </div>
        <p className="text-sm text-gray-500 mb-4">{wo.woNumber} · {wo.finishedGood?.name} · Planned: {wo.plannedQty}</p>
        <div className="grid grid-cols-2 gap-3 mb-4">
          {[['producedQty','Produced Qty'],['rejectedQty','Rejected Qty'],['wastageQty','Wastage Qty']].map(([f, l]) => (
            <div key={f}>
              <label className="block text-xs font-medium text-gray-600 mb-1">{l}</label>
              <input type="number" className="input" value={form[f]} onChange={e => setForm({ ...form, [f]: +e.target.value })} />
            </div>
          ))}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
            <select className="input" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
              {['planned','in_progress','completed','cancelled'].map(s => <option key={s} value={s}>{s.replace('_',' ')}</option>)}
            </select>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button onClick={() => { onSave(form); onClose(); }} className="btn-primary flex-1">Save & Sync Tally</button>
        </div>
      </div>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function WorkOrderList() {
  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState(MOCK_WORK_ORDERS);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [updateWO, setUpdateWO] = useState(null);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterType, setFilterType] = useState('');

  const filtered = useMemo(() => orders.filter(o => {
    if (filterStatus && o.status !== filterStatus) return false;
    if (filterType === 'oem' && !o.isOEM) return false;
    if (filterType === 'own' && o.isOEM) return false;
    return true;
  }), [orders, filterStatus, filterType]);

  const metrics = useMemo(() => ({
    total: orders.length,
    inProgress: orders.filter(o => o.status === 'in_progress').length,
    completed: orders.filter(o => o.status === 'completed').length,
    avgEfficiency: orders.length ? Math.round(orders.reduce((a, o) => a + (o.efficiency || 0), 0) / orders.length) : 0,
    totalWastage: orders.reduce((a, o) => a + (o.wastageQty || 0), 0),
    totalRejected: orders.reduce((a, o) => a + (o.rejectedQty || 0), 0),
  }), [orders]);

  const handleCreate = (e) => {
    e.preventDefault();
    const wo = {
      _id: `w${Date.now()}`, woNumber: `WO-2024-00${orders.length + 1}`,
      finishedGood: { name: form.finishedGoodName, sku: `FG-00${orders.length + 1}` },
      plannedQty: +form.plannedQty, producedQty: 0, rejectedQty: 0, wastageQty: 0,
      batchNumber: form.batchNumber, startDate: form.startDate ? new Date(form.startDate) : new Date(),
      status: 'planned', isOEM: form.isOEM, brand: form.brand, notes: form.notes, efficiency: 0,
    };
    setOrders(prev => [wo, ...prev]);
    setShowForm(false); setForm(emptyForm);
    toast.success('Work order created');
  };

  const handleUpdateSave = (id, data) => {
    setOrders(prev => prev.map(o => {
      if (o._id !== id) return o;
      const eff = data.producedQty > 0 ? Math.round((data.producedQty / o.plannedQty) * 100) : 0;
      return { ...o, ...data, efficiency: eff };
    }));
    toast.success('Production updated. Tally sync pending.');
  };

  return (
    <div className="space-y-4">
      {updateWO && <UpdateModal wo={updateWO} onClose={() => setUpdateWO(null)} onSave={d => handleUpdateSave(updateWO._id, d)} />}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Production & Manufacturing</h2>
          <p className="text-xs text-gray-500 mt-0.5">Work Orders · BOM · Scheduling · Efficiency · OEM</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={() => setShowForm(!showForm)}>
          <PlusIcon className="w-4 h-4" /> New Work Order
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Work Orders" value={metrics.total} icon={ClipboardDocumentListIcon} color="blue" />
        <StatCard title="In Progress" value={metrics.inProgress} icon={WrenchScrewdriverIcon} color="orange" />
        <StatCard title="Avg Efficiency" value={`${metrics.avgEfficiency}%`} icon={ChartBarIcon} color="green" />
        <StatCard title="Total Wastage" value={metrics.totalWastage} icon={ExclamationTriangleIcon} color="purple" />
      </div>

      {/* Tabs */}
      <div className="flex gap-2 flex-wrap">
        {[['orders','Work Orders'],['bom','BOM'],['schedule','Schedule'],['efficiency','Efficiency'],['oem','OEM'],['tally','Tally Sync']].map(([t, l]) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${tab === t ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border border-gray-200'}`}>
            {l}
          </button>
        ))}
      </div>

      {/* New WO Form */}
      {showForm && (
        <div className="card">
          <h3 className="text-sm font-semibold mb-4">New Work Order</h3>
          <form onSubmit={handleCreate} className="grid grid-cols-3 gap-4">
            <div className="col-span-2">
              <label className="block text-xs font-medium text-gray-600 mb-1">Product Name</label>
              <input className="input" required value={form.finishedGoodName} onChange={e => setForm({ ...form, finishedGoodName: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Planned Qty</label>
              <input type="number" className="input" required value={form.plannedQty} onChange={e => setForm({ ...form, plannedQty: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Batch Number</label>
              <input className="input" value={form.batchNumber} onChange={e => setForm({ ...form, batchNumber: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Start Date</label>
              <input type="date" className="input" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} />
            </div>
            <div className="flex items-center gap-2 pt-5">
              <input type="checkbox" id="isOEM" checked={form.isOEM} onChange={e => setForm({ ...form, isOEM: e.target.checked })} />
              <label htmlFor="isOEM" className="text-sm text-gray-600">OEM / Contract</label>
            </div>
            {form.isOEM && (
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Brand</label>
                <input className="input" value={form.brand} onChange={e => setForm({ ...form, brand: e.target.value })} />
              </div>
            )}
            <div className="col-span-3 flex gap-2 justify-end">
              <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" className="btn-primary">Create Work Order</button>
            </div>
          </form>
        </div>
      )}

      {/* Work Orders Tab */}
      {tab === 'orders' && (
        <div className="space-y-3">
          <div className="flex gap-3 flex-wrap">
            <select className="input w-44" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
              <option value="">All Status</option>
              {['planned','in_progress','completed','cancelled'].map(s => <option key={s} value={s}>{s.replace('_',' ')}</option>)}
            </select>
            <select className="input w-36" value={filterType} onChange={e => setFilterType(e.target.value)}>
              <option value="">All Types</option>
              <option value="own">Own</option>
              <option value="oem">OEM</option>
            </select>
          </div>
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  {['WO Number','Product','Planned','Produced','Rejected','Wastage','Batch','Progress','Start Date','Status','Type','Actions'].map(h => (
                    <th key={h} className="text-left py-3 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map(wo => (
                  <tr key={wo._id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-3 px-3 font-mono text-xs font-semibold text-blue-700">{wo.woNumber}</td>
                    <td className="py-3 px-3">
                      <p className="font-medium text-sm">{wo.finishedGood?.name}</p>
                      <p className="text-xs text-gray-400">{wo.finishedGood?.sku}</p>
                    </td>
                    <td className="py-3 px-3 font-semibold">{wo.plannedQty}</td>
                    <td className="py-3 px-3 text-green-700 font-semibold">{wo.producedQty}</td>
                    <td className="py-3 px-3 text-red-600">{wo.rejectedQty}</td>
                    <td className="py-3 px-3 text-orange-600">{wo.wastageQty}</td>
                    <td className="py-3 px-3 font-mono text-xs">{wo.batchNumber}</td>
                    <td className="py-3 px-3 w-32">
                      <ProgressBar value={wo.producedQty} max={wo.plannedQty}
                        color={wo.efficiency >= 90 ? 'green' : wo.efficiency >= 60 ? 'blue' : 'orange'} />
                    </td>
                    <td className="py-3 px-3 text-xs">{wo.startDate ? new Date(wo.startDate).toLocaleDateString() : '—'}</td>
                    <td className="py-3 px-3"><StatusBadge status={wo.status} /></td>
                    <td className="py-3 px-3">
                      <span className={`badge ${wo.isOEM ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'}`}>
                        {wo.isOEM ? `OEM · ${wo.brand}` : 'Own'}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <button onClick={() => setUpdateWO(wo)}
                        className="text-xs bg-blue-50 text-blue-700 hover:bg-blue-100 px-2 py-1 rounded-md transition-colors">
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

      {/* BOM Tab */}
      {tab === 'bom' && (
        <div className="space-y-3">
          {MOCK_BOMS.map(bom => (
            <div key={bom._id} className="card">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="font-semibold text-gray-800">{bom.product}</p>
                  <p className="text-xs text-gray-500 font-mono">{bom.sku} · {bom.version}</p>
                </div>
                <span className="badge bg-blue-100 text-blue-700">{bom.components.length} components</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-gray-100">
                    {['Component','Qty Required','Unit'].map(h => <th key={h} className="text-left py-2 px-3 text-xs font-semibold text-gray-500 uppercase">{h}</th>)}
                  </tr></thead>
                  <tbody className="divide-y divide-gray-50">
                    {bom.components.map((c, i) => (
                      <tr key={i} className="hover:bg-gray-50">
                        <td className="py-2 px-3 font-medium">{c.name}</td>
                        <td className="py-2 px-3">{c.qty}</td>
                        <td className="py-2 px-3 text-gray-500">{c.unit}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Schedule Tab */}
      {tab === 'schedule' && (
        <div className="card">
          <h3 className="text-sm font-semibold mb-4">Production Schedule</h3>
          <div className="space-y-3">
            {orders.filter(o => o.status !== 'cancelled').sort((a, b) => new Date(a.startDate) - new Date(b.startDate)).map(wo => {
              const start = new Date(wo.startDate);
              const isToday = start.toDateString() === new Date().toDateString();
              const isPast = start < new Date() && wo.status !== 'completed';
              return (
                <div key={wo._id} className={`flex items-center gap-4 p-3 rounded-lg border ${isToday ? 'bg-blue-50 border-blue-200' : isPast && wo.status === 'in_progress' ? 'bg-orange-50 border-orange-200' : 'bg-white border-gray-200'}`}>
                  <div className="w-20 text-center">
                    <p className="text-xs font-bold text-gray-600">{start.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</p>
                    {isToday && <span className="text-xs text-blue-600 font-semibold">Today</span>}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm">{wo.finishedGood?.name}</p>
                    <p className="text-xs text-gray-500">{wo.woNumber} · Batch: {wo.batchNumber} · Qty: {wo.plannedQty}</p>
                  </div>
                  <div className="w-32"><ProgressBar value={wo.producedQty} max={wo.plannedQty} color={wo.status === 'completed' ? 'green' : 'blue'} /></div>
                  <StatusBadge status={wo.status} />
                  {wo.isOEM && <span className="badge bg-purple-100 text-purple-700 text-xs">{wo.brand}</span>}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Efficiency Tab */}
      {tab === 'efficiency' && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="card text-center">
              <p className="text-xs text-gray-500 mb-1">Avg Production Efficiency</p>
              <p className="text-3xl font-bold text-green-600">{metrics.avgEfficiency}%</p>
            </div>
            <div className="card text-center">
              <p className="text-xs text-gray-500 mb-1">Total Rejected Units</p>
              <p className="text-3xl font-bold text-red-600">{metrics.totalRejected}</p>
            </div>
            <div className="card text-center">
              <p className="text-xs text-gray-500 mb-1">Total Wastage Units</p>
              <p className="text-3xl font-bold text-orange-600">{metrics.totalWastage}</p>
            </div>
          </div>
          <div className="card">
            <h3 className="text-sm font-semibold mb-4">Batch-wise Efficiency & Wastage Analysis</h3>
            <table className="w-full text-sm">
              <thead><tr className="border-b border-gray-200">
                {['WO','Product','Batch','Planned','Produced','Rejected','Wastage','Efficiency'].map(h => (
                  <th key={h} className="text-left py-3 px-3 text-xs font-semibold text-gray-500 uppercase">{h}</th>
                ))}
              </tr></thead>
              <tbody className="divide-y divide-gray-100">
                {orders.map(wo => (
                  <tr key={wo._id} className="hover:bg-gray-50">
                    <td className="py-3 px-3 font-mono text-xs">{wo.woNumber}</td>
                    <td className="py-3 px-3 font-medium">{wo.finishedGood?.name}</td>
                    <td className="py-3 px-3 font-mono text-xs">{wo.batchNumber}</td>
                    <td className="py-3 px-3">{wo.plannedQty}</td>
                    <td className="py-3 px-3 text-green-700 font-semibold">{wo.producedQty}</td>
                    <td className="py-3 px-3 text-red-600">{wo.rejectedQty}</td>
                    <td className="py-3 px-3 text-orange-600">{wo.wastageQty}</td>
                    <td className="py-3 px-3 w-36">
                      <ProgressBar value={wo.producedQty} max={wo.plannedQty}
                        color={wo.efficiency >= 90 ? 'green' : wo.efficiency >= 60 ? 'blue' : 'orange'} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tally Sync Tab */}
      {tab === 'tally' && (
        <div className="space-y-4">
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold">Production Costing & Tally Sync</h3>
              <button onClick={() => {
                setOrders(prev => prev.map(o => ({ ...o, tallySynced: true })));
                toast.success('All entries synced to TallyPrime');
              }} className="btn-primary flex items-center gap-2 text-xs py-1.5">
                <ArrowPathIcon className="w-3.5 h-3.5" /> Sync All to Tally
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    {['WO Number','Product','Batch','RM Cost','Labour','Overhead','Total Cost','Cost/Unit','Tally Status','Action'].map(h => (
                      <th key={h} className="text-left py-3 px-3 text-xs font-semibold text-gray-500 uppercase whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {orders.map(wo => {
                    const total = wo.rmCost + wo.labourCost + wo.overheadCost;
                    const costPerUnit = wo.producedQty > 0 ? Math.round(total / wo.producedQty) : 0;
                    return (
                      <tr key={wo._id} className="hover:bg-gray-50">
                        <td className="py-3 px-3 font-mono text-xs text-blue-700">{wo.woNumber}</td>
                        <td className="py-3 px-3 font-medium">{wo.finishedGood?.name}</td>
                        <td className="py-3 px-3 font-mono text-xs">{wo.batchNumber}</td>
                        <td className="py-3 px-3">₹{wo.rmCost.toLocaleString()}</td>
                        <td className="py-3 px-3">₹{wo.labourCost.toLocaleString()}</td>
                        <td className="py-3 px-3">₹{wo.overheadCost.toLocaleString()}</td>
                        <td className="py-3 px-3 font-semibold">₹{total.toLocaleString()}</td>
                        <td className="py-3 px-3 text-blue-700 font-semibold">₹{costPerUnit.toLocaleString()}</td>
                        <td className="py-3 px-3">
                          <span className={`badge ${wo.tallySynced ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                            {wo.tallySynced ? '✓ Synced' : '⏳ Pending'}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          {!wo.tallySynced && (
                            <button onClick={() => {
                              setOrders(prev => prev.map(o => o._id === wo._id ? { ...o, tallySynced: true } : o));
                              toast.success(`${wo.woNumber} synced to Tally`);
                            }} className="text-xs bg-blue-50 text-blue-700 hover:bg-blue-100 px-2 py-1 rounded-md">
                              Sync
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <h3 className="text-sm font-semibold mb-4">Stock Journal Entries</h3>
            <div className="space-y-2">
              {orders.filter(o => o.producedQty > 0).map(wo => (
                <div key={wo._id} className="p-3 rounded-lg border border-gray-200 bg-gray-50">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-semibold text-gray-800">{wo.woNumber} — {wo.finishedGood?.name}</p>
                    <span className={`badge ${wo.tallySynced ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                      {wo.tallySynced ? 'Posted' : 'Draft'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-white rounded p-2 border border-gray-100">
                      <p className="text-gray-400 mb-1">DR — Work In Progress A/c</p>
                      <p className="font-semibold text-gray-700">₹{(wo.rmCost + wo.labourCost + wo.overheadCost).toLocaleString()}</p>
                    </div>
                    <div className="bg-white rounded p-2 border border-gray-100">
                      <p className="text-gray-400 mb-1">CR — Raw Material Stock A/c</p>
                      <p className="font-semibold text-gray-700">₹{wo.rmCost.toLocaleString()}</p>
                    </div>
                    <div className="bg-white rounded p-2 border border-gray-100">
                      <p className="text-gray-400 mb-1">CR — Labour Cost A/c</p>
                      <p className="font-semibold text-gray-700">₹{wo.labourCost.toLocaleString()}</p>
                    </div>
                    <div className="bg-white rounded p-2 border border-gray-100">
                      <p className="text-gray-400 mb-1">CR — Manufacturing Overhead A/c</p>
                      <p className="font-semibold text-gray-700">₹{wo.overheadCost.toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
