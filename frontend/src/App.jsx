import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import MainLayout from './layouts/MainLayout';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Dashboard from './pages/Dashboard';
import VendorList from './pages/procurement/VendorList';
import PurchaseOrderList from './pages/procurement/PurchaseOrderList';
import PurchaseOrderForm from './pages/procurement/PurchaseOrderForm';
import InventoryList from './pages/inventory/InventoryList';
import WarehouseList from './pages/inventory/WarehouseList';
import WorkOrderList from './pages/production/WorkOrderList';
import OEMModule from './pages/production/OEMModule';
import SalesOrderList from './pages/sales/SalesOrderList';
import DispatchList from './pages/logistics/DispatchList';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center h-screen">Loading...</div>;
  return user ? children : <Navigate to="/login" />;
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<PrivateRoute><MainLayout /></PrivateRoute>}>
            <Route index element={<Dashboard />} />
            <Route path="vendors" element={<VendorList />} />
            <Route path="purchase-orders" element={<PurchaseOrderList />} />
            <Route path="purchase-orders/new" element={<PurchaseOrderForm />} />
            <Route path="inventory" element={<InventoryList />} />
            <Route path="warehouses" element={<WarehouseList />} />
            <Route path="work-orders" element={<WorkOrderList />} />
            <Route path="oem" element={<OEMModule />} />
            <Route path="sales-orders" element={<SalesOrderList />} />
            <Route path="dispatch" element={<DispatchList />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
