// src/routes/PrivateRoute.jsx
//
// Protects routes that require authentication.
// AuthContext normalizes "USER" → "EMPLOYEE" before we ever get here.

import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ROLE_ROUTES = {
  EMPLOYEE:      '/dashboard/employee',
  SUPPORT_STAFF: '/dashboard/support',
  MANAGER:       '/dashboard/manager',
  ADMIN:         '/dashboard/admin',
};

export default function PrivateRoute({ children, allowedRoles = [] }) {
  const { user } = useAuth();
  const location = useLocation();

  // Not authenticated → go to /login, preserve intended destination
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Role check — only enforced when allowedRoles is non-empty
  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    const ownDashboard = ROLE_ROUTES[user.role] ?? '/dashboard/employee';
    return <Navigate to={ownDashboard} replace />;
  }

  return children;
}
