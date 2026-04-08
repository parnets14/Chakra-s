import { useEffect, useState } from 'react';
import Table from '../../components/Table';
import StatusBadge from '../../components/StatusBadge';
import api from '../../services/api';

const columns = [
  { key: 'dispatchNumber', label: 'DC Number' },
  { key: 'salesOrder', label: 'SO Number', render: row => row.salesOrder?.soNumber },
  { key: 'customer', label: 'Customer', render: row => row.customer?.name },
  { key: 'courier', label: 'Courier', render: row => row.courier?.replace('_', ' ') },
  { key: 'trackingNumber', label: 'Tracking #' },
  { key: 'dispatchDate', label: 'Dispatch Date', render: row => row.dispatchDate ? new Date(row.dispatchDate).toLocaleDateString() : '—' },
  { key: 'status', label: 'Status', render: row => <StatusBadge status={row.status} /> },
  {
    key: 'pod', label: 'POD',
    render: row => row.podImage
      ? <span className="badge bg-green-100 text-green-700">Captured</span>
      : <span className="badge bg-gray-100 text-gray-500">Pending</span>
  },
];

export default function DispatchList() {
  const [dispatches, setDispatches] = useState([]);

  useEffect(() => {
    api.get('/dispatch').then(r => setDispatches(r.data)).catch(() => {});
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-800">Dispatch & Logistics</h2>
      </div>
      <div className="card">
        <Table columns={columns} data={dispatches} />
      </div>
    </div>
  );
}
