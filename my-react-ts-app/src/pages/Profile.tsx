import React, { useState, useMemo, useEffect } from 'react';
import useProfile from '../hooks/useProfile';
import { useToast } from '../components/ToastProvider';
import useUiSettings from '../hooks/useUiSettings';

type AuthMode = 'login' | 'signup';
const AUTH_LS_KEY = 'fyntra_auth_user_v1';

function validateEmail(email: string) {
  return /\S+@\S+\.\S+/.test(email);
}

function passwordStrength(password: string) {
  let score = 0;
  if (!password) return { score, label: 'Too short' };
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  const labels = ['Very weak', 'Weak', 'Okay', 'Strong', 'Very strong'];
  return { score, label: labels[Math.min(score, labels.length - 1)] };
}

const Profile: React.FC = () => {
  const { profile, update } = useProfile();
  const { push } = useToast();
  const { settings } = useUiSettings();

  // Auth form state
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [occupation, setOccupation] = useState('');
  const [mobile, setMobile] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const clearAuth = () => {
    setEmail(''); setPassword(''); setConfirm(''); setName(''); setErrors({});
  };

  const triggerConfetti = (count = 20) => {
  const colors = ['#1f6feb', '#7c3aed', '#06b6d4', '#a78bfa', '#ef4444'];
    const container = document.createElement('div');
    container.className = 'confetti-container';
    document.body.appendChild(container);
    for (let i = 0; i < count; i++) {
      const el = document.createElement('span');
      el.className = 'confetti-piece';
      el.style.background = colors[Math.floor(Math.random() * colors.length)];
      el.style.left = `${Math.random() * 100}%`;
      el.style.transform = `translateY(-10vh) rotate(${Math.random() * 360}deg)`;
      container.appendChild(el);
      el.addEventListener('animationend', () => el.remove());
    }
    setTimeout(() => container.remove(), 2200);
  };

  const handleSocial = (provider: string) => {
    setLoading(true);
    setTimeout(() => {
      push({ message: `Signed in with ${provider} (mock)`, type: 'success' });
      update({ name: `${provider} user` });
      clearAuth();
      setLoading(false);
      setShowSuccess(true);
      triggerConfetti();
      setTimeout(() => setShowSuccess(false), 900);
    }, 600);
  };

  // realtime validations
  useEffect(() => {
    const next: Record<string, string> = { ...errors };
    if (email) {
      if (!validateEmail(email)) next.email = 'Email is invalid'; else delete next.email;
    }
    if (password) {
      if (password.length < 8) next.password = 'Password must be at least 8 characters'; else delete next.password;
    }
    if (mode === 'signup' && confirm) {
      if (password !== confirm) next.confirm = 'Passwords do not match'; else delete next.confirm;
    }
    if (mode === 'signup' && name) {
      if (!name.trim()) next.name = 'Full name is required'; else delete next.name;
    }
    if (mode === 'signup' && occupation) {
      if (!occupation.trim()) next.occupation = 'Occupation is required'; else delete next.occupation;
    }
    if (mode === 'signup' && age) {
      const n = Number(age);
      if (!Number.isInteger(n) || n < 13 || n > 120) next.age = 'Enter a valid age (13-120)'; else delete next.age;
    }
    if (mode === 'signup' && mobile) {
      if (!/^\+?[0-9]{7,15}$/.test(mobile)) next.mobile = 'Enter a valid mobile number (10 digits)'; else delete next.mobile;
    }
    setErrors(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [email, password, confirm, name, occupation, age, mobile, mode]);

  const saveUserToStorageExtended = (user: { name?: string; email: string; password: string; age?: string; occupation?: string; mobile?: string }) => {
    try { localStorage.setItem(AUTH_LS_KEY, JSON.stringify(user)); } catch {}
  };

  const readUserFromStorage = () => {
    try { const raw = localStorage.getItem(AUTH_LS_KEY); return raw ? JSON.parse(raw) : null; } catch { return null; }
  };

  const handleSignup = (e?: React.FormEvent) => {
    e?.preventDefault();
    const finalErrors: Record<string, string> = {};
    if (!name.trim()) finalErrors.name = 'Full name is required';
    if (!email.trim()) finalErrors.email = 'Email is required'; else if (!validateEmail(email)) finalErrors.email = 'Email is invalid';
    if (!password) finalErrors.password = 'Password is required'; else if (password.length < 8) finalErrors.password = 'Password must be at least 8 characters';
    if (password !== confirm) finalErrors.confirm = 'Passwords do not match';
    setErrors(finalErrors);
    if (Object.keys(finalErrors).length > 0) return;
    setLoading(true);
    setTimeout(() => {
      saveUserToStorageExtended({ name, email, password, age, occupation, mobile });
      push({ message: 'Signup successful ', type: 'success' });
      clearAuth(); setMode('login'); setLoading(false); setShowSuccess(true); triggerConfetti(); setTimeout(() => setShowSuccess(false), 900);
    }, 600);
  };

  const handleLogin = (e?: React.FormEvent) => {
    e?.preventDefault();
    const finalErrors: Record<string, string> = {};
    if (!email.trim()) finalErrors.email = 'Email is required'; else if (!validateEmail(email)) finalErrors.email = 'Email is invalid';
    if (!password) finalErrors.password = 'Password is required';
    setErrors(finalErrors);
    if (Object.keys(finalErrors).length > 0) return;
    setLoading(true);
    setTimeout(() => {
      const stored = readUserFromStorage();
      if (!stored) { push({ message: 'No user found — please sign up first', type: 'error' }); setLoading(false); return; }
      if (stored.email !== email || stored.password !== password) { push({ message: 'Invalid credentials', type: 'error' }); setLoading(false); return; }
      push({ message: `Welcome back ${stored.name || 'user'}`, type: 'success' }); if (stored.name) update({ name: stored.name }); clearAuth(); setLoading(false); setShowSuccess(true); setTimeout(() => setShowSuccess(false), 900);
    }, 450);
  };

  const pwdStrength = useMemo(() => passwordStrength(password), [password]);
  const canSubmitSignup = useMemo(() => {
    const ageOk = (() => { const n = Number(age); return Number.isInteger(n) && n >= 13 && n <= 120; })();
    const mobileOk = /^\+?[0-9]{7,15}$/.test(mobile);
    return !!(name.trim() && validateEmail(email) && password.length >= 8 && password === confirm && occupation.trim() && ageOk && mobileOk);
  }, [name, email, password, confirm, occupation, age, mobile]);
  const canSubmitLogin = useMemo(() => validateEmail(email) && password.length > 0, [email, password]);

  return (
    <div className="profile-wrapper">
      <div aria-hidden={!showSuccess} aria-live="polite" className={`success-overlay ${showSuccess ? 'show' : ''}`}>
        <svg className="check" viewBox="0 0 52 52" width="92" height="92" aria-hidden>
          <circle cx="26" cy="26" r="25" fill="none" />
          <path fill="none" d="M14 27 l7 7 17 -17" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <div className="container">
        <div>
          <div className="card padded" style={{ marginTop: 0, maxWidth: 760 }}>
            <h3>Account</h3>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <button className={mode === 'login' ? 'btn primary' : 'btn'} onClick={() => { setMode('login'); setErrors({}); }} >Login</button>
              <button className={mode === 'signup' ? 'btn primary' : 'btn'} onClick={() => { setMode('signup'); setErrors({}); }} >Sign up</button>
            </div>

            <div style={{ display: 'flex', gap: 8, marginBottom: 12, alignItems: 'center' }}>
              <div style={{ flex: 1, color: 'var(--muted)' }}>Or continue with</div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn" onClick={() => handleSocial('Google')} aria-label="Sign in with Google">Google</button>
                <button className="btn" onClick={() => handleSocial('Microsoft')} aria-label="Sign in with Microsoft">Microsoft</button>
              </div>
            </div>

            {mode === 'login' ? (
              <form onSubmit={handleLogin} style={{ display: 'grid', gap: 8, gridTemplateColumns: '1fr 320px' }}>
                <div>
                  <label htmlFor="login-email">Email</label>
                  <input id="login-email" aria-invalid={!!errors.email} aria-describedby={errors.email ? 'error-login-email' : undefined} value={email} onChange={e => setEmail(e.target.value)} placeholder="sivaprasath@gmail.com" />
                  {errors.email && <div id="error-login-email" role="alert" className="error">{errors.email}</div>}

                  <label style={{ marginTop: 8 }} htmlFor="login-password">Password</label>
                  <div style={{ position: 'relative' }}>
                    <input id="login-password" type={showPassword ? 'text' : 'password'} aria-describedby={errors.password ? 'error-login-password' : undefined} value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" />
                    <button type="button" aria-label="Toggle password visibility" className="password-toggle" onClick={() => setShowPassword(s => !s)}>{showPassword ? 'Hide' : 'Show'}</button>
                  </div>
                  {errors.password && <div id="error-login-password" role="alert" className="error">{errors.password}</div>}

                  <div style={{ marginTop: 12 }}>
                    <button className="btn primary" disabled={!canSubmitLogin || loading}>{loading ? 'Signing in…' : 'Log in'}</button>
                    <button type="button" className="btn" style={{ marginLeft: 8 }} onClick={clearAuth}>Clear</button>
                  </div>
                </div>

                <div style={{ paddingLeft: 16 }}>
                  <div className="muted"> Sign up first if you don't have an account.</div>
                </div>
              </form>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); handleSignup(); }} style={{ display: 'grid', gap: 8, gridTemplateColumns: '1fr 320px' }}>
                <div>
                  <label htmlFor="signup-name">Full name</label>
                  <input id="signup-name" aria-describedby={errors.name ? 'error-signup-name' : undefined} value={name} onChange={e => setName(e.target.value)} placeholder="siva prasath" />
                  {errors.name && <div id="error-signup-name" role="alert" className="error">{errors.name}</div>}

                  <label style={{ marginTop: 8 }} htmlFor="signup-email">Email</label>
                  <input id="signup-email" aria-describedby={errors.email ? 'error-signup-email' : undefined} value={email} onChange={e => setEmail(e.target.value)} placeholder="sivaprasath@gmail.com" />
                  {errors.email && <div id="error-signup-email" role="alert" className="error">{errors.email}</div>}

                  <label style={{ marginTop: 8 }} htmlFor="signup-occupation">Occupation</label>
                  <input id="signup-occupation" aria-describedby={errors.occupation ? 'error-signup-occupation' : undefined} value={occupation} onChange={e => setOccupation(e.target.value)} placeholder="e.g. Manager" />
                  {errors.occupation && <div id="error-signup-occupation" role="alert" className="error">{errors.occupation}</div>}

                  <label style={{ marginTop: 8 }} htmlFor="signup-age">Age</label>
                  <input id="signup-age" aria-describedby={errors.age ? 'error-signup-age' : undefined} value={age} onChange={e => setAge(e.target.value)} placeholder="e.g. 29" />
                  {errors.age && <div id="error-signup-age" role="alert" className="error">{errors.age}</div>}

                  <label style={{ marginTop: 8 }} htmlFor="signup-mobile">Mobile number</label>
                  <input id="signup-mobile" aria-describedby={errors.mobile ? 'error-signup-mobile' : undefined} value={mobile} onChange={e => setMobile(e.target.value)} placeholder="e.g. +916578489896" />
                  {errors.mobile && <div id="error-signup-mobile" role="alert" className="error">{errors.mobile}</div>}

                  <label style={{ marginTop: 8 }} htmlFor="signup-password">Password</label>
                  <div style={{ position: 'relative' }}>
                    <input id="signup-password" aria-describedby={errors.password ? 'error-signup-password' : undefined} type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 chars" />
                    <button type="button" aria-label="Toggle password visibility" className="password-toggle" onClick={() => setShowPassword(s => !s)}>{showPassword ? 'Hide' : 'Show'}</button>
                  </div>
                  {errors.password && <div id="error-signup-password" role="alert" className="error">{errors.password}</div>}

                  <div className="pwd-strength" aria-hidden>
                    <div className={`strength-label`}>{pwdStrength.label}</div>
                    <div className="strength-bars">
                      {Array.from({ length: 4 }).map((_, i) => (
                        <span key={i} className={`strength-bar ${i < pwdStrength.score ? 'on' : ''}`}></span>
                      ))}
                    </div>
                  </div>

                  <label style={{ marginTop: 8 }} htmlFor="signup-confirm">Confirm password</label>
                  <input id="signup-confirm" aria-describedby={errors.confirm ? 'error-signup-confirm' : undefined} type={showPassword ? 'text' : 'password'} value={confirm} onChange={e => setConfirm(e.target.value)} placeholder="Repeat password" />
                  {errors.confirm && <div id="error-signup-confirm" role="alert" className="error">{errors.confirm}</div>}

                  <div style={{ marginTop: 12 }}>
                    <button className="btn primary" disabled={!canSubmitSignup || loading}>{loading ? 'Creating…' : 'Create account'}</button>
                    <button type="button" className="btn" style={{ marginLeft: 8 }} onClick={clearAuth}>Clear</button>
                  </div>
                </div>

                <div style={{ paddingLeft: 16 }}>
                  <div className="muted"></div>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
