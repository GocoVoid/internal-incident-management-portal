// src/context/DashboardContext.jsx
//
// Replaces: dashboardSlice.js + dashboardService.js
//
// Provides dashboard data fetching and state for all four roles via Context.
// Each dashboard component calls the relevant fetch function on mount.
// Results are cached per-role so navigating away and back doesn't re-fetch.
//
// Exposed via useDashboard():
//   employee  : { data, loading, error }
//   support   : { data, loading, error }
//   manager   : { data, loading, error }
//   admin     : { data, loading, error }
//   fetchEmployee(), fetchSupport(), fetchManager(), fetchAdmin()

import { createContext, useContext, useState, useCallback } from 'react';
import { apiClient, ApiError } from '../api/apiClient';
import { API } from '../api/endpoints';

// ─── Context ──────────────────────────────────────────────────────────────────
const DashboardContext = createContext(null);

// ─── Initial async state shape ────────────────────────────────────────────────
const initialState = { data: null, loading: false, error: null };

// ─── DashboardProvider ────────────────────────────────────────────────────────
export function DashboardProvider({ children }) {
  const [employee, setEmployee] = useState({ ...initialState });
  const [support,  setSupport]  = useState({ ...initialState });
  const [manager,  setManager]  = useState({ ...initialState });
  const [admin,    setAdmin]    = useState({ ...initialState });

  // ── Generic fetch helper ──────────────────────────────────────────────────
  // Avoids duplicate in-flight requests by checking loading state first.
  function makeFetcher(setter, endpoint) {
    return async (force = false) => {
      setter(prev => {
        // Skip if already loading, or data exists and not forced
        if (prev.loading || (prev.data && !force)) return prev;
        return { ...prev, loading: true, error: null };
      });

      try {
        const data = await apiClient.get(endpoint);
        setter({ data, loading: false, error: null });
      } catch (err) {
        const message = err instanceof ApiError
          ? err.message
          : 'Failed to load dashboard. Please try again.';
        setter(prev => ({ ...prev, loading: false, error: message }));
      }
    };
  }

  const fetchEmployee = useCallback(makeFetcher(setEmployee, API.DASHBOARD.EMPLOYEE), []);
  const fetchSupport  = useCallback(makeFetcher(setSupport,  API.DASHBOARD.SUPPORT),  []);
  const fetchManager  = useCallback(makeFetcher(setManager,  API.DASHBOARD.MANAGER),  []);
  const fetchAdmin    = useCallback(makeFetcher(setAdmin,    API.DASHBOARD.ADMIN),    []);

  // ── clearDashboard — reset a role's state (e.g. on logout) ───────────────
  const clearAll = useCallback(() => {
    setEmployee({ ...initialState });
    setSupport({ ...initialState });
    setManager({ ...initialState });
    setAdmin({ ...initialState });
  }, []);

  const value = {
    employee, fetchEmployee,
    support,  fetchSupport,
    manager,  fetchManager,
    admin,    fetchAdmin,
    clearAll,
  };

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  );
}

// ─── useDashboard hook ────────────────────────────────────────────────────────
export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error('useDashboard must be used inside <DashboardProvider>');
  return ctx;
}
