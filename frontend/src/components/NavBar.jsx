import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NavBar = () => {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to={token ? '/my-parcels' : '/'} className="brand-link">
          <span className="brand-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
              <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
              <line x1="12" y1="22.08" x2="12" y2="12" />
            </svg>
          </span>
          SwiftParcel
        </Link>
      </div>

      <div className="navbar-links">
        {!token && (
          <Link to="/" className={`nav-link ${pathname === '/' ? 'active' : ''}`}>
            Login
          </Link>
        )}
        {token && (
          <>
            <Link to="/book" className={`nav-link ${pathname === '/book' ? 'active' : ''}`}>
              Book Parcel
            </Link>
            <Link to="/my-parcels" className={`nav-link ${pathname === '/my-parcels' ? 'active' : ''}`}>
              My Parcels
            </Link>
            {role === 'agent' && (
              <Link to="/agent" className={`nav-link ${pathname === '/agent' ? 'active' : ''}`}>
                Agent Panel
              </Link>
            )}
            <span className="nav-divider" aria-hidden="true" />
            <span className="nav-user">
              {customer?.name} · {role}
            </span>
            <button type="button" onClick={handleLogout} className="btn btn-outline">
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default NavBar;
