// src/utils/colorUtils.js
// ─────────────────────────────────────────────────────────────────────────────
// IIMP Color Utility Module — Brand: Pratiti Technologies
//
// Single source of truth for all programmatic color usage in the app.
// CSS class names map to rules defined in src/styles/theme.css.
// Hardcoded hex values are provided for canvas-based APIs (Recharts, Chart.js)
// which cannot read CSS custom properties.
//
// Exports:
//   BRAND                  — Pratiti brand hex values
//   STATUS_COLORS          — per-status bg / text / border hex triplets
//   PRIORITY_COLORS        — per-priority bg / text / border hex triplets
//   SLA_COLORS             — SLA heatmap spectrum hex values
//   TOAST_COLORS           — toast / alert feedback hex values
//   NEUTRAL                — neutral surface, text, border hex values
//   CHART_COLORS           — flat hex map for chart datasets
//   STATUS_BADGE_CLASS     — status string → CSS className
//   PRIORITY_BADGE_CLASS   — priority string → CSS className
//   ROLE_COLORS            — role string → accent color hex
//   slaHeatmapClass()      — % remaining → CSS className
//   slaHeatmapHex()        — % remaining → hex color (for inline styles / charts)
//   getStatusColor()       — status + key → hex value
//   getPriorityColor()     — priority + key → hex value
//   getToastColor()        — type + key → hex value
//   formatStatusLabel()    — status string → display label
//   formatPriorityLabel()  — priority string → display label
//   formatRoleLabel()      — role string → display label
// ─────────────────────────────────────────────────────────────────────────────


// ═══════════════════════════════════════════════════════════════════════════════
// 1. BRAND — Pratiti Technologies logo colors
// ═══════════════════════════════════════════════════════════════════════════════
export const BRAND = {
  primary:        '#1A5FA8',   // Logo wordmark blue — Navbar, Sidebar, primary buttons
  primaryHover:   '#1E3A6E',   // Button hover, active nav items
  primaryDark:    '#1E3A6E',   // Pressed states, sidebar active bg

  secondary:      '#29ABE2',   // Sky-blue left petal — links, secondary buttons, active stripe
  secondaryHover: '#1A91C7',   // Hover on secondary elements
  secondaryLight: '#E0F4FC',   // Ghost hover background for secondary buttons

  accentViolet:   '#8B3FA8',   // Right petal — Admin role accents, category bars
  accentPink:     '#C0439A',   // Bottom petal — Manager role accents, decorative use

  // Deep Space Navy — left panel gradient (LoginPage, ResetPasswordPage, Sidebar, Topbar)
  navyStart:      '#0D2E5C',   // Topbar background
  navySidebar:    '#0A1F3F',   // Sidebar background
  navyDeep:       '#071529',   // Sidebar active item background, gradient end
};


// ═══════════════════════════════════════════════════════════════════════════════
// 2. STATUS COLORS
// Each status has three values: main (icon/border), bg (badge fill), text (badge text)
// Keys match ticket statuses: OPEN | IN_PROGRESS | RESOLVED | CLOSED
// ═══════════════════════════════════════════════════════════════════════════════
export const STATUS_COLORS = {
  OPEN: {
    main:   '#0EA5E9',
    bg:     '#E0F2FE',
    text:   '#0369A1',
    border: '#BAE6FD',
  },
  IN_PROGRESS: {
    main:   '#F59E0B',
    bg:     '#FEF3C7',
    text:   '#92400E',
    border: '#FDE68A',
  },
  RESOLVED: {
    main:   '#10B981',
    bg:     '#D1FAE5',
    text:   '#065F46',
    border: '#A7F3D0',
  },
  CLOSED: {
    main:   '#64748B',
    bg:     '#F1F5F9',
    text:   '#334155',
    border: '#CBD5E1',
  },
};


// ═══════════════════════════════════════════════════════════════════════════════
// 3. PRIORITY COLORS
// Keys match ticket priorities: LOW | MEDIUM | HIGH | CRITICAL
// ═══════════════════════════════════════════════════════════════════════════════
export const PRIORITY_COLORS = {
  LOW: {
    main:   '#10B981',
    bg:     '#D1FAE5',
    text:   '#065F46',
    border: '#A7F3D0',
  },
  MEDIUM: {
    main:   '#F59E0B',
    bg:     '#FEF3C7',
    text:   '#92400E',
    border: '#FDE68A',
  },
  HIGH: {
    main:   '#F97316',
    bg:     '#FEF3C7',
    text:   '#78350F',
    border: '#FED7AA',
  },
  CRITICAL: {
    main:   '#EF4444',
    bg:     '#FEE2E2',
    text:   '#991B1B',
    border: '#FECACA',
  },
};


// ═══════════════════════════════════════════════════════════════════════════════
// 4. SLA HEATMAP SPECTRUM
// Used in SlaHeatmap.jsx, SlaCountdownBadge.jsx, progress bars
// ═══════════════════════════════════════════════════════════════════════════════
export const SLA_COLORS = {
  safe: {
    main:   '#10B981',   // > 50% time remaining
    bg:     '#D1FAE5',
    text:   '#065F46',
    label:  'On Track',
  },
  caution: {
    main:   '#F59E0B',   // 25–50% time remaining
    bg:     '#FEF3C7',
    text:   '#92400E',
    label:  'Caution',
  },
  urgent: {
    main:   '#F97316',   // 10–25% time remaining
    bg:     '#FFEDD5',
    text:   '#9A3412',
    label:  'Urgent',
  },
  breached: {
    main:   '#EF4444',   // 0% or past deadline
    bg:     '#FEE2E2',
    text:   '#991B1B',
    label:  'SLA Breached',
  },
};


// ═══════════════════════════════════════════════════════════════════════════════
// 5. TOAST / ALERT FEEDBACK COLORS
// Used in Toast.jsx and inline alert banners
// ═══════════════════════════════════════════════════════════════════════════════
export const TOAST_COLORS = {
  success: {
    main:   '#10B981',
    bg:     '#D1FAE5',
    text:   '#065F46',
    border: '#A7F3D0',
  },
  error: {
    main:   '#EF4444',
    bg:     '#FEE2E2',
    text:   '#991B1B',
    border: '#FECACA',
  },
  warning: {
    main:   '#F59E0B',
    bg:     '#FEF3C7',
    text:   '#92400E',
    border: '#FDE68A',
  },
  info: {
    main:   '#0EA5E9',
    bg:     '#E0F2FE',
    text:   '#0369A1',
    border: '#BAE6FD',
  },
};


// ═══════════════════════════════════════════════════════════════════════════════
// 6. NEUTRAL PALETTE
// Surfaces, text hierarchy, borders — matches theme.css tokens exactly
// ═══════════════════════════════════════════════════════════════════════════════
export const NEUTRAL = {
  bgApp:         '#F8FAFC',   // Main app background
  bgSurface:     '#FFFFFF',   // Cards, tables, forms, modals
  bgSubtle:      '#F1F5F9',   // Hover rows, disabled inputs

  textPrimary:   '#0F172A',   // Headers, ticket titles, body text
  textSecondary: '#475569',   // Subtext, timestamps, table headers
  textMuted:     '#94A3B8',   // Placeholders, hints
  textInverse:   '#FFFFFF',   // Text on dark navy backgrounds

  border:        '#E2E8F0',   // Input borders, row dividers
  borderStrong:  '#CBD5E1',   // Focused input outlines
};


// ═══════════════════════════════════════════════════════════════════════════════
// 7. ROLE ACCENT COLORS
// Used for role chips, avatar backgrounds, role-specific UI highlights
// ═══════════════════════════════════════════════════════════════════════════════
export const ROLE_COLORS = {
  EMPLOYEE:      { main: '#0EA5E9', bg: '#E0F2FE', text: '#0369A1' },   // Sky blue
  SUPPORT_STAFF: { main: '#10B981', bg: '#D1FAE5', text: '#065F46' },   // Green
  MANAGER:       { main: '#C0439A', bg: '#FCE7F3', text: '#831843' },   // Magenta petal
  ADMIN:         { main: '#8B3FA8', bg: '#F3E8FF', text: '#581C87' },   // Violet petal
};


// ═══════════════════════════════════════════════════════════════════════════════
// 8. CHART COLORS
// Flat hex map for Recharts / Chart.js — canvas cannot read CSS variables
// ═══════════════════════════════════════════════════════════════════════════════
export const CHART_COLORS = {
  // Brand
  primary:        '#1A5FA8',
  secondary:      '#29ABE2',
  accentViolet:   '#8B3FA8',
  accentPink:     '#C0439A',

  // Status series (use for stacked / grouped charts by status)
  open:           '#0EA5E9',
  inProgress:     '#F59E0B',
  resolved:       '#10B981',
  closed:         '#64748B',
  critical:       '#EF4444',

  // Priority series
  low:            '#10B981',
  medium:         '#F59E0B',
  high:           '#F97316',

  // SLA spectrum (use for heatmap fills)
  slaSafe:        '#10B981',
  slaCaution:     '#F59E0B',
  slaUrgent:      '#F97316',
  slaBreached:    '#EF4444',

  // Neutral / structural
  grid:           '#E2E8F0',   // Chart grid lines
  axis:           '#94A3B8',   // Axis tick labels
  tooltipBg:      '#0F172A',   // Dark tooltip background
  tooltipText:    '#FFFFFF',

  // Multi-series palette (use when plotting multiple independent datasets)
  series: [
    '#1A5FA8',   // Pratiti blue
    '#29ABE2',   // Sky blue
    '#10B981',   // Green
    '#F59E0B',   // Amber
    '#8B3FA8',   // Violet
    '#C0439A',   // Magenta
    '#F97316',   // Orange
    '#64748B',   // Slate
  ],
};


// ═══════════════════════════════════════════════════════════════════════════════
// 9. CSS CLASS NAME MAPS
// Maps domain strings → className strings from theme.css
// Usage: <span className={STATUS_BADGE_CLASS['OPEN']} />
// ═══════════════════════════════════════════════════════════════════════════════

export const STATUS_BADGE_CLASS = {
  OPEN:        'badge badge-open',
  IN_PROGRESS: 'badge badge-in-progress',
  RESOLVED:    'badge badge-resolved',
  CLOSED:      'badge badge-closed',
};

export const PRIORITY_BADGE_CLASS = {
  LOW:      'badge badge-priority-low',
  MEDIUM:   'badge badge-priority-medium',
  HIGH:     'badge badge-priority-high',
  CRITICAL: 'badge badge-priority-critical',
};


// ═══════════════════════════════════════════════════════════════════════════════
// 10. UTILITY FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * slaHeatmapClass
 * Returns the CSS class name for SLA heatmap cells / pills.
 * Used in: SlaHeatmap.jsx, SlaCountdownBadge.jsx, SupportDashboard.jsx
 *
 * @param {number} percentRemaining — 0 to 100 (0 = breached, 100 = full time left)
 * @returns {'sla-safe'|'sla-caution'|'sla-urgent'|'sla-breached'}
 */
export function slaHeatmapClass(percentRemaining) {
  if (percentRemaining <= 0)  return 'sla-breached';
  if (percentRemaining <= 25) return 'sla-urgent';
  if (percentRemaining <= 50) return 'sla-caution';
  return 'sla-safe';
}

/**
 * slaHeatmapHex
 * Returns the main hex color for inline styles and chart fills.
 * Use this when a CSS class name is not sufficient (e.g. SVG stroke, chart fill).
 *
 * @param {number} percentRemaining — 0 to 100
 * @returns {string} hex color
 */
export function slaHeatmapHex(percentRemaining) {
  if (percentRemaining <= 0)  return SLA_COLORS.breached.main;
  if (percentRemaining <= 25) return SLA_COLORS.urgent.main;
  if (percentRemaining <= 50) return SLA_COLORS.caution.main;
  return SLA_COLORS.safe.main;
}

/**
 * slaHeatmapObject
 * Returns the full SLA color object { main, bg, text, label }
 * for rendering styled pills with matching background + text.
 *
 * @param {number} percentRemaining — 0 to 100
 * @returns {{ main: string, bg: string, text: string, label: string }}
 */
export function slaHeatmapObject(percentRemaining) {
  if (percentRemaining <= 0)  return SLA_COLORS.breached;
  if (percentRemaining <= 25) return SLA_COLORS.urgent;
  if (percentRemaining <= 50) return SLA_COLORS.caution;
  return SLA_COLORS.safe;
}

/**
 * getStatusColor
 * Returns a specific color value for a ticket status.
 *
 * @param {string} status — 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED'
 * @param {'main'|'bg'|'text'|'border'} key — which value to return
 * @returns {string} hex color, or '#94A3B8' as fallback
 *
 * @example
 * getStatusColor('OPEN', 'main')   // '#0EA5E9'
 * getStatusColor('RESOLVED', 'bg') // '#D1FAE5'
 */
export function getStatusColor(status, key = 'main') {
  return STATUS_COLORS[status]?.[key] ?? NEUTRAL.textMuted;
}

/**
 * getPriorityColor
 * Returns a specific color value for a ticket priority.
 *
 * @param {string} priority — 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
 * @param {'main'|'bg'|'text'|'border'} key
 * @returns {string} hex color
 *
 * @example
 * getPriorityColor('CRITICAL', 'main') // '#EF4444'
 * getPriorityColor('LOW', 'bg')        // '#D1FAE5'
 */
export function getPriorityColor(priority, key = 'main') {
  return PRIORITY_COLORS[priority]?.[key] ?? NEUTRAL.textMuted;
}

/**
 * getRoleColor
 * Returns a specific color value for a user role.
 *
 * @param {string} role — 'EMPLOYEE' | 'SUPPORT_STAFF' | 'MANAGER' | 'ADMIN'
 * @param {'main'|'bg'|'text'} key
 * @returns {string} hex color
 *
 * @example
 * getRoleColor('ADMIN', 'main') // '#8B3FA8'
 * getRoleColor('ADMIN', 'bg')   // '#F3E8FF'
 */
export function getRoleColor(role, key = 'main') {
  return ROLE_COLORS[role]?.[key] ?? NEUTRAL.textMuted;
}

/**
 * getToastColor
 * Returns a specific color value for a toast/alert type.
 *
 * @param {'success'|'error'|'warning'|'info'} type
 * @param {'main'|'bg'|'text'|'border'} key
 * @returns {string} hex color
 *
 * @example
 * getToastColor('error', 'bg')   // '#FEE2E2'
 * getToastColor('success', 'main') // '#10B981'
 */
export function getToastColor(type, key = 'main') {
  return TOAST_COLORS[type]?.[key] ?? NEUTRAL.textMuted;
}


// ═══════════════════════════════════════════════════════════════════════════════
// 11. LABEL FORMATTERS
// Converts raw enum strings → human-readable display labels
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * formatStatusLabel
 * @param {string} status
 * @returns {string}
 * @example formatStatusLabel('IN_PROGRESS') // 'In Progress'
 */
export function formatStatusLabel(status) {
  const map = {
    OPEN:        'Open',
    IN_PROGRESS: 'In Progress',
    RESOLVED:    'Resolved',
    CLOSED:      'Closed',
  };
  return map[status] ?? status;
}

/**
 * formatPriorityLabel
 * @param {string} priority
 * @returns {string}
 * @example formatPriorityLabel('CRITICAL') // 'Critical'
 */
export function formatPriorityLabel(priority) {
  if (!priority) return '—';
  return priority.charAt(0).toUpperCase() + priority.slice(1).toLowerCase();
}

/**
 * formatRoleLabel
 * @param {string} role
 * @returns {string}
 * @example formatRoleLabel('SUPPORT_STAFF') // 'Support Staff'
 */
export function formatRoleLabel(role) {
  const map = {
    EMPLOYEE:      'Employee',
    SUPPORT_STAFF: 'Support Staff',
    MANAGER:       'Manager',
    ADMIN:         'Administrator',
  };
  return map[role] ?? role;
}

/**
 * formatActionLabel
 * Converts audit trail action strings → readable descriptions.
 * @param {string} action
 * @returns {string}
 * @example formatActionLabel('SLA_BREACHED') // 'SLA Breached'
 */
export function formatActionLabel(action) {
  const map = {
    CREATED:           'Ticket created',
    ASSIGNED:          'Assigned to staff',
    STATUS_CHANGE:     'Status changed',
    RESOLVED:          'Marked resolved',
    CLOSED:            'Ticket closed',
    REOPENED:          'Ticket reopened',
    COMMENT_ADDED:     'Comment added',
    ATTACHMENT_ADDED:  'File attached',
    SLA_BREACHED:      'SLA Breached',
    AUTO_ESCALATED:    'Auto-escalated (Critical)',
  };
  return map[action] ?? action;
}
