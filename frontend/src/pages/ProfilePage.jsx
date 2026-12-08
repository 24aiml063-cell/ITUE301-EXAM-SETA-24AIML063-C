import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNavigate } from 'react-router-dom';

const ROLE_BADGE = {
  customer: { label: 'Customer', color: '#0d6efd' },
  agent:    { label: 'Agent',    color: '#6f42c1' },
  admin:    { label: 'Admin',    color: '#dc3545' },
};

export default function ProfilePage() {
  const { customer, role, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const badge = ROLE_BADGE[role] || { label: role, color: '#6c757d' };

  const handleLogout = () => { logout(); navigate('/'); };

  const initials = (customer?.name || customer?.email || '?')
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const joinedDate = customer?.createdAt
    ? new Date(customer.createdAt).toLocaleDateString('en-IN', {
        year: 'numeric', month: 'long', day: 'numeric',
      })
    : '—';

  return (
    <div className="page">
      <h1>My Profile</h1>

      <div className="profile-card">

        {/* Avatar */}
        <div className="profile-avatar">{initials}</div>

        {/* Name + role badge */}
        <div className="profile-name">
          {customer?.name || 'User'}
          <span className="profile-role-badge" style={{ background: badge.color }}>
            {badge.label}
          </span>
        </div>

        {/* Details grid */}
        <div className="profile-details">
          <div className="profile-row">
            <span className="profile-label">📧 Email</span>
            <span className="profile-value">{customer?.email || '—'}</span>
          </div>
          <div className="profile-row">
            <span className="profile-label">📱 Phone</span>
            <span className="profile-value">{customer?.phone || 'Not provided'}</span>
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

        {/* Theme toggle */}
        <div className="profile-section-title">Appearance</div>
        <div className="theme-toggle-row">
          <span>{theme === 'light' ? '☀️ Light Mode' : '🌙 Dark Mode'}</span>
          <button
            className={`theme-toggle-btn ${theme === 'dark' ? 'dark' : ''}`}
            onClick={toggleTheme}
            aria-label="Toggle theme"
          >
            <span className="toggle-thumb" />
          </button>
        </div>

        {/* Actions */}
        <div className="profile-actions">
          <button className="btn-logout" style={{ width: '100%', padding: '0.65rem' }} onClick={handleLogout}>
            🚪 Logout
          </button>
        </div>
      </div>
    </div>
  );
}
