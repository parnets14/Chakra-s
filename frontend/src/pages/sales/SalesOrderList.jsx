import { useEffect, useState } from 'react';
import Table from '../../components/Table';
import StatusBadge from '../../components/StatusBadge';
import api from '../../services/api';

const columns = [
  { key: 'soNumber', label: 'SO Number' },
  { key: 'customer', label: 'Customer', render: row => row.customer?.name },
  { key: 'type', label: 'Type', render: row => row.customer?.type },
  { key: 'totalAmount', label: 'Amount', render: row => `₹${row.totalAmount?.toLocaleString() || 0}` },
  { key: 'deliveryDate', label: 'Delivery Date', render: row => row.deliveryDate ? new Date(row.deliveryDate).toLocaleDateString() : '—' },
  { key: 'isBulkOrder', label: 'Bulk', render: row => row.isBulkOrder ? <span className="badge bg-purple-100 text-purple-700">Bulk</span> : '—' },
  { key: 'status', label: 'Status', render: row => <StatusBadge status={row.status} /> },
];

export default function SalesOrderList() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api.get('/sales-orders').then(r => setOrders(r.data)).catch(() => {});
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-800">Sales Orders</h2>
      </div>
      <div className="card">
        <Table columns={columns} data={orders} />
      </div>
    </div>
  );
}
