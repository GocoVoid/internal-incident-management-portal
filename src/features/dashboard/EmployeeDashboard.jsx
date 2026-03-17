// src/features/dashboard/EmployeeDashboard.jsx

import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth }      from '../../context/AuthContext';
import { useDashboard } from '../../context/DashboardContext';
import { STATUS_BADGE_CLASS, PRIORITY_BADGE_CLASS } from '../../utils/colorUtils';
import AppLayout from '../../components/layout/AppLayout';

// ─── Shared primitives (exported for reuse in other dashboards) ───────────────
export function MetricCard({ label, value, color = '#1A5FA8', accent }) {
  return (
    <div style={{ ...s.metricCard, borderLeft: `3px solid ${accent ?? color}` }}>
      <p style={s.metricLabel}>{label}</p>
      <p style={{ ...s.metricValue, color }}>{value ?? '—'}</p>
    </div>
  );
}

export function StatusBadge({ status }) {
  const labels = { OPEN: 'Open', IN_PROGRESS: 'In Progress', RESOLVED: 'Resolved', CLOSED: 'Closed' };
  return <span className={STATUS_BADGE_CLASS[status] ?? 'badge'}>{labels[status] ?? status}</span>;
}

export function PriorityBadge({ priority }) {
  return <span className={PRIORITY_BADGE_CLASS[priority] ?? 'badge'}>{priority?.charAt(0) + priority?.slice(1).toLowerCase()}</span>;
}

export function DashboardError({ message, onRetry }) {
  return (
    <div style={s.errorBox}>
      <p style={s.errorText}>{message}</p>
      <button style={s.retryBtn} onClick={onRetry}>Retry</button>
    </div>
  );
}

// ─── EmployeeDashboard ────────────────────────────────────────────────────────
export default function EmployeeDashboard() {
  const navigate                      = useNavigate();
  const { user }                      = useAuth();
  const { employee, fetchEmployee }   = useDashboard();
  const { data, loading, error }      = employee;

  useEffect(() => { fetchEmployee(); }, []);

  const counts = data?.ticketCounts  ?? {};
  const recent = data?.recentTickets ?? [];

  return (
    <AppLayout>
      <style>{sharedCSS}</style>

      <div style={s.pageHeader}>
        <div>
          <h1 style={s.pageTitle}>Welcome, {user?.fullName}</h1>
          <p style={s.pageSubtitle}>Here's a summary of your incident tickets.</p>
        </div>
        <button style={s.primaryBtn} onClick={() => navigate('/incidents/new')}>+ New Incident</button>
      </div>

      {error && <DashboardError message={error} onRetry={() => fetchEmployee(true)} />}

      <div style={s.metricsGrid}>
        <MetricCard label="Open"        value={loading ? '…' : counts.open}       color="#0EA5E9" accent="#0EA5E9" />
        <MetricCard label="In Progress" value={loading ? '…' : counts.inProgress} color="#F59E0B" accent="#F59E0B" />
        <MetricCard label="Resolved"    value={loading ? '…' : counts.resolved}   color="#10B981" accent="#10B981" />
        <MetricCard label="Closed"      value={loading ? '…' : counts.closed}     color="#64748B" accent="#64748B" />
      </div>

      <div style={s.card}>
        <div style={s.cardHeader}>
          <h2 style={s.cardTitle}>Recent Tickets</h2>
          <button style={s.linkBtn} onClick={() => navigate('/incidents')}>View all →</button>
        </div>
        {loading ? (
          <div style={s.loadingRows}>{[1,2,3].map(i => <div key={i} style={s.skeletonRow} />)}</div>
        ) : recent.length === 0 ? (
          <div style={s.emptyState}><p style={s.emptyText}>No tickets yet. Create your first incident to get started.</p></div>
        ) : (
          <table style={s.table}>
            <thead>
              <tr>{['Incident ID','Title','Priority','Status','Created'].map(h => <th key={h} style={s.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {recent.map(t => (
                <tr key={t.id} style={s.tr} onClick={() => navigate(`/incidents/${t.id}`)}>
                  <td style={s.td}><span style={s.incidentKey}>{t.incidentKey}</span></td>
                  <td style={{ ...s.td, maxWidth: 260 }}><span style={s.titleCell}>{t.title}</span></td>
                  <td style={s.td}><PriorityBadge priority={t.priority} /></td>
                  <td style={s.td}><StatusBadge status={t.status} /></td>
                  <td style={s.td}><span style={s.muted}>{formatDate(t.createdAt)}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AppLayout>
  );
}

function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

// ─── Shared styles (exported for reuse) ──────────────────────────────────────
export const s = {
  pageHeader:   { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 12 },
  pageTitle:    { fontSize: 22, fontWeight: 700, color: '#0F172A', letterSpacing: '-0.4px', marginBottom: 4, fontFamily: "'DM Sans', system-ui, sans-serif" },
  pageSubtitle: { fontSize: 13, color: '#475569' },
  metricsGrid:  { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 28 },
  metricCard:   { background: '#fff', border: '1px solid #E2E8F0', borderRadius: 10, padding: '18px 20px', boxShadow: '0 1px 3px rgba(26,95,168,0.07)' },
  metricLabel:  { fontSize: 11, fontWeight: 500, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 },
  metricValue:  { fontSize: 30, fontWeight: 700, lineHeight: 1, fontFamily: "'DM Sans', system-ui, sans-serif" },
  card:         { background: '#fff', border: '1px solid #E2E8F0', borderRadius: 10, boxShadow: '0 1px 3px rgba(26,95,168,0.07)', overflow: 'hidden', marginBottom: 24 },
  cardHeader:   { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid #F1F5F9' },
  cardTitle:    { fontSize: 15, fontWeight: 600, color: '#0F172A', fontFamily: "'DM Sans', system-ui, sans-serif" },
  table:        { width: '100%', borderCollapse: 'collapse' },
  th:           { padding: '10px 16px', fontSize: 11, fontWeight: 500, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'left', background: '#F8FAFC', borderBottom: '1px solid #E2E8F0' },
  tr:           { cursor: 'pointer', transition: 'background 120ms ease' },
  td:           { padding: '12px 16px', fontSize: 13, color: '#0F172A', borderBottom: '1px solid #F1F5F9', verticalAlign: 'middle' },
  incidentKey:  { fontFamily: 'monospace', fontSize: 12, fontWeight: 600, color: '#1A5FA8', background: '#EFF6FF', padding: '2px 8px', borderRadius: 4 },
  titleCell:    { display: 'block', maxWidth: 260, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  muted:        { color: '#94A3B8', fontSize: 12 },
  primaryBtn:   { background: '#1A5FA8', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 18px', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: "'DM Sans', system-ui, sans-serif", boxShadow: '0 2px 8px rgba(26,95,168,0.25)' },
  linkBtn:      { background: 'none', border: 'none', color: '#1A5FA8', fontSize: 13, fontWeight: 500, cursor: 'pointer', padding: 0 },
  errorBox:     { background: '#FEE2E2', border: '1px solid #EF4444', borderRadius: 8, padding: '12px 16px', marginBottom: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  errorText:    { fontSize: 13, color: '#991B1B' },
  retryBtn:     { fontSize: 12, color: '#991B1B', background: 'none', border: '1px solid #EF4444', borderRadius: 6, padding: '4px 10px', cursor: 'pointer' },
  emptyState:   { padding: '40px 20px', textAlign: 'center' },
  emptyText:    { fontSize: 13, color: '#94A3B8' },
  loadingRows:  { padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 10 },
  skeletonRow:  { height: 36, borderRadius: 6, background: 'linear-gradient(90deg, #F1F5F9 25%, #E2E8F0 50%, #F1F5F9 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.4s infinite' },
};

export const sharedCSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
  @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
  tr:hover td { background: #F8FAFC !important; }
`;
