// src/components/layout/AppLayout.jsx
//
// Shared shell for all four role dashboards.
// Reads user from useAuth() — no Redux.
// Calls auth.logout() directly — no dispatch.

import { useAuth }         from '../../context/AuthContext';
import { useDashboard }    from '../../context/DashboardContext';
import { NavLink, useNavigate } from 'react-router-dom';

// ─── Nav items per role ───────────────────────────────────────────────────────
const NAV_ITEMS = {
  EMPLOYEE: [
    { label: 'Dashboard',       path: '/dashboard/employee', icon: HomeIcon },
    { label: 'My Tickets',      path: '/incidents',          icon: TicketIcon },
    { label: 'New Incident',    path: '/incidents/new',      icon: PlusIcon },
  ],
  SUPPORT_STAFF: [
    { label: 'Dashboard',       path: '/dashboard/support',  icon: HomeIcon },
    { label: 'Assigned Tickets',path: '/incidents',          icon: TicketIcon },
  ],
  MANAGER: [
    { label: 'Dashboard',       path: '/dashboard/manager',  icon: HomeIcon },
    { label: 'All Tickets',     path: '/incidents',          icon: TicketIcon },
    { label: 'Reports',         path: '/reports',            icon: ChartIcon },
  ],
  ADMIN: [
    { label: 'Dashboard',       path: '/dashboard/admin',    icon: HomeIcon },
    { label: 'All Tickets',     path: '/incidents',          icon: TicketIcon },
    { label: 'Reports',         path: '/reports',            icon: ChartIcon },
    { label: 'User Management', path: '/admin/users',        icon: UsersIcon },
    { label: 'SLA Config',      path: '/admin/sla-config',   icon: SlaIcon },
  ],
};

const ROLE_LABEL = {
  EMPLOYEE:      'Employee',
  SUPPORT_STAFF: 'Support Staff',
  MANAGER:       'Manager',
  ADMIN:         'Administrator',
};

// ─── AppLayout ────────────────────────────────────────────────────────────────
export default function AppLayout({ children }) {
  const { user, logout }  = useAuth();
  const { clearAll }      = useDashboard();
  const navigate          = useNavigate();
  const navItems          = NAV_ITEMS[user?.role] ?? [];

  async function handleLogout() {
    clearAll();          // wipe dashboard cache
    await logout();      // POST /auth/logout + clear user in AuthContext
    navigate('/login', { replace: true });
  }

  return (
    <div style={s.shell}>
      {/* ── Topbar ─────────────────────────────────────────────────────── */}
      <header style={s.topbar}>
        <div style={s.topbarLogo}>
          <svg width="28" height="28" viewBox="0 0 120 120" fill="none" aria-hidden="true">
            <ellipse cx="38" cy="52" rx="28" ry="14" fill="#29ABE2" fillOpacity="0.95" transform="rotate(-40 38 52)" />
            <ellipse cx="60" cy="32" rx="28" ry="14" fill="#29ABE2" fillOpacity="0.60" transform="rotate(10 60 32)" />
            <ellipse cx="82" cy="52" rx="28" ry="14" fill="#8B3FA8" fillOpacity="0.92" transform="rotate(40 82 52)" />
            <ellipse cx="72" cy="78" rx="28" ry="14" fill="#C0439A" fillOpacity="0.80" transform="rotate(70 72 78)" />
            <circle cx="60" cy="58" r="8" fill="white" fillOpacity="0.25" />
          </svg>
          <div>
            <span style={s.topbarWordmark}>pratiti</span>
            <span style={s.topbarPortal}> · IIMP</span>
          </div>
        </div>

        <div style={s.topbarRight}>
          <button style={s.iconBtn} aria-label="Notifications">
            <BellIcon />
            <span style={s.notifDot} />
          </button>

          <div style={s.userChip}>
            <div style={s.avatar}>
              {(user?.fullName ?? user?.username ?? '?')[0].toUpperCase()}
            </div>
            <div style={s.userInfo}>
              <span style={s.userName}>{user?.fullName ?? user?.username}</span>
              <span style={s.userRole}>{ROLE_LABEL[user?.role] ?? user?.role}</span>
            </div>
          </div>

          <button style={s.iconBtn} onClick={handleLogout} aria-label="Sign out" title="Sign out">
            <LogoutIcon />
          </button>
        </div>
      </header>

      {/* ── Sidebar ────────────────────────────────────────────────────── */}
      <nav style={s.sidebar}>
        <div style={s.sidebarNav}>
          {navItems.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              style={({ isActive }) => ({
                ...s.navItem,
                ...(isActive ? s.navItemActive : {}),
              })}
            >
              <Icon style={{ width: 16, height: 16, flexShrink: 0 }} />
              <span>{label}</span>
            </NavLink>
          ))}
        </div>
        <div style={s.sidebarBottom}>
          <span style={s.deptTag}>{user?.department ?? '—'}</span>
        </div>
      </nav>

      {/* ── Main ───────────────────────────────────────────────────────── */}
      <main style={s.main}>
        {children}
      </main>
    </div>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const s = {
  shell: { display: 'flex', height: '100vh', width: '100vw', overflow: 'hidden', fontFamily: "'DM Sans', system-ui, sans-serif" },
  topbar: { position: 'fixed', top: 0, left: 0, right: 0, height: 60, zIndex: 100, background: '#0D2E5C', borderBottom: '1px solid #071529', display: 'flex', alignItems: 'center', padding: '0 24px', gap: 16 },
  topbarLogo: { display: 'flex', alignItems: 'center', gap: 10 },
  topbarWordmark: { fontSize: 18, fontWeight: 700, color: '#fff', letterSpacing: '-0.3px' },
  topbarPortal:   { fontSize: 13, color: 'rgba(255,255,255,0.45)', fontWeight: 400 },
  topbarRight:    { marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 },
  iconBtn: { position: 'relative', width: 36, height: 36, borderRadius: 8, background: 'transparent', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 150ms ease' },
  notifDot: { position: 'absolute', top: 7, right: 7, width: 7, height: 7, borderRadius: '50%', background: '#EF4444', border: '1.5px solid #0D2E5C' },
  userChip: { display: 'flex', alignItems: 'center', gap: 10, padding: '4px 12px 4px 6px', background: 'rgba(255,255,255,0.08)', borderRadius: 8, border: '1px solid rgba(255,255,255,0.12)' },
  avatar: { width: 28, height: 28, borderRadius: '50%', background: '#29ABE2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#fff' },
  userInfo: { display: 'flex', flexDirection: 'column', lineHeight: 1 },
  userName: { fontSize: 13, fontWeight: 500, color: '#fff' },
  userRole: { fontSize: 11, color: 'rgba(255,255,255,0.50)', marginTop: 2 },
  sidebar: { position: 'fixed', top: 60, left: 0, width: 240, height: 'calc(100vh - 60px)', background: '#0A1F3F', display: 'flex', flexDirection: 'column', zIndex: 99, overflowY: 'auto', borderRight: '1px solid rgba(255,255,255,0.06)' },
  sidebarNav: { padding: '16px 0', flex: 1 },
  navItem: { display: 'flex', alignItems: 'center', gap: 12, padding: '10px 20px', fontSize: 13, fontWeight: 500, color: 'rgba(255,255,255,0.62)', textDecoration: 'none', borderLeft: '3px solid transparent', transition: 'background 150ms ease, color 150ms ease', fontFamily: "'DM Sans', system-ui, sans-serif" },
  navItemActive: { background: '#071529', color: '#fff', borderLeftColor: '#29ABE2' },
  sidebarBottom: { padding: '16px 20px', borderTop: '1px solid rgba(255,255,255,0.07)' },
  deptTag: { fontSize: 11, fontWeight: 500, color: 'rgba(255,255,255,0.30)', textTransform: 'uppercase', letterSpacing: '0.08em' },
  main: { marginLeft: 240, marginTop: 60, height: 'calc(100vh - 60px)', overflowY: 'auto', background: '#F8FAFC', flex: 1, padding: '28px 32px' },
};

// ─── Icons ────────────────────────────────────────────────────────────────────
function HomeIcon(p)   { return <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>; }
function TicketIcon(p) { return <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M15 5v2M15 11v2M15 17v2M5 5h14a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4V7a2 2 0 0 1 2-2z"/></svg>; }
function PlusIcon(p)   { return <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>; }
function ChartIcon(p)  { return <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>; }
function UsersIcon(p)  { return <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>; }
function SlaIcon(p)    { return <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>; }
function BellIcon()    { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>; }
function LogoutIcon()  { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>; }
