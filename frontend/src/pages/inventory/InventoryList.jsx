import { useEffect, useState, useRef, useMemo } from 'react';
import {
  ExclamationTriangleIcon, ArrowPathIcon, QrCodeIcon,
  BuildingOfficeIcon, ArrowDownTrayIcon, CubeIcon,
  AdjustmentsHorizontalIcon, MapPinIcon,
  CheckCircleIcon, XMarkIcon, PlusIcon
} from '@heroicons/react/24/outline';
import StatCard from '../../components/StatCard';
import {
  handleVinculumSync, inventoryService,
  selectMetrics, selectLowStockItems, applyFilters, computeAgeing,
  MOCK_WAREHOUSES
} from '../../services/inventoryService';
import toast from 'react-hot-toast';

const TABS = ['stock', 'picking', 'ageing', 'defective', 'alerts'];

// ── Export to Excel (CSV) ─────────────────────────────────────────────────────
function exportToCSV(data) {
  const headers = ['Item', 'SKU', 'Warehouse', 'Pincode', 'Godown', 'Location', 'Batch', 'Available', 'Reserved', 'Status'];
  const rows = data.map(r => [
    r.item?.name, r.item?.sku, r.warehouse?.name, r.warehouse?.pincode,
    r.warehouse?.godownName,
    r.location ? `${r.location.zone}/${r.location.aisle}/${r.location.rack}/${r.location.bin}` : '',
    r.batchNumber, r.availableQty, r.reservedQty, r.status
  ]);
  const csv = [headers, ...rows].map(r => r.map(v => `"${v ?? ''}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = 'inventory_export.csv'; a.click();
  URL.revokeObjectURL(url);
  toast.success('Exported to CSV');
}

// ── Status Badge ──────────────────────────────────────────────────────────────
function StatusBadge({ status, isLow }) {
  if (isLow && status === 'available') {
    return <span className="badge bg-orange-100 text-orange-700 font-semibold">Low Stock</span>;
  }
  const map = {
    available: 'bg-green-100 text-green-700',
    defective: 'bg-red-100 text-red-700',
    reserved: 'bg-blue-100 text-blue-700',
    quarantine: 'bg-yellow-100 text-yellow-700',
  };
  return <span className={`badge font-semibold ${map[status] || 'bg-gray-100 text-gray-600'}`}>{status}</span>;
}

// ── Location Breadcrumb Modal ─────────────────────────────────────────────────
function LocationModal({ item, onClose }) {
  if (!item) return null;
  const loc = item.location || {};
  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-800">Storage Location</h3>
          <button onClick={onClose}><XMarkIcon className="w-5 h-5 text-gray-400" /></button>
        </div>
        <p className="text-sm text-gray-500 mb-4">{item.item?.name} · <span className="font-mono">{item.item?.sku}</span></p>
        <div className="flex items-center gap-2 text-sm flex-wrap">
          {[['Warehouse', item.warehouse?.name], ['Zone', loc.zone], ['Aisle', loc.aisle], ['Rack', loc.rack], ['Bin', loc.bin]].map(([label, val], i, arr) => (
            <span key={label} className="flex items-center gap-2">
              <span className="bg-blue-50 border border-blue-200 text-blue-700 rounded-lg px-3 py-1.5 text-xs font-medium">
                <span className="text-gray-400 text-xs block">{label}</span>
                {val || '—'}
              </span>
              {i < arr.length - 1 && <span className="text-gray-300">›</span>}
            </span>
          ))}
        </div>
        <div className="mt-4 p-3 bg-gray-50 rounded-lg text-xs text-gray-500">
          <MapPinIcon className="w-3 h-3 inline mr-1" />
          {item.warehouse?.name} · {item.warehouse?.pincode} · {item.warehouse?.godownName}
        </div>
      </div>
    </div>
  );
}

// ── Stock Adjustment Modal ────────────────────────────────────────────────────
function AdjustModal({ item, warehouses, onClose, onSave }) {
  const [mode, setMode] = useState('adjust'); // 'adjust' | 'transfer'
  const [delta, setDelta] = useState(0);
  const [reason, setReason] = useState('');
  const [targetWH, setTargetWH] = useState('');

  const handleSave = () => {
    if (mode === 'adjust') {
      if (!delta || !reason) return toast.error('Fill all fields');
      onSave({ mode, delta: parseInt(delta), reason });
    } else {
      if (!delta || !targetWH) return toast.error('Fill all fields');
      onSave({ mode, delta: parseInt(delta), targetWH });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-800">Stock Adjustment</h3>
          <button onClick={onClose}><XMarkIcon className="w-5 h-5 text-gray-400" /></button>
        </div>
        <p className="text-sm text-gray-500 mb-4">{item.item?.name} · Current: {item.availableQty}</p>

        <div className="flex gap-2 mb-4">
          {[['adjust', 'Adjust Qty'], ['transfer', 'Transfer']].map(([m, l]) => (
            <button key={m} onClick={() => setMode(m)}
              className={`flex-1 py-2 text-sm font-medium rounded-lg ${mode === m ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'}`}>
              {l}
            </button>
          ))}
        </div>

        {mode === 'adjust' ? (
          <>
            <div className="mb-3">
              <label className="block text-xs font-medium text-gray-600 mb-1">Quantity Change</label>
              <input type="number" className="input" placeholder="+10 or -5" value={delta} onChange={e => setDelta(e.target.value)} />
            </div>
            <div className="mb-4">
              <label className="block text-xs font-medium text-gray-600 mb-1">Reason</label>
              <input className="input" placeholder="e.g. Wastage, Rejection" value={reason} onChange={e => setReason(e.target.value)} />
            </div>
          </>
        ) : (
          <>
            <div className="mb-3">
              <label className="block text-xs font-medium text-gray-600 mb-1">Transfer Quantity</label>
              <input type="number" className="input" placeholder="e.g. 50" value={delta} onChange={e => setDelta(e.target.value)} />
            </div>
            <div className="mb-4">
              <label className="block text-xs font-medium text-gray-600 mb-1">To Warehouse</label>
              <select className="input" value={targetWH} onChange={e => setTargetWH(e.target.value)}>
                <option value="">Select...</option>
                {warehouses.filter(w => w._id !== item.warehouse?._id).map(w => (
                  <option key={w._id} value={w._id}>{w.name}</option>
                ))}
              </select>
            </div>
          </>
        )}

        <div className="flex gap-2">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button onClick={handleSave} className="btn-primary flex-1">Save & Sync to Tally</button>
        </div>
      </div>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function InventoryList() {
  const [tab, setTab] = useState('stock');
  const [allStock, setAllStock] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [syncing, setSyncing] = useState(false);
  const [filterPincode, setFilterPincode] = useState('');
  const [filterWarehouse, setFilterWarehouse] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [adjustItem, setAdjustItem] = useState(null);
  const [locationItem, setLocationItem] = useState(null);
  const [barcodeInput, setBarcodeInput] = useState('');
  const [pickList, setPickList] = useState([]);
  const barcodeRef = useRef(null);

  const stock = useMemo(
    () => applyFilters(allStock, { pincode: filterPincode, warehouseId: filterWarehouse, status: filterStatus }),
    [allStock, filterPincode, filterWarehouse, filterStatus]
  );
  const metrics = useMemo(() => selectMetrics(allStock, warehouses), [allStock, warehouses]);
  const lowStockItems = useMemo(() => selectLowStockItems(allStock), [allStock]);
  const ageingData = useMemo(() => computeAgeing(allStock), [allStock]);

  useEffect(() => {
    handleVinculumSync().then(r => { setAllStock(r.data); setWarehouses(r.warehouses); }).catch(() => {
      inventoryService.getStock().then(setAllStock).catch(() => {});
      inventoryService.getWarehouses().then(setWarehouses).catch(() => setWarehouses(MOCK_WAREHOUSES));
    });
  }, []);

  useEffect(() => {
    if (tab === 'picking') {
      setPickList(allStock.filter(s => s.status === 'available').map(s => ({ ...s, picked: false })));
      setTimeout(() => barcodeRef.current?.focus(), 100);
    }
  }, [tab, allStock]);

  const handleSync = async () => {
    setSyncing(true);
    try {
      const result = await handleVinculumSync();
      setAllStock(result.data); setWarehouses(result.warehouses);
      toast.success(`VI Sync complete — ${result.synced} SKUs loaded.`);
    } catch (err) { toast.error('Sync failed: ' + (err.message || 'Unknown error')); }
    finally { setSyncing(false); }
  };

  const handleAdjustSave = ({ mode, delta, reason, targetWH }) => {
    setAllStock(prev => prev.map(s => {
      if (s._id !== adjustItem._id) return s;
      const newQty = Math.max(0, s.availableQty + delta);
      return { ...s, availableQty: newQty, _tallyPending: true };
    }));
    if (mode === 'adjust') toast.success(`Stock adjusted by ${delta > 0 ? '+' : ''}${delta}. Pending Tally sync.`);
    else toast.success(`Transfer of ${delta} units initiated. Pending Tally sync.`);
  };

  const handleMarkDefective = (id) => {
    const reason = prompt('Enter defect reason:');
    if (!reason) return;
    setAllStock(prev => prev.map(s => s._id === id ? { ...s, isDefective: true, status: 'defective', defectReason: reason } : s));
    toast.success('Marked as defective');
  };

  const handleBarcodeSubmit = (e) => {
    e.preventDefault();
    const match = pickList.find(p => p.batchNumber === barcodeInput || p.item?.sku === barcodeInput || p.barcode === barcodeInput);
    if (match) {
      setPickList(prev => prev.map(p => p._id === match._id ? { ...p, picked: true } : p));
      toast.success(`Picked: ${match.item?.name}`);
    } else { toast.error('No match found'); }
    setBarcodeInput(''); barcodeRef.current?.focus();
  };

  const isLow = (row) => !row.isDefective && row.availableQty <= (row.item?.minStockLevel || 0);

  const stockColumns = [
    { key: 'item', label: 'Item', render: r => (
      <div>
        <p className="font-medium text-sm">{r.item?.name}</p>
        {r._tallyPending && <span className="text-xs text-orange-500">⏳ Tally Sync Pending</span>}
      </div>
    )},
    { key: 'sku', label: 'SKU', render: r => <span className="font-mono text-xs">{r.item?.sku}</span> },
    { key: 'warehouse', label: 'Warehouse', render: r => r.warehouse?.name },
    { key: 'pincode', label: 'Pincode', render: r => r.warehouse?.pincode || '—' },
    { key: 'godown', label: 'Godown', render: r => r.warehouse?.godownName || '—' },
    { key: 'location', label: 'Location', render: r => r.location ? (
      <button onClick={() => setLocationItem(r)}
        className="font-mono text-xs text-blue-600 hover:underline hover:text-blue-800 transition-colors">
        {r.location.zone}/{r.location.aisle}/{r.location.rack}/{r.location.bin}
      </button>
    ) : '—' },
    { key: 'batchNumber', label: 'Batch' },
    { key: 'availableQty', label: 'Available', render: r => (
      <span className={`font-semibold flex items-center gap-1 ${isLow(r) ? 'text-red-600' : 'text-gray-800'}`}>
        {isLow(r) && <ExclamationTriangleIcon className="w-3.5 h-3.5" />}
        {r.availableQty}
      </span>
    )},
    { key: 'reservedQty', label: 'Reserved' },
    { key: 'status', label: 'Status', render: r => <StatusBadge status={r.status} isLow={isLow(r)} /> },
    { key: 'actions', label: 'Actions', render: r => (
      <div className="flex gap-2">
        <button onClick={() => setAdjustItem(r)}
          className="flex items-center gap-1 text-xs bg-blue-50 text-blue-700 hover:bg-blue-100 px-2 py-1 rounded-md transition-colors">
          <AdjustmentsHorizontalIcon className="w-3 h-3" /> Adjust
        </button>
        {!r.isDefective && (
          <button onClick={() => handleMarkDefective(r._id)}
            className="text-xs bg-red-50 text-red-600 hover:bg-red-100 px-2 py-1 rounded-md transition-colors">
            Defective
          </button>
        )}
      </div>
    )},
  ];

  const pickedCount = pickList.filter(p => p.picked).length;

  return (
    <div className="space-y-4">
      {adjustItem && <AdjustModal item={adjustItem} warehouses={warehouses} onClose={() => setAdjustItem(null)} onSave={handleAdjustSave} />}
      {locationItem && <LocationModal item={locationItem} onClose={() => setLocationItem(null)} />}

      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-800">Inventory & Warehouse</h2>
        <div className="flex gap-2">
          <button onClick={() => exportToCSV(stock)} className="btn-secondary flex items-center gap-2">
            <ArrowDownTrayIcon className="w-4 h-4" /> Export
          </button>
          <button onClick={handleSync} disabled={syncing} className="btn-secondary flex items-center gap-2">
            <ArrowPathIcon className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
            {syncing ? 'Syncing...' : 'VI Sync'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total SKUs" value={metrics.totalSkus} icon={CubeIcon} color="blue" />
        <StatCard title="Warehouses" value={metrics.totalWarehouses} icon={BuildingOfficeIcon} color="green" />
        <StatCard title="Low Stock Alerts" value={metrics.lowStockAlerts} icon={ExclamationTriangleIcon} color="orange" />
        <StatCard title="Defective Items" value={metrics.defectiveItems} icon={ExclamationTriangleIcon} color="purple" />
      </div>

      <div className="flex gap-2 flex-wrap">
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors capitalize ${tab === t ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border border-gray-200'}`}>
            {t === 'picking' ? 'Pick/Pack' : t}
          </button>
        ))}
      </div>

      {tab === 'stock' && (
        <div className="space-y-3">
          <div className="flex gap-3 flex-wrap">
            <input className="input w-40" placeholder="Filter by Pincode" value={filterPincode} onChange={e => setFilterPincode(e.target.value)} />
            <select className="input w-48" value={filterWarehouse} onChange={e => setFilterWarehouse(e.target.value)}>
              <option value="">All Warehouses</option>
              {warehouses.map(w => <option key={w._id} value={w._id}>{w.name}</option>)}
            </select>
            <select className="input w-40" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
              <option value="">All Status</option>
              {['available', 'defective', 'reserved', 'quarantine'].map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  {stockColumns.map(col => (
                    <th key={col.key} className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{col.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {stock.length === 0 ? (
                  <tr><td colSpan={stockColumns.length} className="text-center py-8 text-gray-400">Loading inventory...</td></tr>
                ) : stock.map((row, i) => (
                  <tr key={row._id || i} className={`hover:bg-gray-50 transition-colors ${isLow(row) ? 'bg-red-50/30' : ''}`}>
                    {stockColumns.map(col => (
                      <td key={col.key} className="py-3 px-4 text-gray-700 whitespace-nowrap">
                        {col.render ? col.render(row) : row[col.key]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'picking' && (
        <div className="space-y-4">
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <QrCodeIcon className="w-5 h-5 text-blue-600" />
                <h3 className="text-sm font-semibold">Digital Picklist — Packing Workflow</h3>
              </div>
              <div className="flex items-center gap-3">
                <span className="badge bg-blue-100 text-blue-700">{pickList.filter(p => p.picked).length}/{pickList.length} picked</span>
                <span className="badge bg-green-100 text-green-700">{pickList.filter(p => p.packed).length}/{pickList.length} packed</span>
              </div>
            </div>
            <form onSubmit={handleBarcodeSubmit} className="flex gap-3 mb-4">
              <input ref={barcodeRef} className="input flex-1" placeholder="Scan Barcode — enter SKU / Batch / Barcode..." value={barcodeInput} onChange={e => setBarcodeInput(e.target.value)} autoFocus />
              <button type="submit" className="btn-primary">Confirm Scan</button>
            </form>
            {pickList.filter(p => p.picked).length === pickList.length && pickList.length > 0 && (
              <div className="mb-3 p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700 flex items-center gap-2">
                <CheckCircleIcon className="w-4 h-4" /> All items picked. Ready to pack.
              </div>
            )}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-gray-200">
                  {['Item','SKU','Batch','Location','Qty','Picked','Packed'].map(h => (
                    <th key={h} className="text-left py-2 px-3 text-xs font-semibold text-gray-500 uppercase">{h}</th>
                  ))}
                </tr></thead>
                <tbody className="divide-y divide-gray-100">
                  {pickList.map((p, i) => (
                    <tr key={p._id || i} className={`transition-colors ${p.packed ? 'bg-green-50' : p.picked ? 'bg-blue-50' : 'hover:bg-gray-50'}`}>
                      <td className="py-2 px-3">
                        <p className={`font-medium text-sm ${p.packed ? 'line-through text-gray-400' : 'text-gray-800'}`}>{p.item?.name}</p>
                      </td>
                      <td className="py-2 px-3 font-mono text-xs">{p.item?.sku}</td>
                      <td className="py-2 px-3 font-mono text-xs">{p.batchNumber || '—'}</td>
                      <td className="py-2 px-3 font-mono text-xs text-blue-600">
                        {p.location ? `${p.location.zone}/${p.location.aisle}/${p.location.rack}/${p.location.bin}` : '—'}
                      </td>
                      <td className="py-2 px-3 font-semibold">{p.availableQty}</td>
                      <td className="py-2 px-3">
                        <button onClick={() => setPickList(prev => prev.map(x => x._id === p._id ? { ...x, picked: !x.picked, packed: !x.picked ? x.packed : false } : x))}
                          className={`w-6 h-6 rounded border-2 flex items-center justify-center transition-colors ${p.picked ? 'bg-blue-500 border-blue-500' : 'border-gray-300 hover:border-blue-400'}`}>
                          {p.picked && <CheckCircleIcon className="w-4 h-4 text-white" />}
                        </button>
                      </td>
                      <td className="py-2 px-3">
                        <button
                          disabled={!p.picked}
                          onClick={() => setPickList(prev => prev.map(x => x._id === p._id ? { ...x, packed: !x.packed } : x))}
                          className={`w-6 h-6 rounded border-2 flex items-center justify-center transition-colors ${p.packed ? 'bg-green-500 border-green-500' : p.picked ? 'border-gray-300 hover:border-green-400' : 'border-gray-200 opacity-40 cursor-not-allowed'}`}>
                          {p.packed && <CheckCircleIcon className="w-4 h-4 text-white" />}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'ageing' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <h3 className="text-sm font-semibold text-gray-800">Stock Ageing Report</h3>
            <span className="badge bg-red-100 text-red-700">{ageingData.filter(a => a.ageGroup === '90+').length} slow moving</span>
            <span className="badge bg-orange-100 text-orange-700">{ageingData.filter(a => a.ageGroup === '60-90').length} warning</span>
          </div>
          {[
            { group: '90+', label: '90+ Days — Old Stock (Slow Moving)', bg: 'bg-red-50', border: 'border-red-200', badge: 'bg-red-100 text-red-700' },
            { group: '60-90', label: '60–90 Days — Ageing', bg: 'bg-orange-50', border: 'border-orange-200', badge: 'bg-orange-100 text-orange-700' },
            { group: '30-60', label: '30–60 Days — Normal', bg: 'bg-yellow-50', border: 'border-yellow-200', badge: 'bg-yellow-100 text-yellow-700' },
            { group: '0-30', label: '0–30 Days — Fresh', bg: 'bg-green-50', border: 'border-green-200', badge: 'bg-green-100 text-green-700' },
          ].map(({ group, label, bg, border, badge }) => {
            const items = ageingData.filter(a => a.ageGroup === group);
            if (items.length === 0) return null;
            return (
              <div key={group} className={`rounded-xl border ${border} ${bg} overflow-hidden`}>
                <div className="flex items-center justify-between px-4 py-2 border-b border-inherit">
                  <p className="text-xs font-semibold text-gray-700">{label}</p>
                  <span className={`badge ${badge}`}>{items.length} items</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="border-b border-inherit">
                      {['Item','SKU','Warehouse','Batch','Qty','Inward Date','Days in Stock','Status','Actions'].map(h => (
                        <th key={h} className="text-left py-2 px-3 text-xs font-semibold text-gray-500 uppercase whitespace-nowrap">{h}</th>
                      ))}
                    </tr></thead>
                    <tbody className="divide-y divide-white/60">
                      {items.map((row, i) => (
                        <tr key={i} className="hover:bg-white/50 transition-colors">
                          <td className="py-2 px-3 font-medium">{row.item?.name}</td>
                          <td className="py-2 px-3 font-mono text-xs">{row.item?.sku}</td>
                          <td className="py-2 px-3 text-xs">{row.warehouse?.name}</td>
                          <td className="py-2 px-3 font-mono text-xs">{row.batchNumber}</td>
                          <td className="py-2 px-3 font-semibold">{row.availableQty}</td>
                          <td className="py-2 px-3 text-xs">{row.inwardDate ? new Date(row.inwardDate).toLocaleDateString() : '—'}</td>
                          <td className="py-2 px-3">
                            <span className={`font-bold ${row.ageDays > 90 ? 'text-red-600' : row.ageDays > 60 ? 'text-orange-600' : 'text-gray-700'}`}>
                              {row.ageDays} days
                            </span>
                            {row.isSlowMoving && <span className="ml-2 badge bg-red-100 text-red-700 text-xs">Old Stock</span>}
                          </td>
                          <td className="py-2 px-3">
                            <span className={`badge ${row.ageCategory === 'critical' ? 'bg-red-100 text-red-700' : row.ageCategory === 'warning' ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>
                              {row.ageCategory}
                            </span>
                          </td>
                          <td className="py-2 px-3">
                            {row.isSlowMoving && (
                              <div className="flex gap-1">
                                <button onClick={() => toast.success(`${row.item?.name} marked for clearance`)}
                                  className="text-xs bg-red-50 text-red-700 hover:bg-red-100 px-2 py-1 rounded-md whitespace-nowrap">
                                  Mark Clearance
                                </button>
                                <button onClick={() => toast.success(`Quality check initiated for ${row.item?.name}`)}
                                  className="text-xs bg-orange-50 text-orange-700 hover:bg-orange-100 px-2 py-1 rounded-md whitespace-nowrap">
                                  Check Quality
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'defective' && (
        <div className="card">
          <h3 className="text-sm font-semibold mb-4">Defective Stock Management</h3>
          <table className="w-full text-sm">
            <thead><tr className="border-b border-gray-200">
              {['Item','SKU','Warehouse','Batch','Qty','Reason','Actions'].map(h => (
                <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">{h}</th>
              ))}
            </tr></thead>
            <tbody className="divide-y divide-gray-100">
              {allStock.filter(s => s.isDefective || s.status === 'defective').map((r, i) => (
                <tr key={i} className="hover:bg-gray-50 bg-red-50/20">
                  <td className="py-3 px-4 font-medium">{r.item?.name}</td>
                  <td className="py-3 px-4 font-mono text-xs">{r.item?.sku}</td>
                  <td className="py-3 px-4">{r.warehouse?.name}</td>
                  <td className="py-3 px-4 font-mono text-xs">{r.batchNumber}</td>
                  <td className="py-3 px-4 font-semibold text-red-600">{r.quantity}</td>
                  <td className="py-3 px-4 text-red-600 text-xs">{r.defectReason || '—'}</td>
                  <td className="py-3 px-4">
                    <div className="flex gap-2">
                      <button onClick={() => {
                        setAllStock(prev => prev.filter(s => s._id !== r._id));
                        toast.success(`${r.item?.name} moved to scrap`);
                      }} className="text-xs bg-red-50 text-red-700 hover:bg-red-100 px-2 py-1 rounded-md whitespace-nowrap">
                        Move to Scrap
                      </button>
                      <button onClick={() => toast.success(`Return initiated for ${r.item?.name} → ${r.item?.preferredVendor || 'vendor'}`)}
                        className="text-xs bg-orange-50 text-orange-700 hover:bg-orange-100 px-2 py-1 rounded-md whitespace-nowrap">
                        Return to Vendor
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {allStock.filter(s => s.isDefective || s.status === 'defective').length === 0 && (
                <tr><td colSpan={7} className="text-center py-8 text-gray-400">No defective items.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'alerts' && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold">Minimum Stock Alerts & Auto Reorder</h3>
            {lowStockItems.length > 0 && (
              <button onClick={() => {
                lowStockItems.forEach(e => toast.success(`PO: ${e.reorderQty} × ${e.item?.name} → ${e.preferredVendor}`));
                toast.success('All alerts synced to TallyPrime');
              }} className="btn-primary flex items-center gap-2 text-xs py-1.5">
                <ArrowPathIcon className="w-3.5 h-3.5" /> Sync All to Tally
              </button>
            )}
          </div>
          {lowStockItems.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">{allStock.length === 0 ? 'Loading...' : 'All stock levels are healthy.'}</p>
          ) : (
            <div className="space-y-3">
              {lowStockItems.map((entry, i) => (
                <div key={i} className="flex items-center gap-4 p-4 bg-orange-50 rounded-lg border border-orange-200">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-semibold text-sm text-gray-800">{entry.item?.name}</p>
                      <span className="badge bg-red-100 text-red-700">Alert</span>
                    </div>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-gray-600">
                      <span>SKU: <span className="font-mono font-semibold">{entry.item?.sku}</span></span>
                      <span>Warehouse: <span className="font-medium">{entry.warehouse?.name}</span></span>
                      <span>Min Threshold: <span className="font-semibold">{entry.minThreshold}</span></span>
                      <span>Vendor: <span className="font-medium text-blue-700">{entry.preferredVendor}</span></span>
                    </div>
                  </div>
                  <div className="text-center px-4 border-l border-orange-300">
                    <p className="text-xs text-gray-500 mb-1">Current Stock</p>
                    <p className="text-2xl font-bold text-red-600">{entry.currentStock}</p>
                  </div>
                  <div className="flex flex-col gap-2">
                    <button onClick={() => toast.success(`PO generated: ${entry.reorderQty} units of ${entry.item?.name} from ${entry.preferredVendor}`)}
                      className="btn-primary text-xs py-1.5 px-3 flex items-center gap-1 whitespace-nowrap">
                      <PlusIcon className="w-3 h-3" /> Generate PO
                    </button>
                    <button onClick={() => toast.success(`${entry.item?.name} alert synced to TallyPrime`)}
                      className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1 whitespace-nowrap">
                      <ArrowPathIcon className="w-3 h-3" /> Sync Tally
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
