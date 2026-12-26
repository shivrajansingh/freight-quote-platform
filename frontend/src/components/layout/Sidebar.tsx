import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Package, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthProvider';
import type { Role } from '../../types';

const DASHBOARD_PATHS: Record<Role, string> = {
  SHIPPER: '/dashboard/shipper',
  FORWARDER: '/dashboard/forwarder',
  ADMIN: '/dashboard/admin',
};

const Sidebar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string) => {
    if (path === '/shipments') {
      return location.pathname.startsWith('/shipments');
    }
    return location.pathname === path;
  };

  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: user ? DASHBOARD_PATHS[user.role] : '/dashboard' },
    { icon: Package, label: 'Shipments', path: '/shipments' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 bg-primary text-white">
      <div className="flex h-16 items-center justify-center border-b border-primary-light px-4">
        <Link
          to="/dashboard"
          className="text-center text-base font-bold leading-tight tracking-widest text-white"
        >
          FREIGHT QUOTE
          <span className="block text-xs font-semibold tracking-[0.3em] text-blue-300">PLATFORM</span>
        </Link>
      </div>

      <div className="flex h-[calc(100vh-4rem)] flex-col justify-between p-4">
        <nav className="space-y-2" aria-label="Main navigation">
          {navItems.map((item) => (
            <Link
              key={item.label}
              to={item.path}
              className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                isActive(item.path)
                  ? 'bg-secondary text-white shadow-md'
                  : 'text-gray-400 hover:bg-primary-light hover:text-white'
              }`}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-gray-400 transition-colors hover:bg-red-500/10 hover:text-red-400"
        >
          <LogOut className="h-5 w-5" />
          Sign Out
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
