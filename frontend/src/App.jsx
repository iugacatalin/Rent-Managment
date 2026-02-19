import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import TenantDashboard from './pages/tenant/TenantDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import PropertiesPage from './pages/admin/PropertiesPage';
import PropertyDetailsPage from './pages/admin/PropertyDetailsPage';
import MaintenanceBoard from './pages/admin/MaintenanceBoard';
import TenantPage from './pages/admin/TenantPage';
import { Loader2 } from 'lucide-react';

const RequireAuth = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-indigo-500">
        <Loader2 className="animate-spin w-10 h-10" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

const RoleBasedRedirect = () => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return null;

  if (!user) return <Navigate to="/login" replace />;

  // Admin check (User ID 1 is admin/superuser from seed)
  // Ensure we compare numbers/strings correctly
  if (parseInt(user.user_id) === 1) {
    return <AdminDashboard />;
  }

  return <TenantDashboard />;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/"
            element={
              <RequireAuth>
                <RoleBasedRedirect />
              </RequireAuth>
            }
          />
          {/* Explicit routes */}
          <Route
            path="/admin"
            element={
              <RequireAuth>
                <AdminDashboard />
              </RequireAuth>
            }
          />
          <Route
            path="/admin/properties"
            element={
              <RequireAuth>
                <PropertiesPage />
              </RequireAuth>
            }
          />
          <Route
            path="/admin/properties/:id"
            element={
              <RequireAuth>
                <PropertyDetailsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/admin/maintenance"
            element={
              <RequireAuth>
                <MaintenanceBoard />
              </RequireAuth>
            }
          />
          <Route
            path="/admin/tenants/:id"
            element={
              <RequireAuth>
                <TenantPage />
              </RequireAuth>
            }
          />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
