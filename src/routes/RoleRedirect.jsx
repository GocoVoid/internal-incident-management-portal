// src/routes/RoleRedirect.jsx
//
// Reads the normalized role from AuthContext and redirects to the correct dashboard.
// AuthContext already maps backend "USER" → "EMPLOYEE" via normalizeRole().

import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ROLE_ROUTES = {
  EMPLOYEE:      '/dashboard/employee',
  SUPPORT_STAFF: '/dashboard/support',
  MANAGER:       '/dashboard/manager',
  ADMIN:         '/dashboard/admin',
};

export default function RoleRedirect() {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  const destination = ROLE_ROUTES[user.role] ?? '/dashboard/employee';
  return <Navigate to={destination} replace />;
}
