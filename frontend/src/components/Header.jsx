import { useAuth } from '../context/AuthContext';
import { BellIcon, UserCircleIcon } from '@heroicons/react/24/outline';

export default function Header() {
  const { user, logout } = useAuth();

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
      <div />
      <div className="flex items-center gap-4">
        <button className="relative p-2 text-gray-500 hover:text-gray-700">
          <BellIcon className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          <UserCircleIcon className="w-8 h-8 text-gray-400" />
          <div className="text-sm">
            <p className="font-medium text-gray-800">{user?.name}</p>
            <p className="text-xs text-gray-500 capitalize">{user?.role?.replace('_', ' ')}</p>
          </div>
        </div>
        <button onClick={logout} className="text-sm text-red-500 hover:text-red-700">
          Logout
        </button>
      </div>
    </header>
  );
}
