// src/api/endpoints.js
// Single source of truth for all backend API endpoint paths.

export const API = {

  // ── Auth ───────────────────────────────────────────────────────────────────
  AUTH: {
    LOGIN:          '/auth/login',
    LOGOUT:         '/auth/logout',
    ME:             '/auth/me',              // optional — not used in token flow
    REFRESH:        '/auth/refresh',         // POST { refreshToken } → { accessToken, refreshToken }
    RESET_PASSWORD: '/auth/reset-password',
  },

  // ── Incidents ──────────────────────────────────────────────────────────────
  INCIDENTS: {
    LIST:          '/incidents',
    CREATE:        '/incidents',
    DETAIL:        (id) => `/incidents/${id}`,
    ASSIGN:        (id) => `/incidents/${id}/assign`,
    UPDATE_STATUS: (id) => `/incidents/${id}/status`,
  },

  // ── Comments ───────────────────────────────────────────────────────────────
  COMMENTS: {
    LIST:   (incidentId) => `/incidents/${incidentId}/comments`,
    CREATE: (incidentId) => `/incidents/${incidentId}/comments`,
  },

  // ── Attachments ────────────────────────────────────────────────────────────
  ATTACHMENTS: {
    UPLOAD:   (incidentId)          => `/incidents/${incidentId}/attachments`,
    DOWNLOAD: (incidentId, fileId)  => `/incidents/${incidentId}/attachments/${fileId}`,
  },

  // ── Notifications ──────────────────────────────────────────────────────────
  NOTIFICATIONS: {
    LIST:         '/notifications',
    MARK_READ:    (id) => `/notifications/${id}/read`,
    MARK_ALL_READ: '/notifications/read-all',
  },

  // ── Dashboard ──────────────────────────────────────────────────────────────
  DASHBOARD: {
    EMPLOYEE: '/dashboard/employee',
    SUPPORT:  '/dashboard/support',
    MANAGER:  '/dashboard/manager',
    ADMIN:    '/dashboard/admin',
  },

  // ── Reports ────────────────────────────────────────────────────────────────
  REPORTS: {
    SUMMARY:    '/reports/summary',
    EXPORT_CSV: '/reports/export',
  },

  // ── Users (Admin only) ─────────────────────────────────────────────────────
  USERS: {
    LIST:       '/admin/users',
    CREATE:     '/admin/users',
    DETAIL:     (id) => `/admin/users/${id}`,
    UPDATE:     (id) => `/admin/users/${id}`,
    DEACTIVATE: (id) => `/admin/users/${id}/deactivate`,
    REACTIVATE: (id) => `/admin/users/${id}/reactivate`,
  },

  // ── SLA Config (Admin only) ────────────────────────────────────────────────
  SLA_CONFIG: {
    LIST:   '/admin/sla-config',
    UPDATE: (id) => `/admin/sla-config/${id}`,
  },
};
