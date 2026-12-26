import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { getApiErrorMessage, shipmentService } from '../../services/api';

const CARGO_TYPES = ['General', 'Electronics', 'Furniture', 'Industrial Machinery', 'Auto Parts', 'Perishable', 'Hazardous'];

export function CreateShipmentPage() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    origin: '',
    destination: '',
    preferredDate: '',
    cargoType: 'General',
    weight: '',
    volume: '',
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
      await shipmentService.create({
        origin: formData.origin.trim(),
        destination: formData.destination.trim(),
        preferredDate: formData.preferredDate,
        cargoDetails: {
          type: formData.cargoType,
          weight: Number(formData.weight),
          volume: Number(formData.volume),
        },
      });
      navigate('/shipments');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to create shipment request. Please try again.'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">Create Shipment Request</h1>
          <p className="mt-1 text-gray-500">
            Describe your cargo and route so freight forwarders can send you quotes.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Request Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">{error}</div>}

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor="origin" className="text-sm font-medium">
                    Origin
                  </label>
                  <Input
                    id="origin"
                    name="origin"
                    placeholder="City, Country"
                    value={formData.origin}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="destination" className="text-sm font-medium">
                    Destination
                  </label>
                  <Input
                    id="destination"
                    name="destination"
                    placeholder="City, Country"
                    value={formData.destination}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="preferredDate" className="text-sm font-medium">
                  Preferred Shipping Date
                </label>
                <Input
                  id="preferredDate"
                  type="date"
                  name="preferredDate"
                  value={formData.preferredDate}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="space-y-4 border-t pt-4">
                <h4 className="font-medium">Cargo Details</h4>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <label htmlFor="cargoType" className="text-sm font-medium">
                      Type
                    </label>
                    <select
                      id="cargoType"
                      name="cargoType"
                      className="flex h-10 w-full rounded-md border border-gray-300 bg-transparent px-3 py-2 text-sm focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={formData.cargoType}
                      onChange={handleChange}
                    >
                      {CARGO_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="weight" className="text-sm font-medium">
                      Weight (kg)
                    </label>
                    <Input
                      id="weight"
                      type="number"
                      name="weight"
                      min="1"
                      step="any"
                      placeholder="0"
                      value={formData.weight}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="volume" className="text-sm font-medium">
                      Volume (m&sup3;)
                    </label>
                    <Input
                      id="volume"
                      type="number"
                      name="volume"
                      min="0.1"
                      step="any"
                      placeholder="0"
                      value={formData.volume}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-4 pt-4">
                <Button type="button" variant="secondary" onClick={() => navigate(-1)}>
                  Cancel
                </Button>
                <Button type="submit" isLoading={isLoading}>
                  Submit Request
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
