import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Button } from '../../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { getApiErrorMessage, shipmentService } from '../../services/api';
import { useAuth } from '../../context/AuthProvider';
import type { RequestStatus, ShipmentRequestSummary } from '../../types';

const STATUS_STYLES: Record<RequestStatus, string> = {
  OPEN: 'bg-yellow-100 text-yellow-800',
  QUOTED: 'bg-blue-100 text-blue-800',
  BOOKED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',
};

export function ShipmentListPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isShipper = user?.role === 'SHIPPER';
  const [shipments, setShipments] = useState<ShipmentRequestSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const loadShipments = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const response = await shipmentService.getAll();
      setShipments(response.data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load shipments.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadShipments();
  }, [loadShipments]);

  const handleCancel = async (id: string) => {
    if (!window.confirm('Cancel this shipment request? Open quotes will be declined.')) return;
    setCancellingId(id);
    setError('');
    try {
      await shipmentService.cancel(id);
      await loadShipments();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to cancel the request.'));
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-primary">
              {isShipper ? 'My Shipment Requests' : 'Shipment Requests'}
            </h1>
            <p className="mt-1 text-gray-500">
              {isShipper
                ? 'Track your requests, quotes and booked shipments.'
                : user?.role === 'FORWARDER'
                  ? 'Open requests that are accepting freight quotes.'
                  : 'All shipment requests across the platform.'}
            </p>
          </div>
          {isShipper && <Button onClick={() => navigate('/shipments/create')}>Create New Request</Button>}
        </div>

        {error && <div className="rounded-md bg-red-50 p-4 text-sm text-red-600">{error}</div>}

        <Card>
          <CardHeader>
            <CardTitle>{isShipper ? 'All Requests' : 'Available Requests'}</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="py-8 text-center text-gray-500">Loading shipments...</div>
            ) : shipments.length === 0 ? (
              <div className="py-12 text-center">
                <p className="mb-4 text-gray-500">
                  {isShipper
                    ? 'You have not created any shipment requests yet.'
                    : 'There are no open shipment requests right now.'}
                </p>
                {isShipper && (
                  <Button variant="secondary" onClick={() => navigate('/shipments/create')}>
                    Create your first request
                  </Button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-xs uppercase text-gray-700">
                    <tr>
                      <th className="px-4 py-3">ID</th>
                      <th className="px-4 py-3">Origin</th>
                      <th className="px-4 py-3">Destination</th>
                      {!isShipper && <th className="px-4 py-3">Shipper</th>}
                      <th className="px-4 py-3">Preferred Date</th>
                      <th className="px-4 py-3">Quotes</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {shipments.map((shipment) => (
                      <tr key={shipment.id} className="border-b bg-white hover:bg-gray-50">
                        <td className="px-4 py-4 font-medium text-gray-900">#{shipment.id.slice(0, 8)}</td>
                        <td className="px-4 py-4">{shipment.origin}</td>
                        <td className="px-4 py-4">{shipment.destination}</td>
                        {!isShipper && (
                          <td className="px-4 py-4">
                            <div className="font-medium text-gray-900">
                              {shipment.shipper?.companyName || shipment.shipper?.name || 'Shipper'}
                            </div>
                            {shipment.shipper?.companyName && shipment.shipper.name && (
                              <div className="text-xs text-gray-500">{shipment.shipper.name}</div>
                            )}
                          </td>
                        )}
                        <td className="px-4 py-4">{format(new Date(shipment.preferredDate), 'MMM d, yyyy')}</td>
                        <td className="px-4 py-4">{shipment._count?.quotes ?? 0}</td>
                        <td className="px-4 py-4">
                          <span
                            className={`rounded-full px-2 py-1 text-xs font-medium ${STATUS_STYLES[shipment.status]}`}
                          >
                            {shipment.status}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex flex-wrap gap-2">
                            <Button
                              variant="ghost"
                              className="px-3 py-1.5 text-blue-600 hover:text-blue-800"
                              onClick={() => navigate(`/shipments/${shipment.id}`)}
                            >
                              View
                            </Button>
                            {isShipper && (shipment.status === 'OPEN' || shipment.status === 'QUOTED') && (
                              <Button
                                variant="ghost"
                                className="px-3 py-1.5 text-red-600 hover:text-red-700"
                                isLoading={cancellingId === shipment.id}
                                disabled={cancellingId !== null}
                                onClick={() => handleCancel(shipment.id)}
                              >
                                Cancel
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
