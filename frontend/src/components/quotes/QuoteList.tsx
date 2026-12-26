import { useCallback, useEffect, useState } from 'react';
import { format } from 'date-fns';
import { Button } from '../ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { getApiErrorMessage, quoteService } from '../../services/api';
import { useAuth } from '../../context/AuthProvider';
import type { Quote, QuoteStatus } from '../../types';

interface QuoteListProps {
  requestId: string;
  onQuoteAction: () => void;
}

const STATUS_STYLES: Record<QuoteStatus, string> = {
  OPEN: 'bg-yellow-100 text-yellow-800',
  ACCEPTED: 'bg-green-100 text-green-800',
  DECLINED: 'bg-red-100 text-red-800',
  EXPIRED: 'bg-gray-100 text-gray-700',
};

const formatPrice = (price: number | string, currency: string) => {
  const amount = Number(price);
  if (!Number.isFinite(amount)) {
    return `${currency} ${price}`;
  }
  return `${currency} ${amount.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

export function QuoteList({ requestId, onQuoteAction }: QuoteListProps) {
  const { user } = useAuth();
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState('');

  const loadQuotes = useCallback(async () => {
    try {
      const response = await quoteService.getByRequest(requestId);
      setQuotes(response.data);
      setError('');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load quotes.'));
    } finally {
      setIsLoading(false);
    }
  }, [requestId]);

  useEffect(() => {
    setIsLoading(true);
    void loadQuotes();
  }, [loadQuotes]);

  const handleDecision = async (quoteId: string, action: 'accept' | 'decline') => {
    const confirmation =
      action === 'accept'
        ? 'Accept this quote? The shipment will be booked and other open quotes will be declined.'
        : 'Decline this quote?';
    if (!window.confirm(confirmation)) return;

    setActionLoading(quoteId);
    setError('');
    try {
      if (action === 'accept') {
        await quoteService.accept(quoteId);
      } else {
        await quoteService.decline(quoteId);
      }
      await loadQuotes();
      onQuoteAction();
    } catch (err) {
      setError(getApiErrorMessage(err, `Failed to ${action} quote.`));
    } finally {
      setActionLoading(null);
    }
  };

  const title =
    user?.role === 'FORWARDER' ? 'Your Quotes' : user?.role === 'ADMIN' ? 'Quotes' : 'Received Quotes';
  const emptyText =
    user?.role === 'FORWARDER'
      ? 'You have not submitted a quote for this request yet.'
      : user?.role === 'ADMIN'
        ? 'No quotes have been submitted for this request.'
        : 'No quotes received yet. Freight forwarders will appear here once they respond.';

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {title}
          {quotes.length > 0 ? ` (${quotes.length})` : ''}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">{error}</div>}

        {isLoading ? (
          <p className="py-4 text-center text-gray-500">Loading quotes...</p>
        ) : quotes.length === 0 ? (
          <p className="italic text-gray-500">{emptyText}</p>
        ) : (
          quotes.map((quote) => {
            const forwarderLabel = quote.forwarder
              ? quote.forwarder.companyName
                ? `${quote.forwarder.companyName} (${quote.forwarder.name})`
                : quote.forwarder.name
              : null;

            return (
              <div
                key={quote.id}
                className="flex flex-col justify-between gap-4 rounded-lg border p-4 hover:bg-gray-50 md:flex-row md:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xl font-bold text-blue-600">
                      {formatPrice(quote.price, quote.currency)}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[quote.status]}`}
                    >
                      {quote.status}
                    </span>
                  </div>
                  {forwarderLabel && <p className="text-sm font-medium text-gray-700">{forwarderLabel}</p>}
                  <p className="text-sm text-gray-600">
                    Transit Time: {quote.transitTime || 'Not specified'}
                  </p>
                  <p className="text-xs text-gray-400">
                    Valid until: {format(new Date(quote.validUntil), 'MMM d, yyyy')}
                  </p>
                </div>

                {user?.role === 'SHIPPER' && quote.status === 'OPEN' && (
                  <div className="mt-2 flex gap-2 md:mt-0">
                    <Button
                      variant="secondary"
                      onClick={() => void handleDecision(quote.id, 'decline')}
                      isLoading={actionLoading === quote.id}
                      disabled={actionLoading !== null}
                    >
                      Decline
                    </Button>
                    <Button
                      onClick={() => void handleDecision(quote.id, 'accept')}
                      isLoading={actionLoading === quote.id}
                      disabled={actionLoading !== null}
                    >
                      Accept
                    </Button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
