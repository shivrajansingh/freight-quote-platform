import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { CheckCircle, FileText, Package, Plus } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { StatCard } from '../../components/dashboard/StatCard';
import { RecentActivityList } from '../../components/dashboard/RecentActivityList';
import type { ActivityItem } from '../../components/dashboard/RecentActivityList';
import { Button } from '../../components/ui/Button';
import { getApiErrorMessage, shipmentService } from '../../services/api';
import { useAuth } from '../../context/AuthProvider';
import type { RequestStatus, ShipmentRequestSummary } from '../../types';

const STATUS_LABELS: Record<RequestStatus, string> = {
  OPEN: 'Open',
  QUOTED: 'Quotes received',
  BOOKED: 'Booked',
  CANCELLED: 'Cancelled',
};

const activityType = (status: RequestStatus): ActivityItem['type'] => {
  if (status === 'BOOKED') return 'success';
  if (status === 'CANCELLED') return 'warning';
  return 'info';
};

export function ShipperDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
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
      setError(getApiErrorMessage(err, 'Failed to load your dashboard data.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  const activeRequests = requests.filter((request) => request.status !== 'CANCELLED').length;
  const quotesReceived = requests.reduce((total, request) => total + (request._count?.quotes ?? 0), 0);
  const bookedShipments = requests.filter((request) => request.status === 'BOOKED').length;

  const stats = [
    {
      title: 'Active Requests',
      value: activeRequests,
      icon: Package,
      iconColor: 'text-blue-600',
      iconBg: 'bg-blue-100',
    },
    {
      title: 'Quotes Received',
      value: quotesReceived,
      icon: FileText,
      iconColor: 'text-amber-600',
      iconBg: 'bg-amber-100',
    },
    {
      title: 'Booked Shipments',
      value: bookedShipments,
      icon: CheckCircle,
      iconColor: 'text-emerald-600',
      iconBg: 'bg-emerald-100',
    },
  ];

  const activities: ActivityItem[] = requests.slice(0, 5).map((request) => {
    const quoteCount = request._count?.quotes ?? 0;
    const quoteText =
      quoteCount > 0 ? ` (${quoteCount} quote${quoteCount === 1 ? '' : 's'})` : '';
    return {
      id: request.id,
      description: `${request.origin} to ${request.destination} is ${STATUS_LABELS[request.status].toLowerCase()}${quoteText}.`,
      timestamp: formatDistanceToNow(new Date(request.createdAt), { addSuffix: true }),
      type: activityType(request.status),
    };
  });

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-primary">
              Welcome back{user?.name ? `, ${user.name}` : ''}
            </h1>
            <p className="mt-1 text-gray-500">
              Here is what is happening with your shipment requests and quotes.
            </p>
          </div>
          <Button onClick={() => navigate('/shipments/create')} className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            New Request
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
                <RecentActivityList activities={activities} title="Recent Requests" />
              </div>

              <div className="flex flex-col rounded-xl border border-gray-100 bg-surface p-6 shadow-sm">
                <h3 className="text-lg font-bold text-primary">How it works</h3>
                <ol className="mt-4 space-y-4 text-sm text-gray-600">
                  <li>
                    <span className="font-semibold text-primary">1. Post a request.</span> Share the
                    route, cargo details and preferred shipping date.
                  </li>
                  <li>
                    <span className="font-semibold text-primary">2. Compare quotes.</span> Freight
                    forwarders send prices and transit times for your review.
                  </li>
                  <li>
                    <span className="font-semibold text-primary">3. Accept and track.</span> Accept
                    the best offer and follow every status update.
                  </li>
                </ol>
                <Button
                  variant="secondary"
                  className="mt-6 self-start"
                  onClick={() => navigate('/shipments')}
                >
                  View my requests
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
