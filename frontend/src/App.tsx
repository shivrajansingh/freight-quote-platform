import { Navigate, Outlet, Route, Routes, BrowserRouter as Router } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthProvider';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import { ShipperDashboard } from './pages/dashboard/ShipperDashboard';
import { ForwarderDashboard } from './pages/dashboard/ForwarderDashboard';
import { AdminDashboard } from './pages/dashboard/AdminDashboard';
import { CreateShipmentPage } from './pages/shipments/CreateShipmentPage';
import { ShipmentListPage } from './pages/shipments/ShipmentListPage';
import { ShipmentDetailsPage } from './pages/shipments/ShipmentDetailsPage';

const NotFound = () => (
  <div className="flex min-h-screen items-center justify-center text-gray-500">404 - Page not found</div>
);

const ProtectedRoute = ({ allowedRoles }: { allowedRoles?: string[] }) => {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <div className="flex min-h-screen items-center justify-center text-gray-500">Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

const DashboardRedirect = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div className="flex min-h-screen items-center justify-center text-gray-500">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  switch (user.role) {
    case 'SHIPPER':
      return <Navigate to="/dashboard/shipper" replace />;
    case 'FORWARDER':
      return <Navigate to="/dashboard/forwarder" replace />;
    case 'ADMIN':
      return <Navigate to="/dashboard/admin" replace />;
    default:
      return <Navigate to="/login" replace />;
  }
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<DashboardRedirect />} />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/shipments" element={<ShipmentListPage />} />
            <Route path="/shipments/:id" element={<ShipmentDetailsPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['SHIPPER']} />}>
            <Route path="/dashboard/shipper" element={<ShipperDashboard />} />
            <Route path="/shipments/create" element={<CreateShipmentPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['FORWARDER']} />}>
            <Route path="/dashboard/forwarder" element={<ForwarderDashboard />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
            <Route path="/dashboard/admin" element={<AdminDashboard />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
