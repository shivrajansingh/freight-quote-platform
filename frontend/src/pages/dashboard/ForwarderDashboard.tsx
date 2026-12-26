import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { FileText, Search, TrendingUp } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { StatCard } from '../../components/dashboard/StatCard';
import { RecentActivityList } from '../../components/dashboard/RecentActivityList';
import type { ActivityItem } from '../../components/dashboard/RecentActivityList';
import { Button } from '../../components/ui/Button';
import { getApiErrorMessage, shipmentService } from '../../services/api';
import type { ShipmentRequestSummary } from '../../types';

export function ForwarderDashboard() {
  const navigate = useNavigate();
  const [requests, setRequests] = useState<ShipmentRequestSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const loadRequests = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const response = await shipmentService.getAll();
      setRequests(response.data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load available shipment requests.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  const newRequests = requests.filter((request) => request.status === 'OPEN').length;
  const quotedRequests = requests.filter((request) => request.status === 'QUOTED').length;

  const stats = [
    {
      title: 'New Requests',
      value: newRequests,
      icon: Search,
      iconColor: 'text-blue-600',
      iconBg: 'bg-blue-100',
    },
    {
      title: 'Under Quote Review',
      value: quotedRequests,
      icon: FileText,
      iconColor: 'text-amber-600',
      iconBg: 'bg-amber-100',
    },
    {
      title: 'Available Requests',
      value: requests.length,
      icon: TrendingUp,
      iconColor: 'text-emerald-600',
      iconBg: 'bg-emerald-100',
    },
  ];

  const activities: ActivityItem[] = requests.slice(0, 5).map((request) => {
    const shipper = request.shipper?.companyName || request.shipper?.name || 'a shipper';
    const quoteCount = request._count?.quotes ?? 0;
    return {
      id: request.id,
      description: `${shipper} requested ${request.origin} to ${request.destination} (${quoteCount} quote${quoteCount === 1 ? '' : 's'} so far).`,
      timestamp: formatDistanceToNow(new Date(request.createdAt), { addSuffix: true }),
      type: request.status === 'OPEN' ? 'info' : 'warning',
    };
  });

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-primary">Forwarder Dashboard</h1>
            <p className="mt-1 text-gray-500">Find open shipment requests and manage your quotes.</p>
          </div>
          <Button variant="secondary" className="flex items-center gap-2" onClick={() => navigate('/shipments')}>
            <Search className="h-4 w-4" />
            Find Shipments
          </Button>
        </div>

        {error && <div className="rounded-md bg-red-50 p-4 text-sm text-red-600">{error}</div>}

        {isLoading ? (
          <div className="rounded-xl border border-gray-100 bg-surface p-8 text-center text-gray-500">
            Loading dashboard...
          </div>
        ) : (
          <>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {stats.map((stat) => (
                <StatCard key={stat.title} {...stat} />
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <RecentActivityList activities={activities} title="Latest Requests" />
              </div>

              <div className="flex flex-col rounded-xl border border-gray-100 bg-surface p-6 shadow-sm">
                <h3 className="text-lg font-bold text-primary">How quoting works</h3>
                <ul className="mt-4 space-y-4 text-sm text-gray-600">
                  <li>
                    <span className="font-semibold text-primary">Browse open requests.</span> Every
                    shipper request that is still accepting quotes is listed.
                  </li>
                  <li>
                    <span className="font-semibold text-primary">Submit one quote.</span> Add your
                    price, currency, transit time and how long the offer is valid.
                  </li>
                  <li>
                    <span className="font-semibold text-primary">Track the booking.</span> If the
                    shipper accepts, you can post tracking updates for the shipment.
                  </li>
                </ul>
                <Button variant="secondary" className="mt-6 self-start" onClick={() => navigate('/shipments')}>
                  Browse requests
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
