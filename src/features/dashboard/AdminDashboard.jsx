// src/features/dashboard/AdminDashboard.jsx

import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDashboard } from '../../context/DashboardContext';
import { CHART_COLORS } from '../../utils/colorUtils';
import AppLayout from '../../components/layout/AppLayout';
import { s, sharedCSS, DashboardError } from './EmployeeDashboard';

// ─── SLA Compliance Donut (pure SVG) ─────────────────────────────────────────
function ComplianceDonut({ pct = 0 }) {
  const r     = 36, cx = 44, cy = 44;
  const circ  = 2 * Math.PI * r;
  const filled = (pct / 100) * circ;
  const color  = pct >= 80 ? '#10B981' : pct >= 60 ? '#F59E0B' : '#EF4444';
  return (
    <svg width="88" height="88" viewBox="0 0 88 88">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#F1F5F9" strokeWidth="10" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth="10"
        strokeDasharray={`${filled} ${circ - filled}`}
        strokeDashoffset={circ * 0.25}
        strokeLinecap="round"
        style={{ transition: 'stroke-dasharray 0.6s ease' }}
      />
      <text x={cx} y={cy + 1} textAnchor="middle" dominantBaseline="central"
        style={{ fontSize: 14, fontWeight: 700, fill: color, fontFamily: "'DM Sans', system-ui, sans-serif" }}>
        {Math.round(pct)}%
      </text>
    </svg>
  );
}

// ─── Activity Feed Item ───────────────────────────────────────────────────────
const ACTION_COLOR = {
  CREATED:       '#0EA5E9',
  ASSIGNED:      '#8B3FA8',
  STATUS_CHANGE: '#F59E0B',
  RESOLVED:      '#10B981',
  CLOSED:        '#64748B',
  SLA_BREACH:    '#EF4444',
};

const ACTION_LABEL = {
  CREATED: 'Created', ASSIGNED: 'Assigned', STATUS_CHANGE: 'Status changed',
  RESOLVED: 'Resolved', CLOSED: 'Closed', SLA_BREACH: 'SLA Breached',
};

function ActivityItem({ item }) {
  const color = ACTION_COLOR[item.action] ?? '#94A3B8';
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '10px 0', borderBottom: '1px solid #F1F5F9' }}>
      <div style={{ width: 8, height: 8, borderRadius: '50%', background: color, marginTop: 5, flexShrink: 0 }} />
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
          <span style={{ fontSize: 13, color: '#0F172A', fontWeight: 500 }}>
            <span style={{ color: '#1A5FA8', fontWeight: 600 }}>{item.incidentKey}</span>
            {' — '}{item.title}
          </span>
          <span style={{ fontSize: 11, color: '#94A3B8', whiteSpace: 'nowrap' }}>
            {formatTime(item.timestamp)}
          </span>
        </div>
        <span style={{ fontSize: 12, color: '#475569' }}>
          {ACTION_LABEL[item.action] ?? item.action} · by {item.performedBy}
        </span>
      </div>
    </div>
  );
}

// ─── AdminDashboard ───────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const navigate                  = useNavigate();
  const { admin, fetchAdmin }     = useDashboard();
  const { data, loading, error }  = admin;

  useEffect(() => { fetchAdmin(); }, []);

  const kpis     = data?.kpis             ?? {};
  const trend    = data?.ticketTrend      ?? [];
  const catBreak = data?.categoryBreakdown ?? [];
  const priBreak = data?.priorityBreakdown ?? [];
  const activity = data?.recentActivity   ?? [];

  const PRIORITY_COLORS = {
    LOW:      CHART_COLORS.resolved,
    MEDIUM:   CHART_COLORS.inProgress,
    HIGH:     '#F97316',
    CRITICAL: CHART_COLORS.critical,
  };

  return (
    <AppLayout>
      <style>{sharedCSS}</style>

      {/* Header */}
      <div style={s.pageHeader}>
        <div>
          <h1 style={s.pageTitle}>System Overview</h1>
          <p style={s.pageSubtitle}>All departments · Administrator Dashboard</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button style={s.primaryBtn} onClick={() => navigate('/admin/users')}>
            Manage Users
          </button>
          <button style={{ ...s.primaryBtn, background: '#8B3FA8' }}
            onClick={() => navigate('/reports')}>
            Reports
          </button>
        </div>
      </div>

      {error && <DashboardError message={error} onRetry={() => fetchAdmin(true)} />}

      {/* KPI cards */}
      <div style={s.metricsGrid}>
        {[
          { label: 'Tickets Today',       value: kpis.totalTicketsToday,  color: '#1A5FA8' },
          { label: 'Open Tickets',        value: kpis.openTickets,        color: '#0EA5E9' },
          { label: 'Critical Unassigned', value: kpis.criticalUnassigned, color: '#EF4444' },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ ...s.metricCard, borderLeft: `3px solid ${color}` }}>
            <p style={s.metricLabel}>{label}</p>
            <p style={{ ...s.metricValue, color }}>{loading ? '…' : (value ?? '—')}</p>
          </div>
        ))}

        {/* SLA Compliance donut */}
        <div style={{ ...s.metricCard, borderLeft: '3px solid #10B981', display: 'flex', alignItems: 'center', gap: 14 }}>
          <ComplianceDonut pct={loading ? 0 : (kpis.slaCompliancePct ?? 0)} />
          <div>
            <p style={s.metricLabel}>SLA Compliance</p>
            <p style={{ fontSize: 12, color: '#475569', marginTop: 4 }}>Last 30 days</p>
          </div>
        </div>
      </div>

      {/* Trend + breakdowns row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 20, marginBottom: 24 }}>

        {/* Ticket volume — 7-day bar chart */}
        <div style={s.card}>
          <div style={s.cardHeader}>
            <h2 style={s.cardTitle}>Ticket Volume — Last 7 Days</h2>
          </div>
          <div style={{ padding: '20px' }}>
            {loading ? (
              <div style={{ ...s.skeletonRow, height: 80 }} />
            ) : trend.length === 0 ? (
              <p style={s.emptyText}>No trend data.</p>
            ) : (
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 96 }}>
                {trend.map(({ date, count }) => {
                  const max = Math.max(...trend.map(t => t.count), 1);
                  const h   = Math.round((count / max) * 80);
                  return (
                    <div key={date} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                      <span style={{ fontSize: 10, color: '#94A3B8' }}>{count}</span>
                      <div style={{
                        width: '100%', height: h,
                        background: 'linear-gradient(180deg, #29ABE2, #1A5FA8)',
                        borderRadius: '3px 3px 0 0', minHeight: 4,
                      }} />
                      <span style={{ fontSize: 9, color: '#94A3B8', whiteSpace: 'nowrap' }}>
                        {new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Category breakdown */}
        <div style={s.card}>
          <div style={s.cardHeader}><h2 style={s.cardTitle}>By Category</h2></div>
          <div style={{ padding: '12px 16px' }}>
            {loading
              ? [1,2,3].map(i => <div key={i} style={{ ...s.skeletonRow, marginBottom: 8 }} />)
              : catBreak.map(({ category, count }) => {
                  const max = Math.max(...catBreak.map(c => c.count), 1);
                  return (
                    <div key={category} style={{ marginBottom: 10 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                        <span style={{ fontSize: 12, color: '#0F172A', fontWeight: 500 }}>{category}</span>
                        <span style={{ fontSize: 11, color: '#475569' }}>{count}</span>
                      </div>
                      <div style={{ height: 6, background: '#F1F5F9', borderRadius: 3, overflow: 'hidden' }}>
                        <div style={{ width: `${(count / max) * 100}%`, height: '100%', background: '#29ABE2', borderRadius: 3 }} />
                      </div>
                    </div>
                  );
                })
            }
          </div>
        </div>

        {/* Priority breakdown */}
        <div style={s.card}>
          <div style={s.cardHeader}><h2 style={s.cardTitle}>By Priority</h2></div>
          <div style={{ padding: '12px 16px' }}>
            {loading
              ? [1,2,3,4].map(i => <div key={i} style={{ ...s.skeletonRow, marginBottom: 8 }} />)
              : priBreak.map(({ priority, count }) => {
                  const max   = Math.max(...priBreak.map(p => p.count), 1);
                  const color = PRIORITY_COLORS[priority] ?? '#94A3B8';
                  return (
                    <div key={priority} style={{ marginBottom: 10 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                        <span style={{ fontSize: 12, color: '#0F172A', fontWeight: 500 }}>
                          {priority?.charAt(0) + priority?.slice(1).toLowerCase()}
                        </span>
                        <span style={{ fontSize: 11, color }}>{count}</span>
                      </div>
                      <div style={{ height: 6, background: '#F1F5F9', borderRadius: 3, overflow: 'hidden' }}>
                        <div style={{ width: `${(count / max) * 100}%`, height: '100%', background: color, borderRadius: 3 }} />
                      </div>
                    </div>
                  );
                })
            }
          </div>
        </div>
      </div>

      {/* Recent activity feed */}
      <div style={s.card}>
        <div style={s.cardHeader}>
          <h2 style={s.cardTitle}>Recent Activity</h2>
          <button style={s.linkBtn} onClick={() => navigate('/incidents')}>View all tickets →</button>
        </div>
        <div style={{ padding: '0 20px' }}>
          {loading
            ? [1,2,3,4,5].map(i => <div key={i} style={{ ...s.skeletonRow, margin: '10px 0' }} />)
            : activity.length === 0
              ? <div style={s.emptyState}><p style={s.emptyText}>No recent activity.</p></div>
              : activity.map((item, i) => <ActivityItem key={i} item={item} />)
          }
        </div>
      </div>
    </AppLayout>
  );
}

function formatTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })
    + ', ' + new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
}
