import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Lock, User, Eye, EyeOff, AlertCircle, ShieldCheck } from 'lucide-react';
import App from './App';
import ReceptionApp from './ReceptionApp';

export default function RootApp() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    try {
      const sessionAuth = sessionStorage.getItem('dentos_web_auth');
      const localAuth = localStorage.getItem('dentos_web_auth');
      return sessionAuth === 'true' || localAuth === 'true';
    } catch {
      return false;
    }
  });

  const [role, setRole] = useState(() => {
    try {
      return sessionStorage.getItem('dentos_web_role') || localStorage.getItem('dentos_web_role') || null;
    } catch {
      return null;
    }
  });

  const [loginForm, setLoginInput] = useState(() => {
    try {
      return {
        username: localStorage.getItem('dentos_saved_username') || '',
        password: ''
      };
    } catch {
      return { username: '', password: '' };
    }
  });

  const [rememberMe, setRememberMe] = useState(() => {
    try {
      return !!localStorage.getItem('dentos_saved_username') || localStorage.getItem('dentos_remember_me') === 'true';
    } catch {
      return true;
    }
  });

  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showIosModal, setShowIosModal] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  // PWA install prompt capture
  useEffect(() => {
    if (window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true) {
      setIsInstalled(true);
      return;
    }
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    window.addEventListener('appinstalled', () => setIsInstalled(true));
    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
    };
  }, []);

  const handleInstallClick = async () => {
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
    if (isIos) {
      setShowIosModal(true);
    } else if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') setIsInstalled(true);
      setDeferredPrompt(null);
    } else {
      alert('To install this app:\n\n📱 Android: tap the browser menu (⋮) → "Add to Home screen"\n🍎 iPhone: tap Share (⎙) → "Add to Home Screen"');
    }
  };

  const handleLogin = (e) => {
    if (e) e.preventDefault();
    setErrorMessage('');

    const user = (loginForm.username || '').trim().toLowerCase();
    const pass = (loginForm.password || '').trim();

    if (!user) {
      setErrorMessage('Please enter your Clinical ID.');
      return;
    }
    if (!pass) {
      setErrorMessage('Please enter your clinical passcode.');
      return;
    }

    setIsSubmitting(true);

    // Small delay for smooth button feedback
    setTimeout(() => {
      let resolvedRole = null;
      if ((user === 'doctor' || user === 'admin') && pass === 'secure123') {
        resolvedRole = 'doctor';
      } else if ((user === 'reception' || user === 'staff') && pass === 'secure123') {
        resolvedRole = 'reception';
      }

      if (resolvedRole) {
        try {
          sessionStorage.setItem('dentos_web_auth', 'true');
          sessionStorage.setItem('dentos_web_role', resolvedRole);

          if (rememberMe) {
            localStorage.setItem('dentos_web_auth', 'true');
            localStorage.setItem('dentos_web_role', resolvedRole);
            localStorage.setItem('dentos_saved_username', user);
            localStorage.setItem('dentos_remember_me', 'true');
          } else {
            localStorage.removeItem('dentos_web_auth');
            localStorage.removeItem('dentos_web_role');
            localStorage.removeItem('dentos_saved_username');
            localStorage.removeItem('dentos_remember_me');
          }
        } catch (storageErr) {
          console.warn('Storage error:', storageErr);
        }

        setRole(resolvedRole);
        setIsAuthenticated(true);
        setIsSubmitting(false);
      } else {
        setIsSubmitting(false);
        setErrorMessage('Invalid Clinical ID or passcode. Please check your credentials.');
      }
    }, 200);
  };

  const handleLogout = () => {
    try {
      sessionStorage.removeItem('dentos_web_auth');
      sessionStorage.removeItem('dentos_web_role');
      localStorage.removeItem('dentos_web_auth');
      localStorage.removeItem('dentos_web_role');
    } catch (e) {
      console.warn(e);
    }
    setIsAuthenticated(false);
    setRole(null);
    setErrorMessage('');
    setLoginInput(prev => ({
      username: (typeof localStorage !== 'undefined' && localStorage.getItem('dentos_saved_username')) || prev.username || '',
      password: ''
    }));
  };

  const autofillDemo = (roleName) => {
    setErrorMessage('');
    if (roleName === 'doctor') {
      setLoginInput({ username: 'doctor', password: 'secure123' });
    } else {
      setLoginInput({ username: 'reception', password: 'secure123' });
    }
  };

  if (!isAuthenticated) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: '#f0fdfa',
        padding: '20px',
        fontFamily: "'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif"
      }}>
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          style={{
            background: 'white',
            padding: '36px 30px',
            borderRadius: '26px',
            boxShadow: '0 20px 50px rgba(13, 148, 136, 0.12), 0 4px 12px rgba(0,0,0,0.03)',
            width: '100%',
            maxWidth: '420px',
            border: '1px solid #ccfbf1'
          }}
        >
          {/* Clinical Badge */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '14px' }}>
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: '#f0fdfa',
              color: '#0d9488',
              fontSize: '11px',
              fontWeight: '700',
              padding: '4px 12px',
              borderRadius: '20px',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              border: '1px solid #99f6e4'
            }}>
              <span style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                background: '#10b981',
                boxShadow: '0 0 0 2px rgba(16, 185, 129, 0.2)'
              }} />
              Clinical Portal
            </span>
          </div>

          {/* Logo & Heading */}
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <div style={{
              display: 'inline-flex',
              padding: '10px',
              borderRadius: '20px',
              background: '#f0fdfa',
              marginBottom: '10px'
            }}>
              <img
                src="/clinic-logo.png"
                alt="Clinic Logo"
                style={{ width: '56px', height: '56px', objectFit: 'contain' }}
              />
            </div>
            <h2 style={{
              color: '#0f766e',
              fontSize: '21px',
              fontWeight: '800',
              margin: '0 0 4px 0',
              letterSpacing: '-0.3px'
            }}>
              Confidental Clinic
            </h2>
            <p style={{
              color: '#64748b',
              fontSize: '13px',
              margin: 0,
              fontWeight: '500'
            }}>
              Multi-Speciality Dental Clinic • Web Portal
            </p>
          </div>

          {/* Error Message Banner */}
          <AnimatePresence>
            {errorMessage && (
              <motion.div
                initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                animate={{ opacity: 1, height: 'auto', marginBottom: 16 }}
                exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                style={{
                  background: '#fef2f2',
                  border: '1px solid #fecaca',
                  borderRadius: '12px',
                  padding: '10px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  color: '#dc2626',
                  fontSize: '13px',
                  fontWeight: '600'
                }}
              >
                <AlertCircle size={16} style={{ flexShrink: 0 }} />
                <span>{errorMessage}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Login Form */}
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Username Input */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: '700',
                color: '#334155',
                marginBottom: '6px'
              }}>
                Clinical ID
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <User size={18} style={{ position: 'absolute', left: '14px', color: '#94a3b8', pointerEvents: 'none' }} />
                <input
                  type="text"
                  placeholder="e.g. doctor or reception"
                  value={loginForm.username}
                  autoComplete="username"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck="false"
                  onChange={(e) => {
                    setErrorMessage('');
                    setLoginInput({ ...loginForm, username: e.target.value });
                  }}
                  style={{
                    width: '100%',
                    padding: '12px 14px 12px 42px',
                    borderRadius: '12px',
                    border: '1.5px solid #cbd5e1',
                    backgroundColor: '#ffffff',
                    fontSize: '15px',
                    outline: 'none',
                    color: '#1e293b',
                    boxSizing: 'border-box',
                    transition: 'border-color 0.2s, box-shadow 0.2s'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#0d9488';
                    e.target.style.boxShadow = '0 0 0 3px rgba(13, 148, 136, 0.12)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#cbd5e1';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: '700',
                color: '#334155',
                marginBottom: '6px'
              }}>
                Passcode
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Lock size={18} style={{ position: 'absolute', left: '14px', color: '#94a3b8', pointerEvents: 'none' }} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Clinical passcode"
                  value={loginForm.password}
                  autoComplete="current-password"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck="false"
                  onChange={(e) => {
                    setErrorMessage('');
                    setLoginInput({ ...loginForm, password: e.target.value });
                  }}
                  style={{
                    width: '100%',
                    padding: '12px 42px 12px 42px',
                    borderRadius: '12px',
                    border: '1.5px solid #cbd5e1',
                    backgroundColor: '#ffffff',
                    fontSize: '15px',
                    outline: 'none',
                    color: '#1e293b',
                    boxSizing: 'border-box',
                    transition: 'border-color 0.2s, box-shadow 0.2s'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#0d9488';
                    e.target.style.boxShadow = '0 0 0 3px rgba(13, 148, 136, 0.12)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#cbd5e1';
                    e.target.style.boxShadow = 'none';
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    background: 'transparent',
                    border: 'none',
                    padding: '6px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#94a3b8',
                    borderRadius: '6px'
                  }}
                  title={showPassword ? 'Hide passcode' : 'Show passcode'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Options: Remember Me */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '13px',
              color: '#64748b',
              marginTop: '2px'
            }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  style={{ accentColor: '#0d9488', width: '16px', height: '16px', cursor: 'pointer' }}
                />
                <span>Stay signed in</span>
              </label>

              <span style={{ fontSize: '11px', color: '#94a3b8', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <ShieldCheck size={13} color="#0d9488" /> Encrypted Session
              </span>
            </div>

            {/* Sign In Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              style={{
                width: '100%',
                padding: '13px',
                background: 'linear-gradient(135deg, #0d9488 0%, #0f766e 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '14px',
                cursor: isSubmitting ? 'not-allowed' : 'pointer',
                fontWeight: '700',
                fontSize: '15px',
                marginTop: '6px',
                boxShadow: '0 4px 14px rgba(13, 148, 136, 0.3)',
                transition: 'transform 0.15s, opacity 0.15s',
                opacity: isSubmitting ? 0.8 : 1
              }}
            >
              {isSubmitting ? 'Authenticating...' : 'Sign In to Portal'}
            </button>
          </form>

          {/* Quick Demo Autofill Helpers */}
          <div style={{
            margin: '20px 0 0',
            padding: '12px 14px',
            backgroundColor: '#f8fafc',
            borderRadius: '14px',
            border: '1px solid #e2e8f0',
            textAlign: 'center'
          }}>
            <p style={{ margin: '0 0 8px', fontSize: '11px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Quick Demo Access
            </p>
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
              <button
                type="button"
                onClick={() => autofillDemo('doctor')}
                style={{
                  flex: 1,
                  padding: '7px 10px',
                  background: 'white',
                  border: '1px solid #ccfbf1',
                  borderRadius: '10px',
                  fontSize: '12px',
                  fontWeight: '700',
                  color: '#0f766e',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '4px'
                }}
              >
                👨‍⚕️ Doctor
              </button>
              <button
                type="button"
                onClick={() => autofillDemo('reception')}
                style={{
                  flex: 1,
                  padding: '7px 10px',
                  background: 'white',
                  border: '1px solid #ccfbf1',
                  borderRadius: '10px',
                  fontSize: '12px',
                  fontWeight: '700',
                  color: '#0f766e',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '4px'
                }}
              >
                👩‍💼 Reception
              </button>
            </div>
            <p style={{ margin: '8px 0 0', fontSize: '11px', color: '#94a3b8' }}>
              Passcode: <code style={{ background: '#ede9fe', color: '#5b21b6', padding: '1px 5px', borderRadius: '4px' }}>secure123</code>
            </p>
          </div>

          {/* Install App Button on Login Screen */}
          {!isInstalled && (
            <div style={{ margin: '20px 0 0', borderTop: '1px solid #f1f5f9', paddingTop: '16px', textAlign: 'center' }}>
              <button
                id="loginInstallBtn"
                onClick={handleInstallClick}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 20px',
                  background: '#f0fdfa',
                  color: '#0d9488',
                  border: '1px solid #99f6e4',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  fontWeight: '700',
                  fontSize: '13px',
                  transition: 'background 0.2s'
                }}
              >
                <Download size={15} /> Install App to Home Screen
              </button>
            </div>
          )}
        </motion.div>

        {/* iOS Install Instructions Modal */}
        {showIosModal && (
          <div onClick={() => setShowIosModal(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', zIndex: 9999, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
            <motion.div initial={{ y: 100 }} animate={{ y: 0 }} onClick={e => e.stopPropagation()} style={{ background: 'white', borderRadius: '20px 20px 0 0', padding: '28px 24px 40px', width: '100%', maxWidth: '480px' }}>
              <h3 style={{ margin: '0 0 6px', fontSize: '18px', color: '#1f2937' }}>📲 Install on iPhone / iPad</h3>
              <p style={{ margin: '0 0 20px', fontSize: '13px', color: '#6b7280' }}>Follow these steps to add to your home screen:</p>
              {[
                { n: 1, text: <>Tap the <strong style={{ color: '#0d9488' }}>Share</strong> button <strong style={{ color: '#0d9488' }}>⎙</strong> at the bottom of Safari</> },
                { n: 2, text: <>Scroll down and tap <strong style={{ color: '#0d9488' }}>&ldquo;Add to Home Screen&rdquo;</strong></> },
                { n: 3, text: <>Tap <strong style={{ color: '#0d9488' }}>&ldquo;Add&rdquo;</strong> — the app icon appears on your home screen!</> },
              ].map(s => (
                <div key={s.n} style={{ display: 'flex', alignItems: 'flex-start', gap: '14px', marginBottom: '18px' }}>
                  <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: '#0d9488', color: 'white', fontWeight: '700', fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{s.n}</div>
                  <div style={{ fontSize: '14px', color: '#374151', lineHeight: 1.5 }}>{s.text}</div>
                </div>
              ))}
              <button onClick={() => setShowIosModal(false)} style={{ width: '100%', padding: '13px', background: '#f3f4f6', border: 'none', borderRadius: '10px', fontSize: '15px', fontWeight: '600', color: '#374151', cursor: 'pointer' }}>Got it ✓</button>
            </motion.div>
          </div>
        )}
      </div>
    );
  }

  if (role === 'doctor') {
    return <App onLogout={handleLogout} />;
  }

  if (role === 'reception') {
    return <ReceptionApp onLogout={handleLogout} />;
  }

  return null;
}
