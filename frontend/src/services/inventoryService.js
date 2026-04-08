import api from './api';

// ─── Mock VI Connect data ────────────────────────────────────────────────────
export const MOCK_VI_DATA = [
  { _id: 'm1', item: { name: 'Steel Rod 10mm', sku: 'SKU-001', minStockLevel: 50, minThreshold: 50, preferredVendor: 'Tata Steel Suppliers', reorderQty: 200 }, warehouse: { _id: 'w1', name: 'Nayanadanahalli Main', code: 'WH-01', pincode: '560026', godownName: 'Godown A' }, location: { zone: 'Z1', aisle: 'A2', rack: 'R3', bin: 'B4' }, batchNumber: 'BATCH-2024-01', barcode: 'BC001', availableQty: 120, reservedQty: 20, quantity: 140, status: 'available', isDefective: false, inwardDate: new Date(Date.now() - 25 * 86400000), receivedDate: new Date(Date.now() - 25 * 86400000) },
  { _id: 'm2', item: { name: 'Copper Wire 2.5mm', sku: 'SKU-002', minStockLevel: 100, minThreshold: 100, preferredVendor: 'Havells Wire Co.', reorderQty: 300 }, warehouse: { _id: 'w1', name: 'Nayanadanahalli Main', code: 'WH-01', pincode: '560026', godownName: 'Godown A' }, location: { zone: 'Z1', aisle: 'A3', rack: 'R1', bin: 'B2' }, batchNumber: 'BATCH-2024-02', barcode: 'BC002', availableQty: 45, reservedQty: 10, quantity: 55, status: 'available', isDefective: false, inwardDate: new Date(Date.now() - 65 * 86400000), receivedDate: new Date(Date.now() - 65 * 86400000) },
  { _id: 'm3', item: { name: 'Aluminium Sheet 3mm', sku: 'SKU-003', minStockLevel: 30, minThreshold: 30, preferredVendor: 'Hindalco Metals', reorderQty: 100 }, warehouse: { _id: 'w2', name: 'Peenya Godown', code: 'WH-02', pincode: '560058', godownName: 'Godown B' }, location: { zone: 'Z2', aisle: 'A1', rack: 'R2', bin: 'B1' }, batchNumber: 'BATCH-2024-03', barcode: 'BC003', availableQty: 200, reservedQty: 0, quantity: 200, status: 'available', isDefective: false, inwardDate: new Date(Date.now() - 10 * 86400000), receivedDate: new Date(Date.now() - 10 * 86400000) },
  { _id: 'm4', item: { name: 'PVC Pipe 1 inch', sku: 'SKU-004', minStockLevel: 80, minThreshold: 80, preferredVendor: 'Supreme Industries', reorderQty: 250 }, warehouse: { _id: 'w2', name: 'Peenya Godown', code: 'WH-02', pincode: '560058', godownName: 'Godown B' }, location: { zone: 'Z2', aisle: 'A4', rack: 'R5', bin: 'B3' }, batchNumber: 'BATCH-2024-04', barcode: 'BC004', availableQty: 15, reservedQty: 5, quantity: 20, status: 'available', isDefective: false, inwardDate: new Date(Date.now() - 110 * 86400000), receivedDate: new Date(Date.now() - 110 * 86400000) },
  { _id: 'm5', item: { name: 'Rubber Gasket Set', sku: 'SKU-005', minStockLevel: 20, minThreshold: 20, preferredVendor: 'Fenner India', reorderQty: 100 }, warehouse: { _id: 'w3', name: 'Tumkur Road Store', code: 'WH-03', pincode: '560073', godownName: 'Godown C' }, location: { zone: 'Z3', aisle: 'A1', rack: 'R1', bin: 'B1' }, batchNumber: 'BATCH-2024-05', barcode: 'BC005', availableQty: 0, reservedQty: 0, quantity: 30, status: 'defective', isDefective: true, defectReason: 'Water damage', inwardDate: new Date(Date.now() - 55 * 86400000), receivedDate: new Date(Date.now() - 55 * 86400000) },
  { _id: 'm6', item: { name: 'Bolt M12 x 50', sku: 'SKU-006', minStockLevel: 200, minThreshold: 200, preferredVendor: 'Unbrako Fasteners', reorderQty: 1000 }, warehouse: { _id: 'w1', name: 'Nayanadanahalli Main', code: 'WH-01', pincode: '560026', godownName: 'Godown A' }, location: { zone: 'Z1', aisle: 'A5', rack: 'R2', bin: 'B6' }, batchNumber: 'BATCH-2024-06', barcode: 'BC006', availableQty: 850, reservedQty: 150, quantity: 1000, status: 'available', isDefective: false, inwardDate: new Date(Date.now() - 5 * 86400000), receivedDate: new Date(Date.now() - 5 * 86400000) },
  { _id: 'm7', item: { name: 'Bearing 6205', sku: 'SKU-007', minStockLevel: 15, minThreshold: 15, preferredVendor: 'SKF India Ltd', reorderQty: 50 }, warehouse: { _id: 'w3', name: 'Tumkur Road Store', code: 'WH-03', pincode: '560073', godownName: 'Godown C' }, location: { zone: 'Z3', aisle: 'A2', rack: 'R3', bin: 'B2' }, batchNumber: 'BATCH-2024-07', barcode: 'BC007', availableQty: 8, reservedQty: 2, quantity: 10, status: 'available', isDefective: false, inwardDate: new Date(Date.now() - 95 * 86400000), receivedDate: new Date(Date.now() - 95 * 86400000) },
  { _id: 'm8', item: { name: 'Motor 0.5HP', sku: 'SKU-008', minStockLevel: 5, minThreshold: 5, preferredVendor: 'Crompton Greaves', reorderQty: 20 }, warehouse: { _id: 'w2', name: 'Peenya Godown', code: 'WH-02', pincode: '560058', godownName: 'Godown B' }, location: { zone: 'Z2', aisle: 'A2', rack: 'R4', bin: 'B5' }, batchNumber: 'BATCH-2024-08', barcode: 'BC008', availableQty: 3, reservedQty: 1, quantity: 4, status: 'reserved', isDefective: false, inwardDate: new Date(Date.now() - 40 * 86400000), receivedDate: new Date(Date.now() - 40 * 86400000) },
];

export const MOCK_WAREHOUSES = [
  { _id: 'w1', name: 'Nayanadanahalli Main', code: 'WH-01', pincode: '560026', godownId: 'GD-01', godownName: 'Godown A', address: 'Nayanadanahalli, Bangalore', isActive: true },
  { _id: 'w2', name: 'Peenya Godown', code: 'WH-02', pincode: '560058', godownId: 'GD-02', godownName: 'Godown B', address: 'Peenya Industrial Area, Bangalore', isActive: true },
  { _id: 'w3', name: 'Tumkur Road Store', code: 'WH-03', pincode: '560073', godownId: 'GD-03', godownName: 'Godown C', address: 'Tumkur Road, Bangalore', isActive: true },
];

const LOW_STOCK_THRESHOLD = (item) => item.minStockLevel;

// ─── Derived selectors ───────────────────────────────────────────────────────
export function selectMetrics(stock, warehouses) {
  const uniqueSkus = new Set(stock.map(s => s.item?.sku)).size;
  const uniqueWarehouses = new Set(stock.map(s => s.warehouse?._id)).size || warehouses.length;
  const lowStockCount = stock.filter(s => !s.isDefective && s.availableQty <= LOW_STOCK_THRESHOLD(s.item || {})).length;
  const defectiveCount = stock.filter(s => s.isDefective || s.status === 'defective').length;
  return { totalSkus: uniqueSkus, totalWarehouses: uniqueWarehouses, lowStockAlerts: lowStockCount, defectiveItems: defectiveCount };
}

export function selectLowStockItems(stock) {
  return stock.filter(s => !s.isDefective && s.availableQty < (s.item?.minThreshold || s.item?.minStockLevel || 0))
    .map(s => ({
      item: s.item,
      currentStock: s.availableQty,
      minThreshold: s.item?.minThreshold || s.item?.minStockLevel || 0,
      preferredVendor: s.item?.preferredVendor || '—',
      reorderQty: s.item?.reorderQty || 0,
      warehouse: s.warehouse,
      _id: s._id,
    }));
}

export function applyFilters(stock, { pincode, warehouseId, status }) {
  return stock.filter(s => {
    if (pincode && s.warehouse?.pincode !== pincode) return false;
    if (warehouseId && s.warehouse?._id !== warehouseId) return false;
    if (status && s.status !== status) return false;
    return true;
  });
}

export function computeAgeing(stock) {
  const now = new Date();
  return stock
    .filter(s => !s.isDefective)
    .map(s => {
      const date = s.inwardDate || s.receivedDate;
      const days = date ? Math.floor((now - new Date(date)) / (1000 * 60 * 60 * 24)) : 0;
      const ageGroup = days > 90 ? '90+' : days > 60 ? '60-90' : days > 30 ? '30-60' : '0-30';
      const ageCategory = days > 90 ? 'critical' : days > 60 ? 'warning' : 'fresh';
      const isSlowMoving = days > 90;
      return { ...s, ageDays: days, ageGroup, ageCategory, isSlowMoving };
    })
    .sort((a, b) => b.ageDays - a.ageDays);
}

// ─── VI Connect sync (mock + real fallback) ──────────────────────────────────
export async function handleVinculumSync() {
  // Simulate network delay
  await new Promise(r => setTimeout(r, 800));
  // Return mock payload shaped like the real VI Connect response
  return {
    synced: MOCK_VI_DATA.length,
    syncedAt: new Date().toISOString(),
    data: MOCK_VI_DATA,
    warehouses: MOCK_WAREHOUSES,
  };
}

// ─── Real API service (used when backend is live) ────────────────────────────
export const inventoryService = {
  getStock: (params = {}) => api.get('/inventory', { params }).then(r => r.data),
  getLowStock: () => api.get('/inventory/low-stock').then(r => r.data),
  getAgeing: () => api.get('/inventory/ageing').then(r => r.data),
  adjustStock: (data) => api.post('/inventory/adjust', data).then(r => r.data),
  markDefective: (id, defectReason) => api.patch(`/inventory/${id}/defective`, { defectReason }).then(r => r.data),
  getWarehouses: (params = {}) => api.get('/inventory/warehouses', { params }).then(r => r.data),
  createWarehouse: (data) => api.post('/inventory/warehouses', data).then(r => r.data),
  syncVinculum: () => api.get('/inventory/vi-connect/stock-sync').then(r => r.data),
  warehouseUpdate: (updates) => api.post('/inventory/vi-connect/warehouse-update', { updates }).then(r => r.data),
};

// ─── Optimistic sync engine ──────────────────────────────────────────────────
export function buildSyncEngine(localStock, setLocalStock) {
  return {
    optimisticAdjust: async (id, delta, commitFn) => {
      setLocalStock(prev => prev.map(s =>
        s._id === id ? { ...s, availableQty: s.availableQty + delta, _pending: true } : s
      ));
      try {
        const updated = await commitFn();
        setLocalStock(prev => prev.map(s => s._id === id ? { ...updated, _pending: false } : s));
      } catch {
        setLocalStock(prev => prev.map(s =>
          s._id === id ? { ...s, availableQty: s.availableQty - delta, _pending: false } : s
        ));
        throw new Error('Sync failed — changes reverted');
      }
    },
    skuMatch: (externalData) => {
      return externalData.map(ext => {
        const local = localStock.find(s => s.item?.sku === ext.item?.sku && s.warehouse?._id === ext.warehouse?._id);
        return { ...ext, matched: !!local, localId: local?._id, drift: local ? local.availableQty - ext.availableQty : null };
      });
    },
  };
}
