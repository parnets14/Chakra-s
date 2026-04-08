import { useEffect, useState } from 'react';
import { PlusIcon } from '@heroicons/react/24/outline';
import { Link } from 'react-router-dom';
import Table from '../../components/Table';
import StatusBadge from '../../components/StatusBadge';
import api from '../../services/api';

const columns = [
  { key: 'poNumber', label: 'PO Number' },
  { key: 'vendor', label: 'Vendor', render: row => row.vendor?.name },
  { key: 'totalAmount', label: 'Total Amount', render: row => `₹${row.totalAmount?.toLocaleString() || 0}` },
  { key: 'deliveryDate', label: 'Delivery Date', render: row => row.deliveryDate ? new Date(row.deliveryDate).toLocaleDateString() : '—' },
  { key: 'status', label: 'Status', render: row => <StatusBadge status={row.status} /> },
];

export default function PurchaseOrderList() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api.get('/purchase-orders').then(r => setOrders(r.data)).catch(() => {});
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-800">Purchase Orders</h2>
        <Link to="/purchase-orders/new" className="btn-primary flex items-center gap-2">
          <PlusIcon className="w-4 h-4" /> New PO
        </Link>
      </div>
      <div className="card">
        <Table columns={columns} data={orders} />
      </div>
    </div>
  );
}
