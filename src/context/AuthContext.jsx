// src/context/AuthContext.jsx
//
// Handles token-based authentication using the actual backend response:
// {
//   accessToken, refreshToken, tokenType, email,
//   name, role, department, expiresIn
// }
//
// Token storage:
//   accessToken  → in-memory only (_accessToken in apiClient.js)
//   refreshToken → sessionStorage (survives refresh, cleared on tab close)
//   user object  → sessionStorage (for page-refresh rehydration, no /auth/me needed)
//
// Role mapping (backend → frontend):
//   USER          → EMPLOYEE
//   SUPPORT_STAFF → SUPPORT_STAFF
//   MANAGER       → MANAGER
//   ADMIN         → ADMIN

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  apiClient,
  ApiError,
  setAccessToken,
  setRefreshToken,
  persistUser,
  getPersistedUser,
  clearSession,
  setOnUnauthorized,
} from '../api/apiClient';
import { API } from '../api/endpoints';

// ─── Context ──────────────────────────────────────────────────────────────────
const AuthContext = createContext(null);

// ─── Role normalizer ──────────────────────────────────────────────────────────
// Maps backend role strings to the frontend RBAC roles used throughout the app.
const ROLE_MAP = {
  USER:         'EMPLOYEE',      // backend sends USER, frontend uses EMPLOYEE
  EMPLOYEE:     'EMPLOYEE',
  SUPPORT:      'SUPPORT_STAFF',
  SUPPORT_STAFF:'SUPPORT_STAFF',
  MANAGER:      'MANAGER',
  ADMIN:        'ADMIN',
};

function normalizeRole(raw) {
  return ROLE_MAP[raw?.toUpperCase()] ?? raw ?? 'EMPLOYEE';
}

// ─── Response normalizer ──────────────────────────────────────────────────────
// Converts the backend login response into a consistent user object.
// Backend response shape:
// {
//   accessToken, refreshToken, tokenType,
//   email, name, role, department, expiresIn
// }
function normalizeLoginResponse(data) {
  if (!data) throw new Error('Empty response from server.');

  // Extract tokens
  const accessToken  = data.accessToken  ?? data.access_token  ?? null;
  const refreshToken = data.refreshToken ?? data.refresh_token ?? null;

  if (!accessToken) throw new Error('No access token in response.');

  // Build normalized user object
  const user = {
    id:           data.id           ?? data.userId       ?? null,
    email:        data.email        ?? '',
    // 'name' from backend maps to fullName in our frontend
    fullName:     data.name         ?? data.fullName     ?? data.full_name ?? '',
    // Keep email as username fallback since backend uses email-based login
    username:     data.username     ?? data.email        ?? '',
    role:         normalizeRole(data.role),
    department:   data.department   ?? data.dept         ?? '',
    isFirstLogin: data.isFirstLogin ?? data.is_first_login ?? false,
    expiresIn:    data.expiresIn    ?? data.expires_in   ?? 86400,
  };

  return { accessToken, refreshToken, user };
}

// ─── Error message mapper ─────────────────────────────────────────────────────
function mapLoginError(err) {
  if (!(err instanceof ApiError)) return err.message ?? 'Something went wrong. Please try again.';

  const status  = err.status;
  const message = (err.message ?? '').toLowerCase();

  if (status === 401) {
    if (message.includes('locked'))
      return 'Account locked. Try again in 15 minutes.';
    if (message.includes('inactive') || message.includes('deactivated'))
      return 'Your account is inactive. Contact Admin.';
    return 'Invalid email or password.';
  }
  if (status === 403) return 'Your account is inactive. Contact Admin.';
  if (status === 429) return 'Too many requests. Please wait a moment and try again.';
  if (status >= 500)  return 'Server error. Please try again later.';
  if (status === 0)   return err.message;
  return 'Something went wrong. Please try again.';
}

// ─── AuthProvider ─────────────────────────────────────────────────────────────
export function AuthProvider({ children }) {
  const [user,          setUserState]     = useState(null);
  const [loading,       setLoading]       = useState(false);
  const [bootstrapping, setBootstrapping] = useState(true);
  const [error,         setError]         = useState(null);

  // ── Page-refresh rehydration ───────────────────────────────────────────────
  // On mount, check sessionStorage for a persisted user + refresh token.
  // If found, attempt a silent token refresh to get a fresh accessToken.
  // This replaces the GET /auth/me pattern — no HttpOnly cookie needed.
  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      const savedUser = getPersistedUser();

      if (!savedUser) {
        // No saved session at all → go straight to login
        if (!cancelled) setBootstrapping(false);
        return;
      }

      // Saved user exists — try to get a fresh access token via refresh
      try {
        const refreshToken = sessionStorage.getItem('iimp_refresh_token');
        if (!refreshToken) throw new Error('No refresh token');

        const data = await apiClient.post(API.AUTH.REFRESH, { refreshToken });
        const newAccessToken = data.accessToken ?? data.access_token;

        if (!newAccessToken) throw new Error('Invalid refresh response');

        setAccessToken(newAccessToken);
        if (data.refreshToken ?? data.refresh_token) {
          setRefreshToken(data.refreshToken ?? data.refresh_token);
        }

        if (!cancelled) setUserState(savedUser);
      } catch {
        // Refresh failed — clear everything, redirect to login
        clearSession();
        if (!cancelled) setUserState(null);
      } finally {
        if (!cancelled) setBootstrapping(false);
      }
    }

    bootstrap();
    return () => { cancelled = true; };
  }, []);

  // ── Register 401 handler ──────────────────────────────────────────────────
  useEffect(() => {
    setOnUnauthorized(() => {
      clearSession();
      setUserState(null);
      setBootstrapping(false);
    });
  }, []);

  // ── login ─────────────────────────────────────────────────────────────────
  // credentials: { email, password } — backend uses email-based login
  const login = useCallback(async (credentials) => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiClient.post(API.AUTH.LOGIN, credentials);
      const { accessToken, refreshToken, user } = normalizeLoginResponse(data);

      // Store tokens
      setAccessToken(accessToken);
      setRefreshToken(refreshToken);

      // Persist user for page-refresh rehydration
      persistUser(user);

      setUserState(user);
      return { success: true, user };
    } catch (err) {
      const msg = mapLoginError(err);
      setError(msg);
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  }, []);

  // ── logout ────────────────────────────────────────────────────────────────
  const logout = useCallback(async () => {
    try {
      // Best-effort server-side invalidation
      await apiClient.post(API.AUTH.LOGOUT);
    } catch {
      // Swallow — clear local state regardless
    } finally {
      clearSession();
      setUserState(null);
    }
  }, []);

  // ── setUser ───────────────────────────────────────────────────────────────
  // Used by ResetPasswordPage to flip isFirstLogin → false
  const setUser = useCallback((updatedUser) => {
    setUserState(updatedUser);
    persistUser(updatedUser);
  }, []);

  // ── clearError ────────────────────────────────────────────────────────────
  const clearError = useCallback(() => setError(null), []);

  // ── resetPassword ─────────────────────────────────────────────────────────
  const resetPassword = useCallback(async (payload) => {
    return await apiClient.post(API.AUTH.RESET_PASSWORD, payload);
  }, []);

  const value = {
    user,
    loading,
    bootstrapping,
    error,
    login,
    logout,
    setUser,
    clearError,
    resetPassword,
    isAuthenticated: user !== null,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// ─── useAuth hook ─────────────────────────────────────────────────────────────
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
