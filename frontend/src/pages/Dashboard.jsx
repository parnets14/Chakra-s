import { useEffect, useState } from 'react';
import {
  ShoppingCartIcon, CubeIcon, TruckIcon, ClipboardDocumentListIcon
} from '@heroicons/react/24/outline';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import api from '../services/api';

const mockChartData = [
  { month: 'Jan', sales: 40 }, { month: 'Feb', sales: 55 },
  { month: 'Mar', sales: 48 }, { month: 'Apr', sales: 70 },
  { month: 'May', sales: 62 }, { month: 'Jun', sales: 85 },
];

export default function Dashboard() {
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    api.get('/dashboard/summary').then(r => setSummary(r.data)).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-800">Dashboard</h2>
        <p className="text-sm text-gray-500">Welcome back — here's what's happening today.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Sales Orders" value={summary?.totalSales ?? '—'} icon={ClipboardDocumentListIcon} color="blue" />
        <StatCard title="Purchase Orders" value={summary?.totalPurchases ?? '—'} icon={ShoppingCartIcon} color="green" />
        <StatCard title="Active Work Orders" value={summary?.totalWorkOrders ?? '—'} icon={CubeIcon} color="orange" />
        <StatCard title="Pending Dispatches" value={summary?.pendingDispatches ?? '—'} icon={TruckIcon} color="purple" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card lg:col-span-2">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Sales Overview</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={mockChartData}>
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="sales" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Recent Orders</h3>
          <div className="space-y-3">
            {summary?.recentOrders?.length ? (
              summary.recentOrders.map(order => (
                <div key={order._id} className="flex items-center justify-between text-sm">
                  <div>
                    <p className="font-medium text-gray-700">{order.soNumber}</p>
                    <p className="text-xs text-gray-400">{order.customer?.name}</p>
                  </div>
                  <StatusBadge status={order.status} />
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-400">No recent orders</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
