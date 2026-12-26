import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { format } from 'date-fns';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Button } from '../../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { QuoteList } from '../../components/quotes/QuoteList';
import { QuoteSubmissionForm } from '../../components/quotes/QuoteSubmissionForm';
import { TrackingTimeline } from '../../components/tracking/TrackingTimeline';
import { TrackingUpdateModal } from '../../components/tracking/TrackingUpdateModal';
import { getApiErrorMessage, shipmentService, trackingService } from '../../services/api';
import { useAuth } from '../../context/AuthProvider';
import type { RequestStatus, ShipmentRequestDetails, TrackingEvent } from '../../types';

const STATUS_STYLES: Record<RequestStatus, string> = {
  OPEN: 'bg-yellow-100 text-yellow-800',
  QUOTED: 'bg-blue-100 text-blue-800',
  BOOKED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',
};

export function ShipmentDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [request, setRequest] = useState<ShipmentRequestDetails | null>(null);
  const [trackingEvents, setTrackingEvents] = useState<TrackingEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [showQuoteForm, setShowQuoteForm] = useState(false);
  const [showTrackingModal, setShowTrackingModal] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  const loadData = useCallback(async (requestId: string, showSpinner = true) => {
    if (showSpinner) {
      setIsLoading(true);
    }
    setError('');
    try {
      const response = await shipmentService.getById(requestId);
      setRequest(response.data);

      const shipmentId = response.data.shipment?.id;
      if (shipmentId) {
        try {
          const trackingResponse = await trackingService.getHistory(shipmentId);
          setTrackingEvents(trackingResponse.data);
        } catch {
          setTrackingEvents([]);
        }
      } else {
        setTrackingEvents([]);
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load shipment details.'));
      setRequest(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (id) {
      void loadData(id);
    }
  }, [id, loadData]);

  const handleCancelRequest = async () => {
    if (!id || !window.confirm('Cancel this shipment request? Open quotes will be declined.')) return;
    setIsCancelling(true);
    setActionError('');
    try {
      await shipmentService.cancel(id);
      await loadData(id, false);
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Failed to cancel the request.'));
    } finally {
      setIsCancelling(false);
    }
  };

  if (isLoading && !request) {
    return (
      <DashboardLayout>
        <div className="py-12 text-center text-gray-500">Loading shipment details...</div>
      </DashboardLayout>
    );
  }

  if (error || !request) {
    return (
      <DashboardLayout>
        <div className="space-y-4">
          <div className="rounded-md bg-red-50 p-4 text-red-600">
            {error || 'Shipment request not found.'}
          </div>
          <Button variant="secondary" onClick={() => navigate('/shipments')}>
            Back to shipments
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  const cargo = request.cargoDetails;
  const shipment = request.shipment;
  const acceptedQuote = shipment ? request.quotes.find((quote) => quote.id === shipment.quoteId) : undefined;
  const isShipperOwner = user?.role === 'SHIPPER' && request.shipperId === user.id;
  const canQuote =
    user?.role === 'FORWARDER' && (request.status === 'OPEN' || request.status === 'QUOTED');
  const hasOpenQuote = request.quotes.some(
    (quote) => quote.forwarderId === user?.id && quote.status === 'OPEN',
  );
  const canUpdateTracking =
    !!shipment && (user?.role === 'ADMIN' || (user?.role === 'FORWARDER' && shipment.forwarderId === user.id));
  const canCancel = isShipperOwner && (request.status === 'OPEN' || request.status === 'QUOTED');

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <Button variant="ghost" onClick={() => navigate('/shipments')}>
              &larr; Back
            </Button>
            <h1 className="text-3xl font-bold tracking-tight text-primary">
              Shipment Request #{request.id.slice(0, 8)}
            </h1>
            <span
              className={`rounded-full px-3 py-1 text-sm font-medium ${STATUS_STYLES[request.status]}`}
            >
              {request.status}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {canCancel && (
              <Button variant="secondary" onClick={handleCancelRequest} isLoading={isCancelling}>
                Cancel Request
              </Button>
            )}
            {canQuote && !hasOpenQuote && !showQuoteForm && (
              <Button onClick={() => setShowQuoteForm(true)}>Submit Quote</Button>
            )}
            {canUpdateTracking && (
              <Button variant="secondary" onClick={() => setShowTrackingModal(true)}>
                Update Tracking
              </Button>
            )}
          </div>
        </div>

        {actionError && <div className="rounded-md bg-red-50 p-4 text-sm text-red-600">{actionError}</div>}

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Route Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium text-gray-500">Origin</p>
                <p className="text-lg">{request.origin}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Destination</p>
                <p className="text-lg">{request.destination}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Preferred Shipping Date</p>
                <p className="text-lg">{format(new Date(request.preferredDate), 'MMM d, yyyy')}</p>
              </div>
              {request.shipper && (isShipperOwner || user?.role === 'ADMIN' || user?.role === 'FORWARDER') && (
                <div>
                  <p className="text-sm font-medium text-gray-500">Shipper</p>
                  <p className="text-lg">
                    {request.shipper.companyName || request.shipper.name}
                    {request.shipper.companyName ? (
                      <span className="ml-2 text-sm text-gray-500">{request.shipper.name}</span>
                    ) : null}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Cargo Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium text-gray-500">Type</p>
                <p className="text-lg">{cargo?.type || 'General'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Weight</p>
                <p className="text-lg">{cargo?.weight ?? '-'} kg</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Volume</p>
                <p className="text-lg">{cargo?.volume ?? '-'} m&sup3;</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {shipment && (
          <Card>
            <CardHeader>
              <CardTitle>Booked Shipment</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-4">
              <div>
                <p className="text-sm font-medium text-gray-500">Shipment ID</p>
                <p className="text-lg">#{shipment.id.slice(0, 8)}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Freight Forwarder</p>
                <p className="text-lg">
                  {shipment.forwarder?.companyName || shipment.forwarder?.name || 'Assigned forwarder'}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Agreed Price</p>
                <p className="text-lg">
                  {acceptedQuote
                    ? `${acceptedQuote.currency} ${Number(acceptedQuote.price).toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}`
                    : '-'}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Current Status</p>
                <p className="text-lg">{shipment.currentStatus}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {showQuoteForm && canQuote && (
          <QuoteSubmissionForm
            requestId={request.id}
            onQuoteSubmitted={() => {
              setShowQuoteForm(false);
              void loadData(request.id, false);
            }}
            onCancel={() => setShowQuoteForm(false)}
          />
        )}

        <QuoteList requestId={request.id} onQuoteAction={() => void loadData(request.id, false)} />

        {shipment ? (
          <TrackingTimeline events={trackingEvents} />
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Tracking</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm italic text-gray-500">
                Tracking updates become available once a quote is accepted and the shipment is booked.
              </p>
            </CardContent>
          </Card>
        )}

        {showTrackingModal && shipment && (
          <TrackingUpdateModal
            shipmentId={shipment.id}
            onClose={() => setShowTrackingModal(false)}
            onUpdateAdded={() => {
              void loadData(request.id, false);
            }}
          />
        )}
      </div>
    </DashboardLayout>
  );
}
