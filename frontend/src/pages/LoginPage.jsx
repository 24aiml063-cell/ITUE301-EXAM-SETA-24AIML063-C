import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  // 'login' | 'register'
  const [mode, setMode] = useState('login');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const switchMode = (m) => {
    setMode(m);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'register') {
        // Register first, then auto-login
        await api.register({ name, email, password });
      }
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
    <div className="page login-page">
      <h1>SwiftParcel</h1>

      {/* Tab switcher */}
      <div className="auth-tabs">
        <button
          type="button"
          className={`auth-tab${mode === 'login' ? ' active' : ''}`}
          onClick={() => switchMode('login')}
        >
          Sign In
        </button>
        <button
          type="button"
          className={`auth-tab${mode === 'register' ? ' active' : ''}`}
          onClick={() => switchMode('register')}
        >
          Register
        </button>
      </div>

      <form onSubmit={handleSubmit} className="login-form">
        {mode === 'register' && (
          <label>
            Full Name
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Priya Sharma"
              required
            />
          </label>
        )}

        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />
        </label>

        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            minLength={6}
          />
        </label>

        {error && <p className="error">{error}</p>}

        <button type="submit" disabled={busy}>
          {busy
            ? mode === 'register' ? 'Creating account…' : 'Signing in…'
            : mode === 'register' ? 'Create Account & Sign In' : 'Login'}
        </button>
      </form>

      <p className="hint">
        {mode === 'login'
          ? <>New customer? <button type="button" className="link-btn" onClick={() => switchMode('register')}>Create a free account</button></>
          : <>Already have an account? <button type="button" className="link-btn" onClick={() => switchMode('login')}>Sign in</button></>
        }
      </p>
    </div>
  );
}
