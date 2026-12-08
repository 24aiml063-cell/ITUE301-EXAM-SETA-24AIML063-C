import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNavigate, Link } from 'react-router-dom';

const ROLE_BADGE = {
  customer: { label: 'Customer', color: '#3b82f6' },
  agent:    { label: 'Agent',    color: '#8b5cf6' },
  admin:    { label: 'Admin',    color: '#ef4444' },
};

export default function ProfilePage() {
  const { customer, role, logout } = useAuth();
  const { theme, toggleTheme }     = useTheme();
  const navigate = useNavigate();

  const badge = ROLE_BADGE[role] || { label: role, color: '#6b7280' };

  const initials = (customer?.name || customer?.email || '?')
    .split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  const joinedDate = customer?.createdAt
    ? new Date(customer.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })
    : '—';

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <div className="page">
      <div className="page-header">
        <h1>👤 My Profile</h1>
        <p>Your account details and preferences</p>
      </div>

      <div className="profile-wrapper">
        <div className="profile-card">
          {/* Banner */}
          <div className="profile-banner" />

          <div className="profile-body">
            {/* Avatar + name */}
            <div className="profile-avatar">{initials}</div>

            <div className="profile-name-row">
              <span className="profile-name">{customer?.name || 'User'}</span>
              <span className="profile-role-badge" style={{ background: badge.color }}>
                {badge.label}
              </span>
            </div>

            {/* Details */}
            <div className="profile-details">
              <div className="profile-row">
                <span className="profile-label">📧 Email</span>
                <span className="profile-value">{customer?.email || '—'}</span>
              </div>
              <div className="profile-row">
                <span className="profile-label">📱 Phone</span>
                <span className="profile-value">{customer?.phone || <em style={{ color: 'var(--text-muted)' }}>Not provided</em>}</span>
              </div>
              <div className="profile-row">
                <span className="profile-label">🎭 Role</span>
                <span className="profile-value" style={{ textTransform: 'capitalize' }}>{role}</span>
              </div>
              <div className="profile-row">
                <span className="profile-label">📅 Member since</span>
                <span className="profile-value">{joinedDate}</span>
              </div>
            </div>

            {/* Appearance */}
            <div className="profile-section-title">⚙️ Appearance</div>
            <div className="theme-toggle-row">
              <span>{theme === 'light' ? '☀️ Light Mode' : '🌙 Dark Mode'}</span>
              <button
                className={`theme-toggle-btn${theme === 'dark' ? ' dark' : ''}`}
                onClick={toggleTheme}
                aria-label="Toggle theme"
              >
                <span className="toggle-thumb" />
              </button>
            </div>

            {/* Quick links */}
            <div className="profile-section-title">🔗 Quick Links</div>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <Link to="/book" style={{ flex: 1, textAlign: 'center', padding: '0.6rem', background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', color: 'var(--text)', fontSize: '0.875rem', fontWeight: 500 }}>
                📦 Book Parcel
              </Link>
              <Link to="/my-parcels" style={{ flex: 1, textAlign: 'center', padding: '0.6rem', background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', color: 'var(--text)', fontSize: '0.875rem', fontWeight: 500 }}>
                📋 My Parcels
              </Link>
            </div>

            {/* Actions */}
            <div className="profile-actions">
              <button
                onClick={handleLogout}
                style={{ width: '100%', padding: '0.7rem', background: 'rgba(239,68,68,0.08)', color: 'var(--danger)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 'var(--radius)', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem', transition: 'all 0.15s' }}
                onMouseEnter={(e) => { e.target.style.background = 'var(--danger)'; e.target.style.color = '#fff'; }}
                onMouseLeave={(e) => { e.target.style.background = 'rgba(239,68,68,0.08)'; e.target.style.color = 'var(--danger)'; }}
              >
                🚪 Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
