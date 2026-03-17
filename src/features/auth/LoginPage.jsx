// src/features/auth/LoginPage.jsx
// IIMP — Internal Incident Management Portal
// Brand: Pratiti Technologies
//
// Layout  : Full-viewport split — branded left panel + form right panel
// Auth    : Calls login() from AuthContext — no Redux
// Guards  : Locked account (5 attempts), deactivated account, first-login redirect
// Tokens  : All colors from theme.css CSS variables

import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// ─── Role → dashboard route map (mirrors UC-01) ─────────────────────────────
const ROLE_ROUTES = {
  EMPLOYEE:      '/dashboard/employee',
  SUPPORT_STAFF: '/dashboard/support',
  MANAGER:       '/dashboard/manager',
  ADMIN:         '/dashboard/admin',
};

// ─── Eye icon (show / hide password) ────────────────────────────────────────
function EyeIcon({ open }) {
  return open ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1
        5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16
        3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
      <line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  );
}

// ─── Flower petal SVG (Pratiti logo motif) ───────────────────────────────────
function PratitiFlower({ size = 120, className = '' }) {
  return (
    <svg
      width={size} height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Left petal — sky blue */}
      <ellipse cx="38" cy="52" rx="28" ry="14"
        fill="#29ABE2" fillOpacity="0.92"
        transform="rotate(-40 38 52)" />
      {/* Top petal — lighter sky */}
      <ellipse cx="60" cy="32" rx="28" ry="14"
        fill="#29ABE2" fillOpacity="0.60"
        transform="rotate(10 60 32)" />
      {/* Right petal — violet */}
      <ellipse cx="82" cy="52" rx="28" ry="14"
        fill="#8B3FA8" fillOpacity="0.88"
        transform="rotate(40 82 52)" />
      {/* Bottom-right petal — magenta pink */}
      <ellipse cx="72" cy="78" rx="28" ry="14"
        fill="#C0439A" fillOpacity="0.80"
        transform="rotate(70 72 78)" />
      {/* Center highlight */}
      <circle cx="60" cy="58" r="8" fill="white" fillOpacity="0.30" />
    </svg>
  );
}

// ─── Animated dot for the loading spinner ────────────────────────────────────
function Spinner() {
  return (
    <span style={styles.spinner} aria-label="Signing in…">
      <span style={{ ...styles.dot, animationDelay: '0ms' }} />
      <span style={{ ...styles.dot, animationDelay: '160ms' }} />
      <span style={{ ...styles.dot, animationDelay: '320ms' }} />
    </span>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// LoginPage
// ════════════════════════════════════════════════════════════════════════════
export default function LoginPage() {
  const { login, loading, error, user, clearError } = useAuth();
  const navigate    = useNavigate();
  const emailRef = useRef(null);

  const [form,         setForm]         = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors,  setFieldErrors]  = useState({});
  const [mounted,      setMounted]      = useState(false);

  // Trigger entrance animation after first paint
  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 30);
    emailRef.current?.focus();
    return () => clearTimeout(t);
  }, []);

  // Redirect once authenticated
  useEffect(() => {
    if (user) {
      // FR-05: first-login forced password reset
      if (user.isFirstLogin) {
        navigate('/reset-password', { replace: true });
        return;
      }
      const route = ROLE_ROUTES[user.role] ?? '/dashboard/employee';
      navigate(route, { replace: true });
    }
  }, [user, navigate]);

  // Clear server error when user starts typing again
  useEffect(() => {
    if (error) clearError();
  }, [form.email, form.password]);

  // ── Inline validation ──────────────────────────────────────────────────────
  function validate() {
    const errs = {};
    if (!form.email.trim())   errs.email = 'Email is required.';
    if (!form.password)          errs.password = 'Password is required.';
    return errs;
  }

  // ── Submit ─────────────────────────────────────────────────────────────────
  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setFieldErrors(errs); return; }
    setFieldErrors({});
    await login({ email: form.email.trim(), password: form.password });
  }

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  // ── Derive server error message display type ───────────────────────────────
  const isLocked      = error?.includes('locked');
  const isDeactivated = error?.includes('inactive');

  // ════════════════════════════════════════════════════════════════════════════
  // Render
  // ════════════════════════════════════════════════════════════════════════════
  return (
    <>
      {/* Keyframe injection */}
      <style>{keyframes}</style>

      <div style={styles.root}>

        {/* ── LEFT PANEL: Brand ─────────────────────────────────────────── */}
        <div style={styles.leftPanel}>
          {/* Decorative geometric rings */}
          <div style={styles.ring1} aria-hidden="true" />
          <div style={styles.ring2} aria-hidden="true" />
          <div style={styles.ring3} aria-hidden="true" />

          <div
            style={{
              ...styles.leftContent,
              opacity:   mounted ? 1 : 0,
              transform: mounted ? 'translateY(0)' : 'translateY(24px)',
              transition: 'opacity 0.6s ease, transform 0.6s ease',
            }}
          >
            {/* Logo mark */}
            <div style={styles.logoArea}>
              <PratitiFlower size={72} className="flower" />
              <div style={styles.logoText}>
                <span style={styles.logoWordmark}>pratiti</span>
                <span style={styles.logoSub}>TECHNOLOGIES</span>
              </div>
            </div>

            {/* Portal identity */}
            <div style={styles.portalBadge}>
              <span style={styles.portalBadgeDot} />
              Internal Portal
            </div>

            <h1 style={styles.heroTitle}>
              Incident<br />Management<br />Portal
            </h1>
            <p style={styles.heroSub}>
              Unified visibility across IT, HR, Admin,<br />
              Facilities and Finance — in one place.
            </p>

            {/* Feature pills */}
            <div style={styles.pills}>
              {['SLA Monitoring', 'Role-Based Access', 'Real-Time Alerts'].map((f) => (
                <span key={f} style={styles.pill}>{f}</span>
              ))}
            </div>
          </div>

          {/* Bottom version tag */}
          <span style={styles.versionTag}>IIMP v1.0</span>
        </div>

        {/* ── RIGHT PANEL: Form ─────────────────────────────────────────── */}
        <div style={styles.rightPanel}>
          <div
            style={{
              ...styles.formCard,
              opacity:   mounted ? 1 : 0,
              transform: mounted ? 'translateY(0) scale(1)' : 'translateY(20px) scale(0.98)',
              transition: 'opacity 0.55s ease 0.1s, transform 0.55s ease 0.1s',
            }}
          >
            {/* Form header */}
            <div style={styles.formHeader}>
              <h2 style={styles.formTitle}>Welcome back</h2>
              <p style={styles.formSubtitle}>Sign in to your account to continue</p>
            </div>

            {/* Server-level error banner */}
            {error && (
              <div
                role="alert"
                style={{
                  ...styles.alertBanner,
                  background: isLocked      ? 'var(--color-toast-warning-bg)'
                             : isDeactivated ? '#FEF3C7'
                             : 'var(--color-toast-error-bg)',
                  borderColor: isLocked      ? 'var(--color-toast-warning)'
                              : isDeactivated ? '#F59E0B'
                              : 'var(--color-toast-error)',
                  color: isLocked      ? '#92400E'
                       : isDeactivated ? '#78350F'
                       : 'var(--color-critical-text)',
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="2" strokeLinecap="round"
                  strokeLinejoin="round" style={{ flexShrink: 0 }}>
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="12" y1="8" x2="12" y2="12"/>
                  <line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} noValidate style={styles.form}>

              {/* Email */}
              <div style={styles.fieldGroup}>
                <label htmlFor="email" style={styles.label}>Email</label>
                <div style={styles.inputWrapper}>
                  {/* User icon */}
                  <span style={styles.inputIcon}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
                      strokeLinejoin="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                      <circle cx="12" cy="7" r="4"/>
                    </svg>
                  </span>
                  <input
                    id="email"
                    ref={emailRef}
                    name="email"
                    type="text"
                    autoComplete="email"
                    placeholder="Enter your email address"
                    value={form.email}
                    onChange={handleChange}
                    disabled={loading}
                    aria-describedby={fieldErrors.email ? 'email-error' : undefined}
                    aria-invalid={!!fieldErrors.email}
                    style={{
                      ...styles.input,
                      ...(fieldErrors.email ? styles.inputError : {}),
                    }}
                  />
                </div>
                {fieldErrors.email && (
                  <span id="email-error" role="alert" style={styles.fieldError}>
                    {fieldErrors.email}
                  </span>
                )}
              </div>

              {/* Password */}
              <div style={styles.fieldGroup}>
                <label htmlFor="password" style={styles.label}>Password</label>
                <div style={styles.inputWrapper}>
                  {/* Lock icon */}
                  <span style={styles.inputIcon}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
                      strokeLinejoin="round">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                      <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                    </svg>
                  </span>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={handleChange}
                    disabled={loading}
                    aria-describedby={fieldErrors.password ? 'password-error' : undefined}
                    aria-invalid={!!fieldErrors.password}
                    style={{
                      ...styles.input,
                      paddingRight: '44px',
                      ...(fieldErrors.password ? styles.inputError : {}),
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    style={styles.eyeBtn}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    tabIndex={-1}
                  >
                    <EyeIcon open={showPassword} />
                  </button>
                </div>
                {fieldErrors.password && (
                  <span id="password-error" role="alert" style={styles.fieldError}>
                    {fieldErrors.password}
                  </span>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                style={{
                  ...styles.submitBtn,
                  ...(loading ? styles.submitBtnLoading : {}),
                }}
              >
                {loading ? <Spinner /> : 'Sign In'}
              </button>
            </form>

            {/* Footer note */}
            <p style={styles.footerNote}>
              Don't have an account?&nbsp;
              <span style={styles.footerContact}>Contact your system administrator.</span>
            </p>
          </div>

          {/* Copyright */}
          <p style={styles.copyright}>
            © {new Date().getFullYear()} Pratiti Technologies. All rights reserved.
          </p>
        </div>
      </div>
    </>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Styles  (inline — self-contained, no className collisions)
// ════════════════════════════════════════════════════════════════════════════
const styles = {
  root: {
    display: 'flex',
    height: '100vh',
    width: '100vw',
    overflow: 'hidden',
    fontFamily: "'DM Sans', system-ui, sans-serif",
  },

  // ── Left panel ─────────────────────────────────────────────────────────────
  leftPanel: {
    position: 'relative',
    width: '44%',
    background: 'linear-gradient(150deg, #0D2E5C 0%, #0A1F3F 45%, #071529 100%)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    padding: '48px 52px',
    overflow: 'hidden',
    flexShrink: 0,
  },
  // Decorative concentric rings (pure CSS circles)
  ring1: {
    position: 'absolute',
    width: 480, height: 480,
    borderRadius: '50%',
    border: '1px solid rgba(41,171,226,0.18)',
    top: -120, right: -160,
    pointerEvents: 'none',
  },
  ring2: {
    position: 'absolute',
    width: 320, height: 320,
    borderRadius: '50%',
    border: '1px solid rgba(41,171,226,0.12)',
    top: -60, right: -100,
    pointerEvents: 'none',
  },
  ring3: {
    position: 'absolute',
    width: 200, height: 200,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(41,171,226,0.08) 0%, transparent 70%)',
    bottom: 80, left: -60,
    pointerEvents: 'none',
  },

  leftContent: {
    position: 'relative',
    zIndex: 1,
  },
  logoArea: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    marginBottom: 40,
  },
  logoText: {
    display: 'flex',
    flexDirection: 'column',
    lineHeight: 1,
  },
  logoWordmark: {
    fontSize: 26,
    fontWeight: 700,
    color: '#FFFFFF',
    letterSpacing: '-0.5px',
    fontFamily: "'DM Sans', system-ui, sans-serif",
  },
  logoSub: {
    fontSize: 9,
    fontWeight: 500,
    letterSpacing: '0.22em',
    color: 'rgba(255,255,255,0.6)',
    marginTop: 3,
  },
  portalBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 7,
    background: 'rgba(41,171,226,0.18)',
    border: '1px solid rgba(41,171,226,0.35)',
    borderRadius: 20,
    padding: '5px 14px',
    fontSize: 11,
    fontWeight: 500,
    color: '#29ABE2',
    letterSpacing: '0.06em',
    marginBottom: 24,
    width: 'fit-content',
  },
  portalBadgeDot: {
    width: 6, height: 6,
    borderRadius: '50%',
    background: '#29ABE2',
    boxShadow: '0 0 6px #29ABE2',
    animation: 'pulse 2s ease-in-out infinite',
    display: 'inline-block',
  },
  heroTitle: {
    fontSize: 42,
    fontWeight: 700,
    color: '#FFFFFF',
    lineHeight: 1.15,
    letterSpacing: '-1px',
    marginBottom: 18,
    fontFamily: "'DM Sans', system-ui, sans-serif",
  },
  heroSub: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.62)',
    lineHeight: 1.7,
    marginBottom: 36,
  },
  pills: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 8,
  },
  pill: {
    background: 'rgba(255,255,255,0.08)',
    border: '1px solid rgba(255,255,255,0.16)',
    borderRadius: 20,
    padding: '5px 14px',
    fontSize: 11,
    fontWeight: 500,
    color: 'rgba(255,255,255,0.75)',
    letterSpacing: '0.04em',
  },
  versionTag: {
    position: 'absolute',
    bottom: 24, left: 52,
    fontSize: 11,
    color: 'rgba(255,255,255,0.28)',
    letterSpacing: '0.08em',
    fontWeight: 500,
  },

  // ── Right panel ────────────────────────────────────────────────────────────
  rightPanel: {
    flex: 1,
    background: '#F8FAFC',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px 32px',
    overflowY: 'auto',
  },
  formCard: {
    background: '#FFFFFF',
    borderRadius: 16,
    border: '1px solid #E2E8F0',
    boxShadow: '0 4px 24px rgba(26,95,168,0.08), 0 1px 4px rgba(15,23,42,0.04)',
    padding: '44px 48px',
    width: '100%',
    maxWidth: 420,
  },
  formHeader: {
    marginBottom: 32,
  },
  formTitle: {
    fontSize: 26,
    fontWeight: 700,
    color: '#0F172A',
    letterSpacing: '-0.5px',
    marginBottom: 6,
    fontFamily: "'DM Sans', system-ui, sans-serif",
  },
  formSubtitle: {
    fontSize: 13,
    color: '#475569',
  },

  // Alert banner
  alertBanner: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 10,
    padding: '10px 14px',
    borderRadius: 8,
    border: '1px solid',
    fontSize: 13,
    lineHeight: 1.5,
    marginBottom: 20,
  },

  // Form layout
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
  },
  fieldGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: 500,
    color: '#0F172A',
    letterSpacing: '0.01em',
  },
  inputWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  inputIcon: {
    position: 'absolute',
    left: 12,
    color: '#94A3B8',
    display: 'flex',
    alignItems: 'center',
    pointerEvents: 'none',
    zIndex: 1,
  },
  input: {
    width: '100%',
    padding: '10px 12px 10px 40px',
    border: '1px solid #E2E8F0',
    borderRadius: 8,
    fontSize: 14,
    fontFamily: "'DM Sans', system-ui, sans-serif",
    color: '#0F172A',
    background: '#FFFFFF',
    outline: 'none',
    transition: 'border-color 120ms ease, box-shadow 120ms ease',
    // Focus is handled via CSS injection below
  },
  inputError: {
    borderColor: '#EF4444',
  },
  eyeBtn: {
    position: 'absolute',
    right: 10,
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#94A3B8',
    display: 'flex',
    alignItems: 'center',
    padding: 4,
    borderRadius: 4,
    transition: 'color 120ms ease',
  },
  fieldError: {
    fontSize: 12,
    color: '#EF4444',
    marginTop: 2,
  },
  submitBtn: {
    width: '100%',
    padding: '11px 0',
    marginTop: 4,
    background: '#1A5FA8',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: 8,
    fontSize: 15,
    fontWeight: 600,
    fontFamily: "'DM Sans', system-ui, sans-serif",
    cursor: 'pointer',
    letterSpacing: '0.02em',
    transition: 'background 150ms ease, transform 100ms ease, box-shadow 150ms ease',
    boxShadow: '0 2px 8px rgba(26,95,168,0.30)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  submitBtnLoading: {
    background: '#1E3A6E',
    cursor: 'not-allowed',
    boxShadow: 'none',
    transform: 'none',
  },
  footerNote: {
    fontSize: 12,
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 24,
  },
  footerContact: {
    color: '#475569',
    fontWeight: 500,
  },
  copyright: {
    fontSize: 11,
    color: '#CBD5E1',
    marginTop: 28,
    textAlign: 'center',
  },

  // Spinner
  spinner: {
    display: 'inline-flex',
    gap: 5,
    alignItems: 'center',
  },
  dot: {
    width: 6, height: 6,
    borderRadius: '50%',
    background: 'rgba(255,255,255,0.85)',
    display: 'inline-block',
    animation: 'dotBounce 0.9s ease-in-out infinite',
  },
};

// ─── CSS keyframes injected into <head> ─────────────────────────────────────
const keyframes = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');

  @keyframes dotBounce {
    0%, 80%, 100% { transform: scale(0.75); opacity: 0.5; }
    40%           { transform: scale(1.1);  opacity: 1;   }
  }

  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50%       { opacity: 0.45; }
  }

  /* Input focus ring — sky blue brand accent */
  input:focus {
    border-color: #29ABE2 !important;
    box-shadow: 0 0 0 3px rgba(41, 171, 226, 0.18) !important;
  }

  /* Submit button hover / active */
  button[type="submit"]:not(:disabled):hover {
    background: #1E3A6E !important;
    box-shadow: 0 4px 16px rgba(26, 95, 168, 0.40) !important;
    transform: translateY(-1px) !important;
  }
  button[type="submit"]:not(:disabled):active {
    transform: translateY(0) !important;
    box-shadow: 0 2px 6px rgba(26, 95, 168, 0.25) !important;
  }

  /* Eye button hover */
  button[aria-label*="password"]:hover {
    color: #475569 !important;
    background: #F1F5F9 !important;
  }

  /* Responsive: stack panels on narrow screens */
  @media (max-width: 768px) {
    .login-left  { display: none !important; }
    .login-right { padding: 24px 20px !important; }
  }
`;
