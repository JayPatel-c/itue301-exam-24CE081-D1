import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NAME_REGEX = /^[a-zA-Z\s.]{2,60}$/;
const PHONE_REGEX = /^\d{10}$/;

const LoginPage = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const clearFieldError = (field) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const switchMode = (registerMode) => {
    setIsRegister(registerMode);
    setFieldErrors({});
    setError('');
    setSuccessMsg('');
  };

  const validateForm = () => {
    const errors = {};

    if (isRegister) {
      const trimmedName = name.trim();
      if (!trimmedName) {
        errors.name = 'Full name is required.';
      } else if (!NAME_REGEX.test(trimmedName)) {
        errors.name = 'Name must be 2–60 characters (letters and spaces only).';
      }

      const trimmedPhone = phone.trim();
      if (trimmedPhone && !PHONE_REGEX.test(trimmedPhone)) {
        errors.phone = 'Phone number must be exactly 10 digits.';
      }
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Enter a valid email format (e.g. name@example.com).';
    }

    if (!password) {
      errors.password = 'Password is required.';
    } else if (isRegister && password.length < 6) {
      errors.password = 'Password must be at least 6 characters.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);

    try {
      const endpoint = isRegister
        ? `${API_URL}/api/v1/auth/register`
        : `${API_URL}/api/v1/auth/login`;

      const payload = isRegister
        ? {
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password,
            phone: phone.trim(),
          }
        : {
            email: email.trim().toLowerCase(),
            password,
          };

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
        setFieldErrors({});
      } else {
        login(data.customer, data.token);
        if (data.customer?.role === 'agent') {
          navigate('/agent');
        } else {
          navigate('/my-parcels');
        }
      }
    } catch (err) {
      setError(
        err.message === 'Failed to fetch'
          ? 'Unable to connect to the server. Please try again.'
          : err.message
      );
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

          <form onSubmit={handleSubmit} noValidate className="form-stack">
            {isRegister && (
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="name">Full Name</label>
                  <input
                    id="name"
                    type="text"
                    className={fieldErrors.name ? 'input-error' : ''}
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      clearFieldError('name');
                    }}
                    placeholder="Aarav Shah"
                  />
                  {fieldErrors.name && (
                    <span className="field-error">{fieldErrors.name}</span>
                  )}
                </div>
                <div className="form-group">
                  <label htmlFor="phone">Phone</label>
                  <input
                    id="phone"
                    type="tel"
                    className={fieldErrors.phone ? 'input-error' : ''}
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      clearFieldError('phone');
                    }}
                    placeholder="9876543210"
                  />
                  {fieldErrors.phone && (
                    <span className="field-error">{fieldErrors.phone}</span>
                  )}
                </div>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                className={fieldErrors.email ? 'input-error' : ''}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearFieldError('email');
                }}
                placeholder="customer@swiftparcel.in"
              />
              {fieldErrors.email && (
                <span className="field-error">{fieldErrors.email}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                className={fieldErrors.password ? 'input-error' : ''}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  clearFieldError('password');
                }}
                placeholder="Enter password"
              />
              {fieldErrors.password && (
                <span className="field-error">{fieldErrors.password}</span>
              )}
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
