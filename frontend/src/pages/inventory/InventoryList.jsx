import { useEffect, useState } from 'react';
import { ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import Table from '../../components/Table';
import api from '../../services/api';

const columns = [
  { key: 'item', label: 'Item', render: row => row.item?.name },
  { key: 'sku', label: 'SKU', render: row => row.item?.sku },
  { key: 'warehouse', label: 'Warehouse', render: row => row.warehouse?.name },
  { key: 'batchNumber', label: 'Batch' },
  { key: 'quantity', label: 'Total Qty' },
  { key: 'availableQty', label: 'Available' },
  { key: 'reservedQty', label: 'Reserved' },
  {
    key: 'isDefective', label: 'Condition',
    render: row => (
      <span className={`badge ${row.isDefective ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
        {row.isDefective ? 'Defective' : 'Good'}
      </span>
    )
  },
];

export default function InventoryList() {
  const [stock, setStock] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [tab, setTab] = useState('all');

  useEffect(() => {
    api.get('/inventory').then(r => setStock(r.data)).catch(() => {});
    api.get('/inventory/low-stock').then(r => setLowStock(r.data)).catch(() => {});
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-800">Inventory</h2>
        {lowStock.length > 0 && (
          <div className="flex items-center gap-2 text-orange-600 bg-orange-50 px-3 py-1.5 rounded-lg text-sm">
            <ExclamationTriangleIcon className="w-4 h-4" />
            {lowStock.length} items below minimum stock
          </div>
        )}
      </div>

      <div className="flex gap-2">
        {['all', 'low_stock'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${tab === t ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border border-gray-200'}`}>
            {t === 'all' ? 'All Stock' : 'Low Stock'}
          </button>
        ))}
      </div>

      <div className="card">
        {tab === 'all' ? (
          <Table columns={columns} data={stock} />
        ) : (
          <div className="space-y-3">
            {lowStock.map((entry, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                <div>
                  <p className="font-medium text-sm">{entry.item?.name}</p>
                  <p className="text-xs text-gray-500">Min: {entry.item?.minStockLevel}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-orange-600">{entry.currentStock}</p>
                  <p className="text-xs text-gray-500">current stock</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
