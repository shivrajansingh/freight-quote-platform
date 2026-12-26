import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { getApiErrorMessage, quoteService } from '../../services/api';

interface QuoteSubmissionFormProps {
  requestId: string;
  onQuoteSubmitted: () => void;
  onCancel?: () => void;
}

const tomorrow = () => {
  const date = new Date(Date.now() + 24 * 60 * 60 * 1000);
  return date.toISOString().slice(0, 10);
};

export function QuoteSubmissionForm({ requestId, onQuoteSubmitted, onCancel }: QuoteSubmissionFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    price: '',
    currency: 'USD',
    transitTime: '',
    validUntil: '',
  });

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      await quoteService.create(requestId, {
        price: Number(formData.price),
        currency: formData.currency,
        transitTime: formData.transitTime.trim() || undefined,
        validUntil: new Date(`${formData.validUntil}T23:59:59`).toISOString(),
      });
      setFormData({ price: '', currency: 'USD', transitTime: '', validUntil: '' });
      onQuoteSubmitted();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to submit quote. Please try again.'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Submit a Quote</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">{error}</div>}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="quote-price" className="text-sm font-medium">
                Price
              </label>
              <div className="flex gap-2">
                <Input
                  id="quote-price"
                  type="number"
                  name="price"
                  min="0.01"
                  step="0.01"
                  placeholder="0.00"
                  value={formData.price}
                  onChange={handleChange}
                  required
                />
                <select
                  name="currency"
                  aria-label="Currency"
                  className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.currency}
                  onChange={handleChange}
                >
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <label htmlFor="quote-transit" className="text-sm font-medium">
                Transit Time
              </label>
              <Input
                id="quote-transit"
                name="transitTime"
                placeholder="e.g. 15-20 days"
                maxLength={60}
                value={formData.transitTime}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="quote-valid" className="text-sm font-medium">
              Valid Until
            </label>
            <Input
              id="quote-valid"
              type="date"
              name="validUntil"
              min={tomorrow()}
              value={formData.validUntil}
              onChange={handleChange}
              required
            />
          </div>

          <div className="flex justify-end gap-3">
            {onCancel && (
              <Button type="button" variant="secondary" onClick={onCancel}>
                Cancel
              </Button>
            )}
            <Button type="submit" isLoading={isLoading}>
              Submit Quote
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
