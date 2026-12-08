import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const LoginPage = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const switchMode = (registerMode) => {
    setIsRegister(registerMode);
    setError('');
    setSuccessMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      const endpoint = isRegister
        ? `${API_URL}/api/v1/auth/register`
        : `${API_URL}/api/v1/auth/login`;

      const payload = isRegister
        ? { name, email, password, phone }
        : { email, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Authentication failed');
      }

      if (isRegister) {
        setSuccessMsg('Registration successful! Please log in.');
        setIsRegister(false);
        setPassword('');
      } else {
        login(data.customer, data.token);
        if (data.customer?.role === 'agent') {
          navigate('/agent');
        } else {
          navigate('/my-parcels');
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container auth-page">
      <div className="auth-split">
        <div className="auth-brand-panel">
          <div>
            <span className="auth-brand-badge">Courier &amp; Logistics</span>
            <h2>Ship smarter across every regional hub.</h2>
            <p className="auth-brand-desc">
              Book standard or express parcels in seconds, calculate transparent rates upfront, and track every shipment milestone in real time.
            </p>
          </div>

          <ul className="feature-list">
            <li className="feature-item">
              <span className="feature-dot" />
              Instant fare estimation &amp; tracking IDs
            </li>
            <li className="feature-item">
              <span className="feature-dot" />
              Live hub availability with cached lookups
            </li>
            <li className="feature-item">
              <span className="feature-dot" />
              Role-secured customer &amp; agent workflows
            </li>
          </ul>
        </div>

        <div className="auth-form-panel">
          <h1>{isRegister ? 'Create Account' : 'Welcome back'}</h1>
          <p className="subtitle">
            {isRegister
              ? 'Register to book and track your courier parcels.'
              : 'Sign in to your SwiftParcel account.'}
          </p>

          <div className="auth-tabs" role="tablist">
            <button
              type="button"
              className={`auth-tab ${!isRegister ? 'active' : ''}`}
              onClick={() => switchMode(false)}
            >
              Login
            </button>
            <button
              type="button"
              className={`auth-tab ${isRegister ? 'active' : ''}`}
              onClick={() => switchMode(true)}
            >
              Register
            </button>
          </div>

          {error && <div className="alert alert-error">{error}</div>}
          {successMsg && <div className="alert alert-success">{successMsg}</div>}

          <form onSubmit={handleSubmit} className="form-stack">
            {isRegister && (
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="name">Full Name</label>
                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="Aarav Shah"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="phone">Phone</label>
                  <input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                  />
                </div>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="customer@swiftparcel.in"
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Enter password"
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
