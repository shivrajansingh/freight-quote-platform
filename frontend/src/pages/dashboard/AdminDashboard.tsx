import { useCallback, useEffect, useMemo, useState } from 'react';
import { format } from 'date-fns';
import { Clock, Package, UserCheck, Users } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { StatCard } from '../../components/dashboard/StatCard';
import { Button } from '../../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { getApiErrorMessage, shipmentService, userService } from '../../services/api';
import { useAuth } from '../../context/AuthProvider';
import type { AdminUser, Role, ShipmentRequestSummary, UserStatus } from '../../types';

const ROLE_LABELS: Record<Role, string> = {
  SHIPPER: 'Shipper',
  FORWARDER: 'Forwarder',
  ADMIN: 'Admin',
};

const STATUS_STYLES: Record<UserStatus, string> = {
  ACTIVE: 'bg-emerald-100 text-emerald-800',
  PENDING: 'bg-amber-100 text-amber-800',
  SUSPENDED: 'bg-red-100 text-red-800',
};

export function AdminDashboard() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [requests, setRequests] = useState<ShipmentRequestSummary[]>([]);
  const [roleFilter, setRoleFilter] = useState<'ALL' | Role>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | UserStatus>('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const [usersResponse, requestsResponse] = await Promise.all([
        userService.list(),
        shipmentService.getAll(),
      ]);
      setUsers(usersResponse.data);
      setRequests(requestsResponse.data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load platform data.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleStatusChange = async (id: string, status: UserStatus) => {
    setBusyUserId(id);
    setError('');
    try {
      await userService.setStatus(id, status);
      await loadData();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to update user status.'));
    } finally {
      setBusyUserId(null);
    }
  };

  const filteredUsers = useMemo(
    () =>
      users.filter(
        (user) =>
          (roleFilter === 'ALL' || user.role === roleFilter) &&
          (statusFilter === 'ALL' || user.status === statusFilter),
      ),
    [users, roleFilter, statusFilter],
  );

  const stats = [
    {
      title: 'Total Users',
      value: users.length,
      icon: Users,
      iconColor: 'text-blue-600',
      iconBg: 'bg-blue-100',
    },
    {
      title: 'Active Users',
      value: users.filter((user) => user.status === 'ACTIVE').length,
      icon: UserCheck,
      iconColor: 'text-emerald-600',
      iconBg: 'bg-emerald-100',
    },
    {
      title: 'Pending Approvals',
      value: users.filter((user) => user.status === 'PENDING').length,
      icon: Clock,
      iconColor: 'text-amber-600',
      iconBg: 'bg-amber-100',
    },
    {
      title: 'Booked Shipments',
      value: requests.filter((request) => request.status === 'BOOKED').length,
      icon: Package,
      iconColor: 'text-indigo-600',
      iconBg: 'bg-indigo-100',
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">Admin Dashboard</h1>
          <p className="mt-1 text-gray-500">Manage user accounts and monitor platform activity.</p>
        </div>

        {error && <div className="rounded-md bg-red-50 p-4 text-sm text-red-600">{error}</div>}

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <StatCard key={stat.title} {...stat} />
          ))}
        </div>

        <Card>
          <CardHeader className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <CardTitle>User Management</CardTitle>
            <div className="flex flex-wrap gap-3">
              <label className="flex items-center gap-2 text-sm text-gray-600">
                Role
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value as 'ALL' | Role)}
                  className="rounded-md border border-gray-300 bg-white px-2 py-1 text-sm"
                >
                  <option value="ALL">All roles</option>
                  <option value="SHIPPER">Shipper</option>
                  <option value="FORWARDER">Forwarder</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </label>
              <label className="flex items-center gap-2 text-sm text-gray-600">
                Status
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as 'ALL' | UserStatus)}
                  className="rounded-md border border-gray-300 bg-white px-2 py-1 text-sm"
                >
                  <option value="ALL">All statuses</option>
                  <option value="ACTIVE">Active</option>
                  <option value="PENDING">Pending</option>
                  <option value="SUSPENDED">Suspended</option>
                </select>
              </label>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="py-8 text-center text-gray-500">Loading users...</div>
            ) : filteredUsers.length === 0 ? (
              <div className="py-8 text-center text-gray-500">No users match the selected filters.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-xs uppercase text-gray-700">
                    <tr>
                      <th className="px-4 py-3">User</th>
                      <th className="px-4 py-3">Email</th>
                      <th className="px-4 py-3">Company</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Joined</th>
                      <th className="px-4 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((user) => {
                      const isBusy = busyUserId === user.id;
                      const isSelf = user.id === currentUser?.id;
                      return (
                        <tr key={user.id} className="border-b bg-white hover:bg-gray-50">
                          <td className="px-4 py-3 font-medium text-gray-900">{user.name}</td>
                          <td className="px-4 py-3 text-gray-600">{user.email}</td>
                          <td className="px-4 py-3 text-gray-600">{user.companyName || '-'}</td>
                          <td className="px-4 py-3">{ROLE_LABELS[user.role]}</td>
                          <td className="px-4 py-3">
                            <span
                              className={`rounded-full px-2 py-1 text-xs font-medium ${STATUS_STYLES[user.status]}`}
                            >
                              {user.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-gray-600">
                            {format(new Date(user.createdAt), 'MMM d, yyyy')}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap gap-2">
                              {user.status !== 'ACTIVE' && (
                                <Button
                                  type="button"
                                  className="px-3 py-1.5 text-xs"
                                  isLoading={isBusy}
                                  disabled={busyUserId !== null}
                                  onClick={() => handleStatusChange(user.id, 'ACTIVE')}
                                >
                                  Activate
                                </Button>
                              )}
                              {user.status !== 'SUSPENDED' && !isSelf && (
                                <Button
                                  type="button"
                                  variant="secondary"
                                  className="px-3 py-1.5 text-xs"
                                  isLoading={isBusy}
                                  disabled={busyUserId !== null}
                                  onClick={() => handleStatusChange(user.id, 'SUSPENDED')}
                                >
                                  Suspend
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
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
