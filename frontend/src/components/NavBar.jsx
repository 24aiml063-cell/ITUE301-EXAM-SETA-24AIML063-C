import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, role, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand">🚚 SwiftParcel</Link>
      <div className="nav-links">
        {isAuthenticated && <Link to="/book">Book Parcel</Link>}
        {isAuthenticated && <Link to="/my-parcels">My Parcels</Link>}
        {role === 'agent' && <Link to="/agent">Agent Panel</Link>}
        {isAuthenticated && <span className="user-chip">Hi, {customer?.name || customer?.email} ({role})</span>}
        {isAuthenticated && <button onClick={handleLogout} className="btn-logout">Logout</button>}
      </div>
    </nav>
  );
}
