// src/features/dashboard/SupportDashboard.jsx

import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDashboard }  from '../../context/DashboardContext';
import { STATUS_BADGE_CLASS, PRIORITY_BADGE_CLASS, slaHeatmapObject } from '../../utils/colorUtils';
import AppLayout from '../../components/layout/AppLayout';
import { s, sharedCSS, DashboardError } from './EmployeeDashboard';

function SlaPill({ percent, label }) {
  const { bg, text, label: defaultLabel } = slaHeatmapObject(percent);
  return (
    <span style={{ background: bg, color: text, fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 20, whiteSpace: 'nowrap' }}>
      {label ?? defaultLabel}
    </span>
  );
}

function StatusBadge({ status }) {
  const labels = { OPEN: 'Open', IN_PROGRESS: 'In Progress', RESOLVED: 'Resolved', CLOSED: 'Closed' };
  return <span className={STATUS_BADGE_CLASS[status] ?? 'badge'}>{labels[status] ?? status}</span>;
}

function PriorityBadge({ priority }) {
  return <span className={PRIORITY_BADGE_CLASS[priority] ?? 'badge'}>{priority?.charAt(0) + priority?.slice(1).toLowerCase()}</span>;
}

export default function SupportDashboard() {
  const navigate                    = useNavigate();
  const { support, fetchSupport }   = useDashboard();
  const { data, loading, error }    = support;

  useEffect(() => { fetchSupport(); }, []);

  const tickets = data?.assignedTickets ?? [];

  return (
    <AppLayout>
      <style>{sharedCSS}</style>

      <div style={s.pageHeader}>
        <div>
          <h1 style={s.pageTitle}>My Queue</h1>
          <p style={s.pageSubtitle}>Tickets assigned to you — resolve them before the SLA deadline.</p>
        </div>
      </div>

      {error && <DashboardError message={error} onRetry={() => fetchSupport(true)} />}

      <div style={s.metricsGrid}>
        <div style={{ ...s.metricCard, borderLeft: '3px solid #1A5FA8' }}>
          <p style={s.metricLabel}>Assigned</p>
          <p style={{ ...s.metricValue, color: '#1A5FA8' }}>{loading ? '…' : (data?.assignedCount ?? '—')}</p>
        </div>
        <div style={{ ...s.metricCard, borderLeft: '3px solid #10B981' }}>
          <p style={s.metricLabel}>Resolved Today</p>
          <p style={{ ...s.metricValue, color: '#10B981' }}>{loading ? '…' : (data?.resolvedToday ?? '—')}</p>
        </div>
        <div style={{ ...s.metricCard, borderLeft: '3px solid #EF4444' }}>
          <p style={s.metricLabel}>SLA At Risk</p>
          <p style={{ ...s.metricValue, color: '#EF4444' }}>{loading ? '…' : (data?.slaAtRiskCount ?? '—')}</p>
        </div>
      </div>

      <div style={s.card}>
        <div style={s.cardHeader}>
          <h2 style={s.cardTitle}>Assigned Tickets</h2>
          <button style={s.linkBtn} onClick={() => navigate('/incidents')}>View all →</button>
        </div>
        {loading ? (
          <div style={s.loadingRows}>{[1,2,3,4].map(i => <div key={i} style={s.skeletonRow} />)}</div>
        ) : tickets.length === 0 ? (
          <div style={s.emptyState}><p style={s.emptyText}>No tickets assigned to you right now. 🎉</p></div>
        ) : (
          <table style={s.table}>
            <thead>
              <tr>{['Incident ID','Title','Priority','Status','SLA','Created'].map(h => <th key={h} style={s.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {tickets.map(t => (
                <tr key={t.id} style={s.tr} onClick={() => navigate(`/incidents/${t.id}`)}>
                  <td style={s.td}><span style={s.incidentKey}>{t.incidentKey}</span></td>
                  <td style={{ ...s.td, maxWidth: 240 }}><span style={s.titleCell}>{t.title}</span></td>
                  <td style={s.td}><PriorityBadge priority={t.priority} /></td>
                  <td style={s.td}><StatusBadge status={t.status} /></td>
                  <td style={s.td}><SlaPill percent={t.slaPercent} label={t.slaLabel} /></td>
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
