import { NavLink } from 'react-router-dom';
import {
  HomeIcon, ShoppingCartIcon, CubeIcon, WrenchScrewdriverIcon,
  TruckIcon, ChartBarIcon, ClipboardDocumentListIcon, BuildingStorefrontIcon,
  BuildingOfficeIcon
} from '@heroicons/react/24/outline';

const navItems = [
  { label: 'Dashboard', path: '/', icon: HomeIcon },
  { label: 'Vendors', path: '/vendors', icon: BuildingStorefrontIcon },
  { label: 'Purchase Orders', path: '/purchase-orders', icon: ShoppingCartIcon },
  { label: 'Inventory', path: '/inventory', icon: CubeIcon },
  { label: 'Warehouses', path: '/warehouses', icon: BuildingOfficeIcon },
  { label: 'Work Orders', path: '/work-orders', icon: WrenchScrewdriverIcon },
  { label: 'OEM / Contract', path: '/oem', icon: BuildingOfficeIcon },
  { label: 'Sales Orders', path: '/sales-orders', icon: ClipboardDocumentListIcon },
  { label: 'Dispatch', path: '/dispatch', icon: TruckIcon },
  { label: 'Reports', path: '/reports', icon: ChartBarIcon },
];

export default function Sidebar() {
  return (
    <aside className="w-64 bg-[#1e3a5f] text-white flex flex-col">
      <div className="p-6 border-b border-blue-800">
        <h1 className="text-lg font-bold">Sri Chakra</h1>
        <p className="text-xs text-blue-300 mt-0.5">Manufacturing ERP</p>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-blue-200 hover:bg-blue-800 hover:text-white'
              }`
            }
          >
            <Icon className="w-5 h-5" />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
