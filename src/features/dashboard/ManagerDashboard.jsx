// src/features/dashboard/ManagerDashboard.jsx

import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth }      from '../../context/AuthContext';
import { useDashboard } from '../../context/DashboardContext';
import { PRIORITY_BADGE_CLASS, slaHeatmapHex } from '../../utils/colorUtils';
import AppLayout from '../../components/layout/AppLayout';
import { s, sharedCSS, DashboardError } from './EmployeeDashboard';

function PriorityBadge({ priority }) {
  return <span className={PRIORITY_BADGE_CLASS[priority] ?? 'badge'}>{priority?.charAt(0) + priority?.slice(1).toLowerCase()}</span>;
}

function WorkloadBar({ name, assigned, resolved, maxVal }) {
  const pct = maxVal > 0 ? (assigned / maxVal) * 100 : 0;
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
        <span style={{ fontSize: 13, fontWeight: 500, color: '#0F172A' }}>{name}</span>
        <span style={{ fontSize: 12, color: '#475569' }}>{assigned} open · {resolved} resolved</span>
      </div>
      <div style={{ height: 8, background: '#F1F5F9', borderRadius: 4, overflow: 'hidden' }}>
        <div style={{ width: `${pct}%`, height: '100%', background: 'linear-gradient(90deg, #1A5FA8, #29ABE2)', borderRadius: 4, transition: 'width 0.5s ease' }} />
      </div>
    </div>
  );
}

function HeatmapRow({ ticket, onClick }) {
  const barColor = slaHeatmapHex(ticket.slaPercent);
  return (
    <tr style={s.tr} onClick={onClick}>
      <td style={s.td}><span style={s.incidentKey}>{ticket.incidentKey}</span></td>
      <td style={{ ...s.td, maxWidth: 220 }}><span style={s.titleCell}>{ticket.title}</span></td>
      <td style={s.td}><PriorityBadge priority={ticket.priority} /></td>
      <td style={s.td}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ flex: 1, height: 6, background: '#E2E8F0', borderRadius: 3, overflow: 'hidden', minWidth: 80 }}>
            <div style={{ width: `${Math.max(0, Math.min(100, ticket.slaPercent))}%`, height: '100%', background: barColor, borderRadius: 3, transition: 'width 0.4s ease' }} />
          </div>
          <span style={{ fontSize: 11, fontWeight: 600, color: barColor, minWidth: 60 }}>
            {ticket.slaPercent <= 0 ? 'Breached' : `${Math.round(ticket.slaPercent)}%`}
          </span>
        </div>
      </td>
      <td style={s.td}><span style={s.muted}>{ticket.assignedTo ?? 'Unassigned'}</span></td>
    </tr>
  );
}

export default function ManagerDashboard() {
  const navigate                    = useNavigate();
  const { user }                    = useAuth();
  const { manager, fetchManager }   = useDashboard();
  const { data, loading, error }    = manager;

  useEffect(() => { fetchManager(); }, []);

  const kpis     = data?.kpis ?? {};
  const workload = data?.teamWorkload ?? [];
  const heatmap  = data?.slaHeatmap ?? [];
  const maxAssigned = Math.max(...workload.map(w => w.assigned), 1);

  return (
    <AppLayout>
      <style>{sharedCSS}</style>

      <div style={s.pageHeader}>
        <div>
          <h1 style={s.pageTitle}>Department Overview</h1>
          <p style={s.pageSubtitle}>{user?.department} · Manager Dashboard</p>
        </div>
        <button style={s.primaryBtn} onClick={() => navigate('/reports')}>View Reports →</button>
      </div>

      {error && <DashboardError message={error} onRetry={() => fetchManager(true)} />}

      <div style={s.metricsGrid}>
        {[
          { label: 'Total Open',     value: kpis.totalOpen,     color: '#0EA5E9' },
          { label: 'SLA Breaches',   value: kpis.slaBreaches,   color: '#EF4444' },
          { label: 'Resolved Today', value: kpis.resolvedToday, color: '#10B981' },
          { label: 'Unassigned',     value: kpis.unassigned,    color: '#F59E0B' },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ ...s.metricCard, borderLeft: `3px solid ${color}` }}>
            <p style={s.metricLabel}>{label}</p>
            <p style={{ ...s.metricValue, color }}>{loading ? '…' : (value ?? '—')}</p>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
        {/* Team workload */}
        <div style={s.card}>
          <div style={s.cardHeader}><h2 style={s.cardTitle}>Team Workload</h2></div>
          <div style={{ padding: '16px 20px' }}>
            {loading ? [1,2,3].map(i => <div key={i} style={{ ...s.skeletonRow, marginBottom: 12 }} />)
              : workload.length === 0 ? <p style={s.emptyText}>No team members found.</p>
              : workload.map(w => <WorkloadBar key={w.staffName} name={w.staffName} assigned={w.assigned} resolved={w.resolved} maxVal={maxAssigned} />)
            }
          </div>
        </div>

        {/* Category breakdown */}
        <div style={s.card}>
          <div style={s.cardHeader}><h2 style={s.cardTitle}>By Category</h2></div>
          <div style={{ padding: '16px 20px' }}>
            {loading ? [1,2,3].map(i => <div key={i} style={{ ...s.skeletonRow, marginBottom: 12 }} />)
              : (data?.categoryBreakdown ?? []).map(({ category, count }) => {
                  const max = Math.max(...(data?.categoryBreakdown ?? []).map(c => c.count), 1);
                  return (
                    <div key={category} style={{ marginBottom: 12 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                        <span style={{ fontSize: 13, color: '#0F172A', fontWeight: 500 }}>{category}</span>
                        <span style={{ fontSize: 12, color: '#475569' }}>{count}</span>
                      </div>
                      <div style={{ height: 7, background: '#F1F5F9', borderRadius: 4, overflow: 'hidden' }}>
                        <div style={{ width: `${(count / max) * 100}%`, height: '100%', background: '#8B3FA8', borderRadius: 4 }} />
                      </div>
                    </div>
                  );
                })
            }
          </div>
        </div>
      </div>

      {/* SLA Heatmap */}
      <div style={s.card}>
        <div style={s.cardHeader}>
          <h2 style={s.cardTitle}>SLA Heatmap</h2>
          <span style={{ fontSize: 12, color: '#94A3B8' }}>Tickets approaching or past SLA deadline</span>
        </div>
        {loading ? (
          <div style={s.loadingRows}>{[1,2,3,4].map(i => <div key={i} style={s.skeletonRow} />)}</div>
        ) : heatmap.length === 0 ? (
          <div style={s.emptyState}><p style={s.emptyText}>All tickets are within SLA ✅</p></div>
        ) : (
          <table style={s.table}>
            <thead>
              <tr>{['Incident ID','Title','Priority','SLA Status','Assigned To'].map(h => <th key={h} style={s.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {heatmap.map(t => (
                <HeatmapRow key={t.incidentKey} ticket={t} onClick={() => navigate(`/incidents/${t.id}`)} />
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AppLayout>
  );
}
