// src/features/auth/ResetPasswordPage.jsx
// FR-05: Users created by Admin must reset their password on first login
// before accessing any part of the portal.
//
// Design: matches LoginPage aesthetic — same split panel layout,
// same brand tokens, same DM Sans font.

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// ─── Eye icon ────────────────────────────────────────────────────────────────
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

// ─── Password strength meter ──────────────────────────────────────────────────
function strengthScore(password) {
  let score = 0;
  if (password.length >= 8)              score++;
  if (/[A-Z]/.test(password))           score++;
  if (/[0-9]/.test(password))           score++;
  if (/[^A-Za-z0-9]/.test(password))   score++;
  return score; // 0–4
}

const STRENGTH_LABEL = ['', 'Weak', 'Fair', 'Good', 'Strong'];
const STRENGTH_COLOR = ['', '#EF4444', '#F59E0B', '#29ABE2', '#10B981'];

function StrengthMeter({ password }) {
  if (!password) return null;
  const score = strengthScore(password);
  return (
    <div style={{ marginTop: 8 }}>
      <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            style={{
              flex: 1,
              height: 3,
              borderRadius: 2,
              background: i <= score ? STRENGTH_COLOR[score] : '#E2E8F0',
              transition: 'background 200ms ease',
            }}
          />
        ))}
      </div>
      <span style={{ fontSize: 11, color: STRENGTH_COLOR[score], fontWeight: 500 }}>
        {STRENGTH_LABEL[score]}
      </span>
    </div>
  );
}

// ─── Spinner ──────────────────────────────────────────────────────────────────
function Spinner() {
  return (
    <span style={{ display: 'inline-flex', gap: 5, alignItems: 'center' }}>
      {[0, 160, 320].map((delay) => (
        <span key={delay} style={{
          width: 6, height: 6, borderRadius: '50%',
          background: 'rgba(255,255,255,0.85)',
          display: 'inline-block',
          animation: 'dotBounce 0.9s ease-in-out infinite',
          animationDelay: `${delay}ms`,
        }} />
      ))}
    </span>
  );
}

// ─── Pratiti flower (reused from LoginPage) ───────────────────────────────────
function PratitiFlower({ size = 72 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <ellipse cx="38" cy="52" rx="28" ry="14" fill="#29ABE2" fillOpacity="0.92" transform="rotate(-40 38 52)" />
      <ellipse cx="60" cy="32" rx="28" ry="14" fill="#29ABE2" fillOpacity="0.60" transform="rotate(10 60 32)" />
      <ellipse cx="82" cy="52" rx="28" ry="14" fill="#8B3FA8" fillOpacity="0.88" transform="rotate(40 82 52)" />
      <ellipse cx="72" cy="78" rx="28" ry="14" fill="#C0439A" fillOpacity="0.80" transform="rotate(70 72 78)" />
      <circle cx="60" cy="58" r="8" fill="white" fillOpacity="0.30" />
    </svg>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// ResetPasswordPage
// ════════════════════════════════════════════════════════════════════════════
export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const { user, setUser, resetPassword } = useAuth();

  const [form, setForm] = useState({
    currentPassword: '',
    newPassword:     '',
    confirmPassword: '',
  });
  const [show, setShow]         = useState({ current: false, new: false, confirm: false });
  const [errors, setErrors]     = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading]   = useState(false);
  const [mounted, setMounted]   = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 30);
    return () => clearTimeout(t);
  }, []);

  // If user is not on first login, they shouldn't be here
  useEffect(() => {
    if (user && !user.isFirstLogin) {
      const routes = {
        EMPLOYEE: '/dashboard/employee', SUPPORT_STAFF: '/dashboard/support',
        MANAGER: '/dashboard/manager',   ADMIN: '/dashboard/admin',
      };
      navigate(routes[user.role] ?? '/dashboard/employee', { replace: true });
    }
  }, [user, navigate]);

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors((prev) => ({ ...prev, [e.target.name]: '' }));
    setServerError('');
  }

  function validate() {
    const errs = {};
    if (!form.currentPassword) errs.currentPassword = 'Current password is required.';
    if (!form.newPassword)     errs.newPassword = 'New password is required.';
    else if (form.newPassword.length < 8) errs.newPassword = 'Password must be at least 8 characters.';
    else if (strengthScore(form.newPassword) < 2) errs.newPassword = 'Password is too weak.';
    if (!form.confirmPassword) errs.confirmPassword = 'Please confirm your new password.';
    else if (form.newPassword !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match.';
    if (form.currentPassword && form.newPassword && form.currentPassword === form.newPassword)
      errs.newPassword = 'New password must differ from current password.';
    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    setServerError('');
    try {
      await resetPassword({
        currentPassword: form.currentPassword,
        newPassword:     form.newPassword,
      });
      // Mark isFirstLogin = false in AuthContext so RoleRedirect works immediately
      setUser({ ...user, isFirstLogin: false });
    } catch (err) {
      const msg = err.response?.data?.message;
      setServerError(msg ?? 'Failed to reset password. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const inputField = (name, label, placeholder, showKey) => (
    <div style={styles.fieldGroup}>
      <label htmlFor={name} style={styles.label}>{label}</label>
      <div style={styles.inputWrapper}>
        <input
          id={name}
          name={name}
          type={show[showKey] ? 'text' : 'password'}
          autoComplete="new-password"
          placeholder={placeholder}
          value={form[name]}
          onChange={handleChange}
          disabled={loading}
          style={{ ...styles.input, paddingRight: 44, ...(errors[name] ? styles.inputError : {}) }}
          aria-invalid={!!errors[name]}
        />
        <button
          type="button"
          onClick={() => setShow((s) => ({ ...s, [showKey]: !s[showKey] }))}
          style={styles.eyeBtn}
          aria-label={show[showKey] ? 'Hide' : 'Show'}
          tabIndex={-1}
        >
          <EyeIcon open={show[showKey]} />
        </button>
      </div>
      {name === 'newPassword' && <StrengthMeter password={form.newPassword} />}
      {errors[name] && <span role="alert" style={styles.fieldError}>{errors[name]}</span>}
    </div>
  );

  return (
    <>
      <style>{keyframes}</style>
      <div style={styles.root}>

        {/* ── Left panel ───────────────────────────────────────────────── */}
        <div style={styles.leftPanel}>
          <div style={styles.ring1} aria-hidden="true" />
          <div style={styles.ring2} aria-hidden="true" />

          <div style={{
            ...styles.leftContent,
            opacity: mounted ? 1 : 0,
            transform: mounted ? 'translateY(0)' : 'translateY(24px)',
            transition: 'opacity 0.6s ease, transform 0.6s ease',
          }}>
            <div style={styles.logoArea}>
              <PratitiFlower size={64} />
              <div style={styles.logoText}>
                <span style={styles.logoWordmark}>pratiti</span>
                <span style={styles.logoSub}>TECHNOLOGIES</span>
              </div>
            </div>

            {/* Shield icon */}
            <div style={styles.iconCircle}>
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none"
                stroke="#29ABE2" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                <polyline points="9 12 11 14 15 10"/>
              </svg>
            </div>

            <h1 style={styles.heroTitle}>Secure your<br />account</h1>
            <p style={styles.heroSub}>
              This is a one-time step required for all new accounts.
              Choose a strong password to protect your access.
            </p>

            <div style={styles.rulesList}>
              {[
                'At least 8 characters long',
                'Mix of uppercase & lowercase',
                'Include a number',
                'Include a special character',
              ].map((rule) => (
                <div key={rule} style={styles.ruleItem}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                    stroke="#29ABE2" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                  <span>{rule}</span>
                </div>
              ))}
            </div>
          </div>
          <span style={styles.versionTag}>IIMP v1.0</span>
        </div>

        {/* ── Right panel (form) ────────────────────────────────────────── */}
        <div style={styles.rightPanel}>
          <div style={{
            ...styles.formCard,
            opacity: mounted ? 1 : 0,
            transform: mounted ? 'translateY(0) scale(1)' : 'translateY(20px) scale(0.98)',
            transition: 'opacity 0.55s ease 0.1s, transform 0.55s ease 0.1s',
          }}>
            <div style={styles.formHeader}>
              <div style={styles.stepBadge}>Step required</div>
              <h2 style={styles.formTitle}>Set a new password</h2>
              <p style={styles.formSubtitle}>
                Hi <strong style={{ color: '#0F172A' }}>{user?.fullName ?? user?.username}</strong>,
                your account requires a password reset before you can continue.
              </p>
            </div>

            {serverError && (
              <div role="alert" style={styles.alertBanner}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="2" strokeLinecap="round"
                  strokeLinejoin="round" style={{ flexShrink: 0 }}>
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="12" y1="8" x2="12" y2="12"/>
                  <line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                {serverError}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate style={styles.form}>
              {inputField('currentPassword', 'Current password (temporary)', 'Enter temporary password', 'current')}
              {inputField('newPassword',     'New password',                 'Choose a strong password',  'new')}
              {inputField('confirmPassword', 'Confirm new password',         'Re-enter new password',     'confirm')}

              <button
                type="submit"
                disabled={loading}
                style={{ ...styles.submitBtn, ...(loading ? styles.submitBtnLoading : {}) }}
              >
                {loading ? <Spinner /> : 'Set Password & Continue'}
              </button>
            </form>
          </div>
          <p style={styles.copyright}>
            © {new Date().getFullYear()} Pratiti Technologies. All rights reserved.
          </p>
        </div>
      </div>
    </>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = {
  root: { display: 'flex', height: '100vh', width: '100vw', overflow: 'hidden', fontFamily: "'DM Sans', system-ui, sans-serif" },

  leftPanel: { position: 'relative', width: '44%', background: 'linear-gradient(150deg, #0D2E5C 0%, #0A1F3F 45%, #071529 100%)', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '48px 52px', overflow: 'hidden', flexShrink: 0 },
  ring1: { position: 'absolute', width: 480, height: 480, borderRadius: '50%', border: '1px solid rgba(41,171,226,0.18)', top: -120, right: -160, pointerEvents: 'none' },
  ring2: { position: 'absolute', width: 320, height: 320, borderRadius: '50%', border: '1px solid rgba(41,171,226,0.12)', top: -60, right: -100, pointerEvents: 'none' },

  leftContent: { position: 'relative', zIndex: 1 },
  logoArea: { display: 'flex', alignItems: 'center', gap: 14, marginBottom: 40 },
  logoText: { display: 'flex', flexDirection: 'column', lineHeight: 1 },
  logoWordmark: { fontSize: 24, fontWeight: 700, color: '#FFFFFF', letterSpacing: '-0.5px' },
  logoSub: { fontSize: 9, fontWeight: 500, letterSpacing: '0.22em', color: 'rgba(255,255,255,0.6)', marginTop: 3 },

  iconCircle: { width: 68, height: 68, borderRadius: '50%', background: 'rgba(41,171,226,0.12)', border: '1px solid rgba(41,171,226,0.28)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 28 },
  heroTitle: { fontSize: 38, fontWeight: 700, color: '#FFFFFF', lineHeight: 1.2, letterSpacing: '-1px', marginBottom: 16 },
  heroSub: { fontSize: 13, color: 'rgba(255,255,255,0.62)', lineHeight: 1.7, marginBottom: 28 },
  rulesList: { display: 'flex', flexDirection: 'column', gap: 10 },
  ruleItem: { display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: 'rgba(255,255,255,0.72)' },
  versionTag: { position: 'absolute', bottom: 24, left: 52, fontSize: 11, color: 'rgba(255,255,255,0.28)', letterSpacing: '0.08em', fontWeight: 500 },

  rightPanel: { flex: 1, background: '#F8FAFC', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 32px', overflowY: 'auto' },
  formCard: { background: '#FFFFFF', borderRadius: 16, border: '1px solid #E2E8F0', boxShadow: '0 4px 24px rgba(26,95,168,0.08), 0 1px 4px rgba(15,23,42,0.04)', padding: '44px 48px', width: '100%', maxWidth: 440 },

  formHeader: { marginBottom: 28 },
  stepBadge: { display: 'inline-flex', alignItems: 'center', background: '#FEF3C7', color: '#92400E', borderRadius: 20, padding: '4px 12px', fontSize: 11, fontWeight: 600, letterSpacing: '0.05em', marginBottom: 12 },
  formTitle: { fontSize: 24, fontWeight: 700, color: '#0F172A', letterSpacing: '-0.5px', marginBottom: 8 },
  formSubtitle: { fontSize: 13, color: '#475569', lineHeight: 1.6 },

  alertBanner: { display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 14px', borderRadius: 8, border: '1px solid #EF4444', background: '#FEE2E2', color: '#991B1B', fontSize: 13, lineHeight: 1.5, marginBottom: 20 },

  form: { display: 'flex', flexDirection: 'column', gap: 18 },
  fieldGroup: { display: 'flex', flexDirection: 'column', gap: 6 },
  label: { fontSize: 13, fontWeight: 500, color: '#0F172A' },
  inputWrapper: { position: 'relative', display: 'flex', alignItems: 'center' },
  input: { width: '100%', padding: '10px 12px', border: '1px solid #E2E8F0', borderRadius: 8, fontSize: 14, fontFamily: "'DM Sans', system-ui, sans-serif", color: '#0F172A', background: '#FFFFFF', outline: 'none', transition: 'border-color 120ms ease, box-shadow 120ms ease' },
  inputError: { borderColor: '#EF4444' },
  eyeBtn: { position: 'absolute', right: 10, background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', display: 'flex', alignItems: 'center', padding: 4, borderRadius: 4 },
  fieldError: { fontSize: 12, color: '#EF4444', marginTop: 2 },

  submitBtn: { width: '100%', padding: '11px 0', marginTop: 6, background: '#1A5FA8', color: '#FFFFFF', border: 'none', borderRadius: 8, fontSize: 15, fontWeight: 600, fontFamily: "'DM Sans', system-ui, sans-serif", cursor: 'pointer', letterSpacing: '0.02em', transition: 'background 150ms ease, transform 100ms ease, box-shadow 150ms ease', boxShadow: '0 2px 8px rgba(26,95,168,0.30)', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 44 },
  submitBtnLoading: { background: '#1E3A6E', cursor: 'not-allowed', boxShadow: 'none' },

  copyright: { fontSize: 11, color: '#CBD5E1', marginTop: 28, textAlign: 'center' },
};

const keyframes = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
  @keyframes dotBounce {
    0%, 80%, 100% { transform: scale(0.75); opacity: 0.5; }
    40%           { transform: scale(1.1);  opacity: 1;   }
  }
  input:focus {
    border-color: #29ABE2 !important;
    box-shadow: 0 0 0 3px rgba(41, 171, 226, 0.18) !important;
  }
  button[type="submit"]:not(:disabled):hover {
    background: #1E3A6E !important;
    box-shadow: 0 4px 16px rgba(26, 95, 168, 0.40) !important;
    transform: translateY(-1px) !important;
  }
  button[type="submit"]:not(:disabled):active {
    transform: translateY(0) !important;
  }
`;
