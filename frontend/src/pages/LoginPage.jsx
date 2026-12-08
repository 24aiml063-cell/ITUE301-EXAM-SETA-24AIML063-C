import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate   = useNavigate();

  const [mode,     setMode]     = useState('login');
  const [name,     setName]     = useState('');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [error,    setError]    = useState('');
  const [busy,     setBusy]     = useState(false);

  const switchMode = (m) => { setMode(m); setError(''); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      if (mode === 'register') await api.register({ name, email, password });
      const data = await login({ email, password });
      const role = data?.customer?.role ?? data?.role;
      navigate(role === 'agent' ? '/agent' : '/book');
    } catch (err) {
      setError(err.message || (mode === 'register' ? 'Registration failed' : 'Login failed'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        {/* Logo */}
        <div className="login-logo">
          <span className="login-logo-icon">🚚</span>
          <h1>SwiftParcel</h1>
          <p>Fast. Reliable. Trackable.</p>
        </div>

        {/* Tab switcher */}
        <div className="auth-tabs">
          <button className={`auth-tab${mode === 'login'    ? ' active' : ''}`} type="button" onClick={() => switchMode('login')}>Sign In</button>
          <button className={`auth-tab${mode === 'register' ? ' active' : ''}`} type="button" onClick={() => switchMode('register')}>Register</button>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {mode === 'register' && (
            <label className="form-label">
              Full Name
              <input type="text" value={name} onChange={(e) => setName(e.target.value)}
                placeholder="Priya Sharma" required />
            </label>
          )}

          <label className="form-label">
            Email address
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com" required />
          </label>

          <label className="form-label">
            Password
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••" required minLength={6} />
          </label>

          {error && (
            <div className="error-box">⚠️ {error}</div>
          )}

          <button type="submit" disabled={busy}>
            {busy
              ? (mode === 'register' ? 'Creating account…' : 'Signing in…')
              : (mode === 'register' ? '🚀 Create Account & Sign In' : '→ Sign In')}
          </button>
        </form>

        <p className="hint">
          {mode === 'login'
            ? <>New here? <button type="button" className="link-btn" onClick={() => switchMode('register')}>Create a free account</button></>
            : <>Already have an account? <button type="button" className="link-btn" onClick={() => switchMode('login')}>Sign in</button></>}
        </p>
      </div>
    </div>
  );
}
