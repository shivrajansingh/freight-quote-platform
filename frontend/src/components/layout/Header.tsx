import { useAuth } from '../../context/AuthProvider';
import { User } from 'lucide-react';

const ROLE_LABELS: Record<string, string> = {
  SHIPPER: 'Shipper',
  FORWARDER: 'Freight Forwarder',
  ADMIN: 'Administrator',
};

const Header = () => {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-gray-200 bg-surface px-6 shadow-sm">
      <div className="flex items-center gap-4">
        <h2 className="text-lg font-semibold text-primary">Freight Quote Platform</h2>
      </div>

      <div className="flex items-center gap-3 border-l border-gray-200 pl-6">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-medium text-primary">{user?.name}</p>
          <p className="text-xs text-gray-500">{user ? ROLE_LABELS[user.role] : ''}</p>
        </div>
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-light text-white">
          <User className="h-5 w-5" />
        </div>
      </div>
    </header>
  );
};

export default Header;
