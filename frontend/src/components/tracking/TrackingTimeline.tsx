import { format } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import type { TrackingEvent } from '../../types';

interface TrackingTimelineProps {
  events: TrackingEvent[];
}

export function TrackingTimeline({ events }: TrackingTimelineProps) {
  if (events.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Tracking History</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="italic text-gray-500">No tracking updates yet.</p>
        </CardContent>
      </Card>
    );
  }

  const sortedEvents = [...events].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tracking History</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative ml-3 space-y-8 border-l border-gray-200">
          {sortedEvents.map((event) => (
            <div key={event.id} className="relative ml-6 last:mb-0">
              <span className="absolute -left-[2.2rem] flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 ring-8 ring-white">
                <span className="h-2 w-2 rounded-full bg-blue-600" />
              </span>
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h3 className="mb-1 text-lg font-semibold text-gray-900">{event.status}</h3>
                  {event.location && (
                    <p className="mb-2 text-sm font-normal text-gray-500">Location: {event.location}</p>
                  )}
                  {event.notes && <p className="text-base font-normal text-gray-500">{event.notes}</p>}
                </div>
                <time className="mb-2 block text-sm font-normal leading-none text-gray-400 sm:mb-0">
                  {format(new Date(event.timestamp), 'MMM d, yyyy HH:mm')}
                </time>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
