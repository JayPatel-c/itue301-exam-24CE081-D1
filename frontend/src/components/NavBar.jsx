import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NavBar = () => {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to={token ? '/my-parcels' : '/'} className="brand-link">
          SwiftParcel
        </Link>
      </div>

      <div className="navbar-links">
        {!token && (
          <Link to="/" className="nav-link">
            Login
          </Link>
        )}
        {token && (
          <>
            <Link to="/book" className="nav-link">
              Book Parcel
            </Link>
            <Link to="/my-parcels" className="nav-link">
              My Parcels
            </Link>
            {role === 'agent' && (
              <Link to="/agent" className="nav-link">
                Agent Panel
              </Link>
            )}
            <span className="nav-user">
              {customer?.name} ({role})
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
