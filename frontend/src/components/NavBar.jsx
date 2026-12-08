import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function NavBar() {
  const { customer, role, isAuthenticated, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <nav className="navbar">
      <Link to="/" className="brand">🚚 SwiftParcel</Link>

      <div className="nav-links">
        {isAuthenticated && <Link to="/book">Book Parcel</Link>}
        {isAuthenticated && <Link to="/my-parcels">My Parcels</Link>}
        {role === 'agent' && <Link to="/agent">Agent Panel</Link>}

        {/* Theme toggle pill */}
        <button
          className="theme-nav-btn"
          onClick={toggleTheme}
          title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
        >
          {theme === 'light' ? '🌙' : '☀️'}
        </button>

        {/* Profile avatar link */}
        {isAuthenticated && (
          <Link to="/profile" className="nav-avatar" title="My Profile">
            {(customer?.name || customer?.email || '?')
              .split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()}
          </Link>
        )}

        {isAuthenticated && (
          <button onClick={handleLogout} className="btn-logout">Logout</button>
        )}
      </div>
    </nav>
  );
}
