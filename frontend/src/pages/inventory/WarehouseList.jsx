import { useEffect, useState, useMemo } from 'react';
import {
  PlusIcon, BuildingOfficeIcon, MapPinIcon, ChevronDownIcon,
  ChevronRightIcon, CubeIcon, TrashIcon, PencilIcon
} from '@heroicons/react/24/outline';
import StatCard from '../../components/StatCard';
import { inventoryService, MOCK_WAREHOUSES } from '../../services/inventoryService';
import toast from 'react-hot-toast';

// Mock location data per warehouse
const MOCK_LOCATIONS = {
  'w1': [
    { zone: 'Z1', aisle: 'A1', rack: 'R1', bin: 'B1', label: 'Raw Materials' },
    { zone: 'Z1', aisle: 'A2', rack: 'R2', bin: 'B3', label: 'Semi-Finished' },
    { zone: 'Z2', aisle: 'A1', rack: 'R1', bin: 'B1', label: 'Finished Goods' },
    { zone: 'Z2', aisle: 'A3', rack: 'R4', bin: 'B2', label: 'Defective Hold' },
  ],
  'w2': [
    { zone: 'Z1', aisle: 'A1', rack: 'R1', bin: 'B1', label: 'Bulk Storage' },
    { zone: 'Z1', aisle: 'A2', rack: 'R2', bin: 'B1', label: 'Dispatch Ready' },
  ],
  'w3': [
    { zone: 'Z1', aisle: 'A1', rack: 'R1', bin: 'B1', label: 'Spare Parts' },
    { zone: 'Z1', aisle: 'A1', rack: 'R2', bin: 'B2', label: 'Tools & Assets' },
  ],
};

const emptyForm = { name: '', code: '', pincode: '', godownId: '', godownName: '', address: '', managerName: '' };
const emptyLoc = { zone: '', aisle: '', rack: '', bin: '', label: '' };

export default function WarehouseList() {
  const [warehouses, setWarehouses] = useState([]);
  const [locations, setLocations] = useState(MOCK_LOCATIONS);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [expanded, setExpanded] = useState(null);
  const [showLocForm, setShowLocForm] = useState(null); // warehouse _id
  const [locForm, setLocForm] = useState(emptyLoc);
  const [search, setSearch] = useState('');
  const [filterPincode, setFilterPincode] = useState('');

  useEffect(() => {
    inventoryService.getWarehouses()
      .then(data => setWarehouses(data.length ? data : MOCK_WAREHOUSES))
      .catch(() => setWarehouses(MOCK_WAREHOUSES));
  }, []);

  const filtered = useMemo(() => warehouses.filter(w => {
    const q = search.toLowerCase();
    const matchSearch = !q || w.name.toLowerCase().includes(q) || w.code?.toLowerCase().includes(q) || w.godownName?.toLowerCase().includes(q);
    const matchPin = !filterPincode || w.pincode === filterPincode;
    return matchSearch && matchPin;
  }), [warehouses, search, filterPincode]);

  const uniquePincodes = useMemo(() => [...new Set(warehouses.map(w => w.pincode).filter(Boolean))], [warehouses]);
  const totalLocations = useMemo(() => Object.values(locations).reduce((a, b) => a + b.length, 0), [locations]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const wh = await inventoryService.createWarehouse(form);
      setWarehouses(prev => [wh, ...prev]);
      setShowForm(false);
      setForm(emptyForm);
      toast.success('Warehouse created');
    } catch {
      // fallback: add locally with mock id
      const mock = { ...form, _id: `wh_${Date.now()}`, isActive: true };
      setWarehouses(prev => [mock, ...prev]);
      setShowForm(false);
      setForm(emptyForm);
      toast.success('Warehouse added');
    }
  };

  const handleAddLocation = (whId) => {
    if (!locForm.zone || !locForm.aisle || !locForm.rack || !locForm.bin) {
      toast.error('Fill all location fields');
      return;
    }
    setLocations(prev => ({ ...prev, [whId]: [...(prev[whId] || []), { ...locForm }] }));
    setLocForm(emptyLoc);
    setShowLocForm(null);
    toast.success('Location added');
  };

  const handleRemoveLocation = (whId, idx) => {
    setLocations(prev => ({ ...prev, [whId]: prev[whId].filter((_, i) => i !== idx) }));
  };

  const toggleExpand = (id) => setExpanded(prev => prev === id ? null : id);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Warehouse Management</h2>
          <p className="text-xs text-gray-500 mt-0.5">Multi-warehouse · Pincode-wise · Godown-wise · Location Mapping</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={() => setShowForm(!showForm)}>
          <PlusIcon className="w-4 h-4" /> Add Warehouse
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Warehouses" value={warehouses.length} icon={BuildingOfficeIcon} color="blue" />
        <StatCard title="Active" value={warehouses.filter(w => w.isActive).length} icon={BuildingOfficeIcon} color="green" />
        <StatCard title="Pincodes Covered" value={uniquePincodes.length} icon={MapPinIcon} color="orange" />
        <StatCard title="Storage Locations" value={totalLocations} icon={CubeIcon} color="purple" />
      </div>

      {/* Add Warehouse Form */}
      {showForm && (
        <div className="card">
          <h3 className="text-sm font-semibold mb-4">New Warehouse</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
            {[
              ['name', 'Warehouse Name', true],
              ['code', 'Warehouse Code', true],
              ['pincode', 'Pincode', false],
              ['godownId', 'Godown ID', false],
              ['godownName', 'Godown Name', false],
              ['address', 'Address', false],
              ['managerName', 'Manager Name', false],
            ].map(([field, label, required]) => (
              <div key={field}>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  {label}{required && <span className="text-red-500 ml-0.5">*</span>}
                </label>
                <input
                  className="input"
                  required={required}
                  value={form[field]}
                  onChange={e => setForm({ ...form, [field]: e.target.value })}
                />
              </div>
            ))}
            <div className="col-span-2 flex gap-2 justify-end">
              <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" className="btn-primary">Save Warehouse</button>
            </div>
          </form>
        </div>
      )}

      {/* Search & Filter */}
      <div className="flex gap-3 flex-wrap">
        <input
          className="input w-56"
          placeholder="Search by name, code, godown..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select className="input w-44" value={filterPincode} onChange={e => setFilterPincode(e.target.value)}>
          <option value="">All Pincodes</option>
          {uniquePincodes.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>

      {/* Warehouse Cards */}
      <div className="space-y-3">
        {filtered.length === 0 && (
          <div className="card text-center text-sm text-gray-400 py-8">No warehouses found.</div>
        )}
        {filtered.map(wh => {
          const whLocations = locations[wh._id] || [];
          const isExpanded = expanded === wh._id;
          const zones = [...new Set(whLocations.map(l => l.zone))];

          return (
            <div key={wh._id} className="card p-0 overflow-hidden">
              {/* Warehouse Header Row */}
              <div
                className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => toggleExpand(wh._id)}
              >
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-blue-50 rounded-lg">
                    <BuildingOfficeIcon className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-gray-800">{wh.name}</p>
                      <span className="text-xs font-mono bg-gray-100 text-gray-600 px-2 py-0.5 rounded">{wh.code}</span>
                      <span className={`badge ${wh.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {wh.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 mt-1 text-xs text-gray-500">
                      <span className="flex items-center gap-1"><MapPinIcon className="w-3 h-3" />{wh.pincode || '—'}</span>
                      <span>Godown: {wh.godownName || '—'} {wh.godownId ? `(${wh.godownId})` : ''}</span>
                      <span>{wh.address || '—'}</span>
                      <span className="text-blue-600">{whLocations.length} locations</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={e => { e.stopPropagation(); setShowLocForm(showLocForm === wh._id ? null : wh._id); }}
                    className="btn-secondary text-xs py-1 px-2 flex items-center gap-1"
                  >
                    <PlusIcon className="w-3 h-3" /> Add Location
                  </button>
                  {isExpanded
                    ? <ChevronDownIcon className="w-4 h-4 text-gray-400" />
                    : <ChevronRightIcon className="w-4 h-4 text-gray-400" />
                  }
                </div>
              </div>

              {/* Add Location Form */}
              {showLocForm === wh._id && (
                <div className="px-4 pb-4 border-t border-gray-100 bg-gray-50">
                  <p className="text-xs font-semibold text-gray-600 mt-3 mb-2">New Storage Location</p>
                  <div className="flex gap-2 flex-wrap items-end">
                    {[['zone','Zone'],['aisle','Aisle'],['rack','Rack'],['bin','Bin'],['label','Label']].map(([f, l]) => (
                      <div key={f}>
                        <label className="block text-xs text-gray-500 mb-1">{l}</label>
                        <input
                          className="input w-24"
                          placeholder={l}
                          value={locForm[f]}
                          onChange={e => setLocForm({ ...locForm, [f]: e.target.value })}
                        />
                      </div>
                    ))}
                    <button
                      onClick={() => handleAddLocation(wh._id)}
                      className="btn-primary text-xs py-2 px-3"
                    >Save</button>
                    <button
                      onClick={() => setShowLocForm(null)}
                      className="btn-secondary text-xs py-2 px-3"
                    >Cancel</button>
                  </div>
                </div>
              )}

              {/* Expanded: Location Map */}
              {isExpanded && (
                <div className="border-t border-gray-100 p-4">
                  {whLocations.length === 0 ? (
                    <p className="text-sm text-gray-400">No storage locations defined. Click "Add Location" to map Zone → Aisle → Rack → Bin.</p>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Internal Storage Map</p>
                      {zones.map(zone => (
                        <div key={zone} className="bg-gray-50 rounded-lg p-3">
                          <p className="text-xs font-bold text-blue-700 mb-2">Zone {zone}</p>
                          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                            {whLocations.filter(l => l.zone === zone).map((loc, idx) => (
                              <div key={idx} className="bg-white border border-gray-200 rounded-lg p-2 relative group">
                                <p className="text-xs font-semibold text-gray-700">{loc.label || 'Storage'}</p>
                                <p className="text-xs text-gray-500 font-mono mt-0.5">
                                  {loc.zone} / {loc.aisle} / {loc.rack} / {loc.bin}
                                </p>
                                <button
                                  onClick={() => handleRemoveLocation(wh._id, whLocations.indexOf(loc))}
                                  className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-600 transition-opacity"
                                >
                                  <TrashIcon className="w-3 h-3" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
