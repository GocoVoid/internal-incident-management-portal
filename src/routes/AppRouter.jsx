// src/routes/AppRouter.jsx
//
// Route definitions for the full app.
// Auth state comes from useAuth() — no Redux.
// Bootstrapping spinner shown while sessionStorage rehydration resolves.
//
// Role mapping note:
//   Backend sends role = "USER" → AuthContext normalizes to "EMPLOYEE"
//   All route guards use the normalized EMPLOYEE/SUPPORT_STAFF/MANAGER/ADMIN values.

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useAuth }       from '../context/AuthContext';

import PrivateRoute      from './PrivateRoute';
import RoleRedirect      from './RoleRedirect';
import LoginPage         from '../features/auth/LoginPage';
import ResetPasswordPage from '../features/auth/ResetPasswordPage';

import EmployeeDashboard from '../features/dashboard/EmployeeDashboard';
import SupportDashboard  from '../features/dashboard/SupportDashboard';
import ManagerDashboard  from '../features/dashboard/ManagerDashboard';
import AdminDashboard    from '../features/dashboard/AdminDashboard';

import pratitiLogo from '../assets/pratiti_logo.png'

// ── Placeholder pages ─────────────────────────────────────────────────────────
const IncidentListPage   = () => <div style={{ padding: 32 }}>Incidents — coming soon</div>;
const CreateIncidentPage = () => <div style={{ padding: 32 }}>Create Incident — coming soon</div>;
const ReportsPage        = () => <div style={{ padding: 32 }}>Reports — coming soon</div>;
const UserManagementPage = () => <div style={{ padding: 32 }}>User Management — coming soon</div>;
const SlaConfigPage      = () => <div style={{ padding: 32 }}>SLA Config — coming soon</div>;
const NotFound           = () => (
  <div style={{ padding: 32, fontFamily: 'system-ui', color: '#475569' }}>
    404 — Page not found
  </div>
);

// ── Bootstrap loader ──────────────────────────────────────────────────────────
function BootstrapLoader() {
  return (
    <div style={{
      height: '100vh', width: '100vw',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      background: '#F8FAFC', gap: 16,
    }}>
      <img src={pratitiLogo} alt="Pratiti Logo" width={70} height={70} />
      <p style={{
        fontSize: 13, color: '#94A3B8',
        fontFamily: "'DM Sans', system-ui, sans-serif",
        letterSpacing: '0.04em',
      }}>
        Loading…
      </p>
      <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
    </div>
  );
}

// ── AppRouter ─────────────────────────────────────────────────────────────────
export default function AppRouter() {
  const { user, bootstrapping } = useAuth();

  // Block all routes until sessionStorage rehydration + token refresh resolves
  if (bootstrapping) return <BootstrapLoader />;

  return (
    <BrowserRouter>
      <Routes>

        {/* ── Public ───────────────────────────────────────────────────── */}
        <Route path="/login"
          element={user ? <RoleRedirect /> : <LoginPage />}
        />
        <Route path="/reset-password"
          element={<PrivateRoute><ResetPasswordPage /></PrivateRoute>}
        />

        {/* ── Employee (role USER from backend → normalized to EMPLOYEE) ── */}
        <Route path="/dashboard/employee"
          element={<PrivateRoute allowedRoles={['EMPLOYEE']}><EmployeeDashboard /></PrivateRoute>}
        />

        {/* ── Support Staff ────────────────────────────────────────────── */}
        <Route path="/dashboard/support"
          element={<PrivateRoute allowedRoles={['SUPPORT_STAFF']}><SupportDashboard /></PrivateRoute>}
        />

        {/* ── Manager ──────────────────────────────────────────────────── */}
        <Route path="/dashboard/manager"
          element={<PrivateRoute allowedRoles={['MANAGER']}><ManagerDashboard /></PrivateRoute>}
        />
        <Route path="/reports"
          element={<PrivateRoute allowedRoles={['MANAGER', 'ADMIN']}><ReportsPage /></PrivateRoute>}
        />

        {/* ── Admin ────────────────────────────────────────────────────── */}
        <Route path="/dashboard/admin"
          element={<PrivateRoute allowedRoles={['ADMIN']}><AdminDashboard /></PrivateRoute>}
        />
        <Route path="/admin/users"
          element={<PrivateRoute allowedRoles={['ADMIN']}><UserManagementPage /></PrivateRoute>}
        />
        <Route path="/admin/sla-config"
          element={<PrivateRoute allowedRoles={['ADMIN']}><SlaConfigPage /></PrivateRoute>}
        />

        {/* ── Shared protected ─────────────────────────────────────────── */}
        <Route path="/incidents"
          element={<PrivateRoute><IncidentListPage /></PrivateRoute>}
        />
        <Route path="/incidents/new"
          element={<PrivateRoute><CreateIncidentPage /></PrivateRoute>}
        />

        {/* ── Root + fallback ──────────────────────────────────────────── */}
        <Route path="/"  element={<RoleRedirect />} />
        <Route path="*"  element={<NotFound />} />

      </Routes>
    </BrowserRouter>
  );
}
