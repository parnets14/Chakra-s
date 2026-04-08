import { useState, useMemo } from 'react';
import {
  PlusIcon, BuildingOfficeIcon, CubeIcon,
  ClipboardDocumentListIcon, XMarkIcon, ArrowPathIcon
} from '@heroicons/react/24/outline';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import toast from 'react-hot-toast';

// ── Mock Data ─────────────────────────────────────────────────────────────────
const MOCK_BRANDS = [
  { _id: 'br1', name: 'Kirloskar Electric', gstin: '29AAACK1234E1ZZ', contactPerson: 'Rajesh Kumar', phone: '9876543210', billingModel: 'job_work', isActive: true },
  { _id: 'br2', name: 'ABB India Pvt Ltd', gstin: '29AAACA1234B1ZZ', contactPerson: 'Priya Sharma', phone: '9876543211', billingModel: 'full_manufacturing', isActive: true },
  { _id: 'br3', name: 'Siemens India', gstin: '27AAACS1234C1ZZ', contactPerson: 'Amit Patel', phone: '9876543212', billingModel: 'rm_supplied', isActive: true },
];

const MOCK_BRAND_BOMS = [
  { _id: 'bb1', brand: 'br1', product: 'Motor Frame Assembly', sku: 'KE-FG-001', version: 'v1.2', rmSuppliedByBrand: true, components: [{ name: 'Silicon Steel Lamination', qty: 50, unit: 'pcs', suppliedBy: 'brand' }, { name: 'Copper Winding Wire', qty: 2, unit: 'kg', suppliedBy: 'brand' }, { name: 'Bearing Set', qty: 2, unit: 'pcs', suppliedBy: 'us' }] },
  { _id: 'bb2', brand: 'br2', product: 'Control Panel Box', sku: 'ABB-FG-001', version: 'v2.0', rmSuppliedByBrand: false, components: [{ name: 'MS Sheet 2mm', qty: 4, unit: 'sheets', suppliedBy: 'us' }, { name: 'DIN Rail', qty: 2, unit: 'pcs', suppliedBy: 'us' }, { name: 'Cable Gland Set', qty: 10, unit: 'pcs', suppliedBy: 'us' }] },
  { _id: 'bb3', brand: 'br3', product: 'Junction Box IP65', sku: 'SIE-FG-001', version: 'v1.0', rmSuppliedByBrand: true, components: [{ name: 'ABS Enclosure', qty: 1, unit: 'pcs', suppliedBy: 'brand' }, { name: 'Terminal Block', qty: 12, unit: 'pcs', suppliedBy: 'brand' }, { name: 'Gasket Set', qty: 1, unit: 'set', suppliedBy: 'us' }] },
];

const MOCK_CONTRACTS = [
  { _id: 'ct1', contractNo: 'CT-2024-001', brand: MOCK_BRANDS[0], product: 'Motor Frame Assembly', sku: 'KE-FG-001', orderedQty: 500, producedQty: 480, batchNumber: 'KE-BATCH-01', billingModel: 'job_work', jobWorkRate: 250, totalBilling: 120000, startDate: new Date(Date.now() - 10 * 86400000), deliveryDate: new Date(Date.now() - 2 * 86400000), status: 'completed', tallySynced: true },
  { _id: 'ct2', contractNo: 'CT-2024-002', brand: MOCK_BRANDS[1], product: 'Control Panel Box', sku: 'ABB-FG-001', orderedQty: 200, producedQty: 140, batchNumber: 'ABB-BATCH-01', billingModel: 'full_manufacturing', jobWorkRate: 0, totalBilling: 280000, startDate: new Date(Date.now() - 5 * 86400000), deliveryDate: new Date(Date.now() + 3 * 86400000), status: 'in_progress', tallySynced: false },
  { _id: 'ct3', contractNo: 'CT-2024-003', brand: MOCK_BRANDS[2], product: 'Junction Box IP65', sku: 'SIE-FG-001', orderedQty: 300, producedQty: 0, batchNumber: 'SIE-BATCH-01', billingModel: 'rm_supplied', jobWorkRate: 180, totalBilling: 54000, startDate: new Date(Date.now() + 2 * 86400000), deliveryDate: new Date(Date.now() + 15 * 86400000), status: 'planned', tallySynced: false },
];

const MOCK_BRAND_STOCK = [
  { _id: 'bs1', brand: 'Kirloskar Electric', sku: 'KE-FG-001', product: 'Motor Frame Assembly', batchNumber: 'KE-BATCH-01', qty: 480, location: 'WH-01 / Z2 / A1 / R3', status: 'ready_for_dispatch' },
  { _id: 'bs2', brand: 'ABB India Pvt Ltd', sku: 'ABB-FG-001', product: 'Control Panel Box', batchNumber: 'ABB-BATCH-01', qty: 140, location: 'WH-01 / Z2 / A2 / R1', status: 'in_production' },
  { _id: 'bs3', brand: 'Siemens India', sku: 'SIE-FG-001', product: 'Junction Box IP65', batchNumber: 'SIE-BATCH-01', qty: 0, location: '—', status: 'planned' },
];

const BILLING_LABELS = { job_work: 'Job Work', full_manufacturing: 'Full Mfg', rm_supplied: 'RM by Brand' };
const BILLING_COLORS = { job_work: 'bg-blue-100 text-blue-700', full_manufacturing: 'bg-green-100 text-green-700', rm_supplied: 'bg-purple-100 text-purple-700' };

const TABS = ['contracts', 'brands', 'bom', 'stock', 'billing'];
const emptyContract = { brandId: '', product: '', sku: '', orderedQty: '', batchNumber: '', billingModel: 'job_work', jobWorkRate: '', deliveryDate: '' };

function ProgressBar({ value, max }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  const color = pct >= 90 ? 'bg-green-500' : pct >= 50 ? 'bg-blue-500' : 'bg-orange-500';
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 bg-gray-100 rounded-full h-1.5">
        <div className={`h-1.5 rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs text-gray-500 w-8 text-right">{pct}%</span>
    </div>
  );
}

function UpdateContractModal({ contract, onClose, onSave }) {
  const [form, setForm] = useState({ producedQty: contract.producedQty, status: contract.status });
  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-800">Update Contract</h3>
          <button onClick={onClose}><XMarkIcon className="w-5 h-5 text-gray-400" /></button>
        </div>
        <p className="text-sm text-gray-500 mb-4">{contract.contractNo} · {contract.brand?.name}</p>
        <div className="space-y-3 mb-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Produced Qty</label>
            <input type="number" className="input" value={form.producedQty} onChange={e => setForm({ ...form, producedQty: +e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
            <select className="input" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
              {['planned', 'in_progress', 'completed', 'cancelled'].map(s => (
                <option key={s} value={s}>{s.replace('_', ' ')}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button onClick={() => { onSave(form); onClose(); }} className="btn-primary flex-1">Save</button>
        </div>
      </div>
    </div>
  );
}

export default function OEMModule() {
  const [tab, setTab] = useState('contracts');
  const [contracts, setContracts] = useState(MOCK_CONTRACTS);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyContract);
  const [updateContract, setUpdateContract] = useState(null);

  const metrics = useMemo(() => ({
    totalContracts: contracts.length,
    activeContracts: contracts.filter(c => c.status === 'in_progress').length,
    totalBilling: contracts.reduce((a, c) => a + c.totalBilling, 0),
    brands: MOCK_BRANDS.length,
  }), [contracts]);

  const handleCreate = (e) => {
    e.preventDefault();
    const brand = MOCK_BRANDS.find(b => b._id === form.brandId);
    const ct = {
      _id: `ct${Date.now()}`,
      contractNo: `CT-2024-00${contracts.length + 1}`,
      brand, product: form.product, sku: form.sku,
      orderedQty: +form.orderedQty, producedQty: 0,
      batchNumber: form.batchNumber, billingModel: form.billingModel,
      jobWorkRate: +form.jobWorkRate, totalBilling: +form.orderedQty * +form.jobWorkRate,
      startDate: new Date(), deliveryDate: form.deliveryDate ? new Date(form.deliveryDate) : null,
      status: 'planned', tallySynced: false,
    };
    setContracts(prev => [ct, ...prev]);
    setShowForm(false); setForm(emptyContract);
    toast.success('Contract created');
  };

  const handleUpdateSave = (id, data) => {
    setContracts(prev => prev.map(c => c._id === id ? { ...c, ...data } : c));
    toast.success('Contract updated');
  };

  return (
    <div className="space-y-4">
      {updateContract && (
        <UpdateContractModal contract={updateContract} onClose={() => setUpdateContract(null)}
          onSave={d => handleUpdateSave(updateContract._id, d)} />
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800">OEM / Third-Party Manufacturing</h2>
          <p className="text-xs text-gray-500 mt-0.5">Brand-wise · Contract Workflows · Brand BOM · Billing · Batch Traceability</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={() => setShowForm(!showForm)}>
          <PlusIcon className="w-4 h-4" /> New Contract
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Contracts" value={metrics.totalContracts} icon={ClipboardDocumentListIcon} color="blue" />
        <StatCard title="Active" value={metrics.activeContracts} icon={CubeIcon} color="orange" />
        <StatCard title="Total Billing" value={`₹${(metrics.totalBilling / 1000).toFixed(0)}K`} icon={BuildingOfficeIcon} color="green" />
        <StatCard title="Brand Partners" value={metrics.brands} icon={BuildingOfficeIcon} color="purple" />
      </div>

      {/* Tabs */}
      <div className="flex gap-2 flex-wrap">
        {[['contracts','Contracts'],['brands','Brands'],['bom','Brand BOMs'],['stock','Brand Stock'],['billing','Billing']].map(([t, l]) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${tab === t ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border border-gray-200'}`}>
            {l}
          </button>
        ))}
      </div>

      {/* New Contract Form */}
      {showForm && (
        <div className="card">
          <h3 className="text-sm font-semibold mb-4">New OEM Contract</h3>
          <form onSubmit={handleCreate} className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Brand</label>
              <select className="input" required value={form.brandId} onChange={e => setForm({ ...form, brandId: e.target.value })}>
                <option value="">Select Brand...</option>
                {MOCK_BRANDS.map(b => <option key={b._id} value={b._id}>{b.name}</option>)}
              </select>
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-medium text-gray-600 mb-1">Product Name</label>
              <input className="input" required value={form.product} onChange={e => setForm({ ...form, product: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">SKU</label>
              <input className="input" value={form.sku} onChange={e => setForm({ ...form, sku: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Ordered Qty</label>
              <input type="number" className="input" required value={form.orderedQty} onChange={e => setForm({ ...form, orderedQty: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Batch Number</label>
              <input className="input" value={form.batchNumber} onChange={e => setForm({ ...form, batchNumber: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Billing Model</label>
              <select className="input" value={form.billingModel} onChange={e => setForm({ ...form, billingModel: e.target.value })}>
                <option value="job_work">Job Work (Mfg Charges)</option>
                <option value="rm_supplied">RM Supplied by Brand</option>
                <option value="full_manufacturing">Full Manufacturing</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Rate per Unit (₹)</label>
              <input type="number" className="input" value={form.jobWorkRate} onChange={e => setForm({ ...form, jobWorkRate: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Delivery Date</label>
              <input type="date" className="input" value={form.deliveryDate} onChange={e => setForm({ ...form, deliveryDate: e.target.value })} />
            </div>
            <div className="col-span-3 flex gap-2 justify-end">
              <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" className="btn-primary">Create Contract</button>
            </div>
          </form>
        </div>
      )}

      {/* Contracts Tab */}
      {tab === 'contracts' && (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                {['Contract No','Brand','Product','SKU','Ordered','Produced','Batch','Progress','Billing Model','Delivery','Status','Actions'].map(h => (
                  <th key={h} className="text-left py-3 px-3 text-xs font-semibold text-gray-500 uppercase whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {contracts.map(ct => (
                <tr key={ct._id} className="hover:bg-gray-50 transition-colors">
                  <td className="py-3 px-3 font-mono text-xs font-semibold text-blue-700">{ct.contractNo}</td>
                  <td className="py-3 px-3 font-medium text-sm">{ct.brand?.name}</td>
                  <td className="py-3 px-3">{ct.product}</td>
                  <td className="py-3 px-3 font-mono text-xs">{ct.sku}</td>
                  <td className="py-3 px-3 font-semibold">{ct.orderedQty}</td>
                  <td className="py-3 px-3 text-green-700 font-semibold">{ct.producedQty}</td>
                  <td className="py-3 px-3 font-mono text-xs">{ct.batchNumber}</td>
                  <td className="py-3 px-3 w-28"><ProgressBar value={ct.producedQty} max={ct.orderedQty} /></td>
                  <td className="py-3 px-3">
                    <span className={`badge ${BILLING_COLORS[ct.billingModel]}`}>{BILLING_LABELS[ct.billingModel]}</span>
                  </td>
                  <td className="py-3 px-3 text-xs">{ct.deliveryDate ? new Date(ct.deliveryDate).toLocaleDateString() : '—'}</td>
                  <td className="py-3 px-3"><StatusBadge status={ct.status} /></td>
                  <td className="py-3 px-3">
                    <button onClick={() => setUpdateContract(ct)}
                      className="text-xs bg-blue-50 text-blue-700 hover:bg-blue-100 px-2 py-1 rounded-md">
                      Update
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Brands Tab */}
      {tab === 'brands' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {MOCK_BRANDS.map(brand => {
            const brandContracts = contracts.filter(c => c.brand?._id === brand._id || c.brand?.name === brand.name);
            const totalProduced = brandContracts.reduce((a, c) => a + c.producedQty, 0);
            const totalBilling = brandContracts.reduce((a, c) => a + c.totalBilling, 0);
            return (
              <div key={brand._id} className="card">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-purple-50 rounded-lg"><BuildingOfficeIcon className="w-5 h-5 text-purple-600" /></div>
                  <div>
                    <p className="font-semibold text-gray-800">{brand.name}</p>
                    <p className="text-xs text-gray-500">{brand.gstin}</p>
                  </div>
                </div>
                <div className="space-y-2 text-xs mb-3">
                  <div className="flex justify-between"><span className="text-gray-500">Contact</span><span className="font-medium">{brand.contactPerson}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Phone</span><span className="font-medium">{brand.phone}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Default Billing</span>
                    <span className={`badge ${BILLING_COLORS[brand.billingModel]}`}>{BILLING_LABELS[brand.billingModel]}</span>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="bg-gray-50 rounded p-2 text-center">
                    <p className="text-gray-400">Contracts</p>
                    <p className="font-bold text-gray-700">{brandContracts.length}</p>
                  </div>
                  <div className="bg-gray-50 rounded p-2 text-center">
                    <p className="text-gray-400">Produced</p>
                    <p className="font-bold text-green-700">{totalProduced}</p>
                  </div>
                  <div className="bg-gray-50 rounded p-2 text-center">
                    <p className="text-gray-400">Billing</p>
                    <p className="font-bold text-blue-700">₹{(totalBilling / 1000).toFixed(0)}K</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Brand BOM Tab */}
      {tab === 'bom' && (
        <div className="space-y-3">
          {MOCK_BRAND_BOMS.map(bom => (
            <div key={bom._id} className="card">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="font-semibold text-gray-800">{bom.product}</p>
                  <p className="text-xs text-gray-500 font-mono">{bom.sku} · {bom.version}</p>
                </div>
                <div className="flex items-center gap-2">
                  {bom.rmSuppliedByBrand && <span className="badge bg-purple-100 text-purple-700">RM by Brand</span>}
                  <span className="badge bg-blue-100 text-blue-700">{bom.components.length} components</span>
                </div>
              </div>
              <table className="w-full text-sm">
                <thead><tr className="border-b border-gray-100">
                  {['Component','Qty','Unit','Supplied By'].map(h => (
                    <th key={h} className="text-left py-2 px-3 text-xs font-semibold text-gray-500 uppercase">{h}</th>
                  ))}
                </tr></thead>
                <tbody className="divide-y divide-gray-50">
                  {bom.components.map((c, i) => (
                    <tr key={i} className="hover:bg-gray-50">
                      <td className="py-2 px-3 font-medium">{c.name}</td>
                      <td className="py-2 px-3">{c.qty}</td>
                      <td className="py-2 px-3 text-gray-500">{c.unit}</td>
                      <td className="py-2 px-3">
                        <span className={`badge ${c.suppliedBy === 'brand' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'}`}>
                          {c.suppliedBy === 'brand' ? 'Brand' : 'Sri Chakra'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      )}

      {/* Brand Stock Tab */}
      {tab === 'stock' && (
        <div className="card overflow-x-auto">
          <h3 className="text-sm font-semibold mb-4">Brand-wise Stock & Batch Traceability</h3>
          <table className="w-full text-sm">
            <thead><tr className="border-b border-gray-200">
              {['Brand','SKU','Product','Batch No','Qty','Location','Status'].map(h => (
                <th key={h} className="text-left py-3 px-3 text-xs font-semibold text-gray-500 uppercase">{h}</th>
              ))}
            </tr></thead>
            <tbody className="divide-y divide-gray-100">
              {MOCK_BRAND_STOCK.map(s => (
                <tr key={s._id} className="hover:bg-gray-50">
                  <td className="py-3 px-3 font-medium">{s.brand}</td>
                  <td className="py-3 px-3 font-mono text-xs">{s.sku}</td>
                  <td className="py-3 px-3">{s.product}</td>
                  <td className="py-3 px-3 font-mono text-xs">{s.batchNumber}</td>
                  <td className="py-3 px-3 font-semibold">{s.qty}</td>
                  <td className="py-3 px-3 font-mono text-xs text-blue-600">{s.location}</td>
                  <td className="py-3 px-3">
                    <span className={`badge ${s.status === 'ready_for_dispatch' ? 'bg-green-100 text-green-700' : s.status === 'in_production' ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-600'}`}>
                      {s.status.replace(/_/g, ' ')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Billing Tab */}
      {tab === 'billing' && (
        <div className="space-y-4">
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold">Contract Billing Summary</h3>
              <button onClick={() => {
                setContracts(prev => prev.map(c => ({ ...c, tallySynced: true })));
                toast.success('All billing entries synced to Tally');
              }} className="btn-primary flex items-center gap-2 text-xs py-1.5">
                <ArrowPathIcon className="w-3.5 h-3.5" /> Sync All to Tally
              </button>
            </div>
            <table className="w-full text-sm">
              <thead><tr className="border-b border-gray-200">
                {['Contract','Brand','Billing Model','Ordered','Produced','Rate/Unit','Total Billing','Tally','Action'].map(h => (
                  <th key={h} className="text-left py-3 px-3 text-xs font-semibold text-gray-500 uppercase whitespace-nowrap">{h}</th>
                ))}
              </tr></thead>
              <tbody className="divide-y divide-gray-100">
                {contracts.map(ct => (
                  <tr key={ct._id} className="hover:bg-gray-50">
                    <td className="py-3 px-3 font-mono text-xs text-blue-700">{ct.contractNo}</td>
                    <td className="py-3 px-3 font-medium">{ct.brand?.name}</td>
                    <td className="py-3 px-3"><span className={`badge ${BILLING_COLORS[ct.billingModel]}`}>{BILLING_LABELS[ct.billingModel]}</span></td>
                    <td className="py-3 px-3">{ct.orderedQty}</td>
                    <td className="py-3 px-3 text-green-700 font-semibold">{ct.producedQty}</td>
                    <td className="py-3 px-3">₹{ct.jobWorkRate > 0 ? ct.jobWorkRate : '—'}</td>
                    <td className="py-3 px-3 font-semibold">₹{ct.totalBilling.toLocaleString()}</td>
                    <td className="py-3 px-3">
                      <span className={`badge ${ct.tallySynced ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                        {ct.tallySynced ? '✓ Synced' : '⏳ Pending'}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      {!ct.tallySynced && (
                        <button onClick={() => {
                          setContracts(prev => prev.map(c => c._id === ct._id ? { ...c, tallySynced: true } : c));
                          toast.success(`${ct.contractNo} synced to Tally`);
                        }} className="text-xs bg-blue-50 text-blue-700 hover:bg-blue-100 px-2 py-1 rounded-md">
                          Sync
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
