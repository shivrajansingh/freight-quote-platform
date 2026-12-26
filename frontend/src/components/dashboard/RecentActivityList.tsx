import { AlertCircle, CheckCircle2, Clock, Truck } from 'lucide-react';

export interface ActivityItem {
  id: string;
  description: string;
  timestamp: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

interface RecentActivityListProps {
  activities: ActivityItem[];
  title?: string;
}

export function RecentActivityList({ activities, title = 'Recent Activity' }: RecentActivityListProps) {
  const getIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle2 className="h-5 w-5 text-emerald-500" />;
      case 'warning':
        return <AlertCircle className="h-5 w-5 text-amber-500" />;
      case 'error':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Truck className="h-5 w-5 text-secondary" />;
    }
  };

  return (
    <div className="rounded-xl border border-gray-100 bg-surface p-6 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-lg font-bold text-primary">{title}</h3>
      </div>

      {activities.length === 0 ? (
        <p className="text-sm italic text-gray-500">No activity yet.</p>
      ) : (
        <div className="relative space-y-6 before:absolute before:inset-0 before:ml-2.5 before:h-full before:w-0.5 before:-translate-x-px before:bg-gradient-to-b before:from-transparent before:via-slate-300 before:to-transparent">
          {activities.map((activity) => (
            <div key={activity.id} className="group relative flex items-start">
              <div className="absolute left-0 flex h-5 w-5 items-center justify-center bg-surface ring-8 ring-surface">
                {getIcon(activity.type)}
              </div>
              <div className="ml-10 w-full">
                <p className="text-sm font-medium text-primary transition-colors group-hover:text-secondary">
                  {activity.description}
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <Clock className="h-3 w-3 text-gray-400" />
                  <span className="text-xs text-gray-400">{activity.timestamp}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
