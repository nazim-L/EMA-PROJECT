import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './auth/AuthProvider';
import ProtectedRoute from './auth/ProtectedRoute';
import CentreLayout from './layouts/CentreLayout';
import CentreSrLayout from './centre-sr/components/Layout/CentreSrLayout';
import DashboardPage from './centre/pages/DashboardPage';
import CentreSrDashboard from './centre-sr/pages/DashboardPage';
import InfrastructurePage from './centre-sr/pages/InfrastructurePage';

import SrOperationsPage from './centre-sr/pages/SrOperationsPage';
import SrDetailsPage from './centre-sr/pages/SrDetailsPage';
import CommunesPage from './centre/pages/CommunesPage';
import CommuneStaticsPage from './centre/pages/CommuneStaticsPage';
import DailyDataPage from './centre/pages/DailyDataPage';
import DailyConsolidatedPage from './centre/pages/DailyConsolidatedPage';
import WeeklyDataPage from './centre/pages/WeeklyDataPage';
import WeeklyConsolidatedPage from './centre/pages/WeeklyConsolidatedPage';
import PointsNoirsPage from './centre/pages/PointsNoirsPage';
import UniteRoutes from './unite/routes';
import ZoneRoutes from './zone/routes';
import DgRoutes from './dg/routes';
import { Login } from './pages';
import { useAuth } from './auth/AuthProvider';

// Admin Level 0 Components
import AdminLayout from './admin/layouts/AdminLayout';
import AdminDashboard from './admin/pages/AdminDashboard';
import EMAStructure from './admin/pages/EMAStructure';
import UsersManagementSimple from './admin/pages/UsersManagementSimple';

/**
 * Root redirection component based on user role and authentication status
 * @returns {JSX.Element|null} Navigation redirect or null
 */
const RootRedirect = () => {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;

  const role = user?.role?.slug || user?.role?.name;

  if (role === 'dg_admin') return <Navigate to="/dg/dashboard" replace />;
  if (role === 'admin') return <Navigate to="/admin/dashboard" replace />;
  if (role === 'zone_admin') return <Navigate to="/zone/dashboard" replace />;
  if (role === 'unite_admin') return <Navigate to="/unite/dashboard" replace />;
  if (role === 'centre_sr_admin' || role === 'centre_sr_user') return <Navigate to="/centre-sr/dashboard" replace />;

  return <Navigate to="/dashboard" replace />;
};

/**
 * Main Application component defining the routing and providers
 * @returns {JSX.Element}
 */
function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<RootRedirect />} />

          {/* Module Centre (Existing) */}
          <Route element={<ProtectedRoute />}>
            <Route element={<CentreLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/communes" element={<CommunesPage />} />
              <Route path="/communes/:id/statics" element={<CommuneStaticsPage />} />
              <Route path="/daily" element={<DailyDataPage />} />
              <Route path="/daily/consolidated" element={<DailyConsolidatedPage />} />
              <Route path="/weekly" element={<WeeklyDataPage />} />
              <Route path="/weekly/consolidated" element={<WeeklyConsolidatedPage />} />
              <Route path="/points-noirs" element={<PointsNoirsPage />} />
            </Route>
          </Route>

          {/* Module Centre SR (New) */}
          <Route element={<ProtectedRoute />}>
            <Route element={<CentreSrLayout />}>
              <Route path="/centre-sr" element={<Navigate to="/centre-sr/dashboard" replace />} />
              <Route path="/centre-sr/dashboard" element={<CentreSrDashboard />} />
              <Route path="/centre-sr/infrastructure" element={<InfrastructurePage />} />
              <Route path="/centre-sr/infrastructure/:id" element={<SrDetailsPage />} />

              {/* G.SR (Exploitation) */}
              <Route path="/centre-sr/exploitation" element={<SrOperationsPage />} />

              {/* Coûts - Redirect to same page but correct tab */}
              <Route path="/centre-sr/costs" element={<Navigate to="/centre-sr/exploitation?tab=costs" replace />} />

              {/* Redirect old path to prevent errors */}
              <Route path="/centre-sr/reports" element={<Navigate to="/centre-sr/exploitation" replace />} />
            </Route>
          </Route>

          {/* Module Niveau Unité (L2) */}
          <Route element={<ProtectedRoute />}>
            <Route path="/unite/*" element={<UniteRoutes />} />
          </Route>

          {/* Module Niveau Zone (L3) */}
          <Route element={<ProtectedRoute />}>
            <Route path="/zone/*" element={<ZoneRoutes />} />
          </Route>

          {/* Module Niveau DG (L4) */}
          <Route element={<ProtectedRoute />}>
            <Route path="/dg/*" element={<DgRoutes />} />
          </Route>

          {/* Module Admin (Level 0) */}
          <Route element={<ProtectedRoute />}>
             <Route element={<AdminLayout />}>
                <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/admin/structure" element={<EMAStructure />} />
                <Route path="/admin/users-management" element={<UsersManagementSimple />} />
                
                {/* Fallbacks / Redirects for old paths if any */}
                <Route path="/admin/users" element={<Navigate to="/admin/users-management" replace />} />
                <Route path="/admin/zones" element={<Navigate to="/admin/structure" replace />} />
                <Route path="/admin/unites" element={<Navigate to="/admin/structure" replace />} />
                <Route path="/admin/centres" element={<Navigate to="/admin/structure" replace />} />
                <Route path="/admin/centres-sr" element={<Navigate to="/admin/structure" replace />} />
                <Route path="/admin/assignments" element={<Navigate to="/admin/users-management" replace />} />
             </Route>
          </Route>

          {/* Global fallback to prevent blank pages on unknown URLs */}
          <Route path="*" element={<RootRedirect />} />

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
