import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { getApiErrorMessage, trackingService } from '../../services/api';

interface TrackingUpdateModalProps {
  shipmentId: string;
  onClose: () => void;
  onUpdateAdded: () => void;
}

export function TrackingUpdateModal({ shipmentId, onClose, onUpdateAdded }: TrackingUpdateModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    status: '',
    location: '',
    notes: '',
  });

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      await trackingService.addUpdate(shipmentId, {
        status: formData.status,
        location: formData.location.trim() || undefined,
        notes: formData.notes.trim() || undefined,
      });
      onUpdateAdded();
      onClose();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to add tracking update. Please try again.'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tracking-modal-title"
    >
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-lg">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="tracking-modal-title" className="text-xl font-bold">
            Update Tracking Status
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-xl text-gray-500 hover:text-gray-700"
          >
            &times;
          </button>
        </div>

        {error && <div className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-600">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="tracking-status" className="text-sm font-medium">
              Status
            </label>
            <select
              id="tracking-status"
              name="status"
              className="flex h-10 w-full rounded-md border border-gray-300 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.status}
              onChange={handleChange}
              required
            >
              <option value="">Select Status</option>
              <option value="Shipment Received">Shipment Received</option>
              <option value="Departed Origin Port">Departed Origin Port</option>
              <option value="In Transit">In Transit</option>
              <option value="Arrived at Port">Arrived at Port</option>
              <option value="Customs Cleared">Customs Cleared</option>
              <option value="Out for Delivery">Out for Delivery</option>
              <option value="Delivered">Delivered</option>
              <option value="Exception">Exception</option>
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="tracking-location" className="text-sm font-medium">
              Location
            </label>
            <Input
              id="tracking-location"
              name="location"
              placeholder="City, Country"
              value={formData.location}
              onChange={handleChange}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="tracking-notes" className="text-sm font-medium">
              Notes
            </label>
            <textarea
              id="tracking-notes"
              name="notes"
              className="flex min-h-[80px] w-full rounded-md border border-gray-300 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Optional details..."
              value={formData.notes}
              onChange={handleChange}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isLoading}>
              Update Status
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
