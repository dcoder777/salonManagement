import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/AdminDashboard';
import BillingPage from './pages/BillingPage';
import ServicesPage from './pages/ServicesPage';
import StaffDirectoryPage from './pages/StaffDirectoryPage';
import AttendanceLeavesPage from './pages/AttendanceLeavesPage';
import PayrollPage from './pages/PayrollPage';
import SettingsPage from './pages/SettingsPage';
import StaffDashboard from './pages/StaffDashboard';
import StaffAttendancePage from './pages/StaffAttendancePage';
import StaffLeavesPage from './pages/StaffLeavesPage';

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'admin' ? '/admin' : '/staff'} replace />;
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<HomeRedirect />} />

            <Route
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              {/* Shared (Admin & Staff) */}
              <Route path="/billing" element={<BillingPage />} />
              <Route path="/services" element={<ServicesPage />} />

              {/* Admin Only */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/staff-directory"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <StaffDirectoryPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/attendance-leaves"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AttendanceLeavesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/payroll"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <PayrollPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/settings"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <SettingsPage />
                  </ProtectedRoute>
                }
              />

              {/* Staff Only */}
              <Route
                path="/staff"
                element={
                  <ProtectedRoute allowedRoles={['staff']}>
                    <StaffDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-attendance"
                element={
                  <ProtectedRoute allowedRoles={['staff']}>
                    <StaffAttendancePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-leaves"
                element={
                  <ProtectedRoute allowedRoles={['staff']}>
                    <StaffLeavesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-commissions"
                element={
                  <ProtectedRoute allowedRoles={['staff']}>
                    <StaffDashboard />
                  </ProtectedRoute>
                }
              />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}
