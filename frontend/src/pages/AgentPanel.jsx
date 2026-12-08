import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/;

const AgentPanel = () => {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();

  const [parcelId, setParcelId] = useState('');
  const [targetStatus, setTargetStatus] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [statusError, setStatusError] = useState('');
  const [statusSuccess, setStatusSuccess] = useState('');
  const [updating, setUpdating] = useState(false);

  const [hubs, setHubs] = useState([]);
  const [hubError, setHubError] = useState('');
  const [togglingHubId, setTogglingHubId] = useState('');

  useEffect(() => {
    if (role !== 'agent') return;
    const loadHubs = async () => {
      try {
        const res = await fetch(`${API_URL}/api/v1/hubs`);
        const data = await res.json();
        if (res.ok && Array.isArray(data.hubs)) {
          setHubs(data.hubs);
        }
      } catch {
        setHubError('Unable to load hubs.');
      }
    };
    loadHubs();
  }, [role]);

  if (role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setFieldError('');
    setStatusError('');
    setStatusSuccess('');

    const trimmedId = parcelId.trim();
    if (!trimmedId) {
      setFieldError('Parcel ID is required.');
      return;
    }
    if (!OBJECT_ID_REGEX.test(trimmedId)) {
      setFieldError('Parcel ID must be a valid 24-character hex MongoDB ID.');
      return;
    }

    setUpdating(true);
    try {
      const bodyPayload = targetStatus ? { status: targetStatus } : {};
      const res = await fetch(`${API_URL}/api/v1/parcels/${trimmedId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(bodyPayload),
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to update parcel status');
      }

      setStatusSuccess(
        `Parcel ${data.parcel.trackingId} updated to "${data.parcel.status}".`
      );
    } catch (err) {
      setStatusError(
        err.message === 'Failed to fetch'
          ? 'Unable to connect to the server. Please try again.'
          : err.message
      );
    } finally {
      setUpdating(false);
    }
  };

  const handleToggleHub = async (hubId) => {
    setHubError('');
    setTogglingHubId(hubId);
    try {
      const res = await fetch(`${API_URL}/api/v1/hubs/${hubId}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to toggle hub');
      }

      setHubs((prev) => prev.map((h) => (h._id === data.hub._id ? data.hub : h)));
    } catch (err) {
      setHubError(
        err.message === 'Failed to fetch'
          ? 'Unable to connect to the server. Please try again.'
          : err.message
      );
    } finally {
      setTogglingHubId('');
    }
  };

  return (
    <div className="page-container">
      <div className="book-layout">
        <div className="form-card">
          <h1>Delivery Agent Panel</h1>
          <p className="subtitle">
            Advance parcel statuses forward along the delivery pipeline.
          </p>

          <div className="pipeline-steps" style={{ justifyContent: 'flex-start', marginBottom: '1.25rem', marginTop: 0 }}>
            <span className="pipeline-pill">booked</span>
            <span>→</span>
            <span className="pipeline-pill">in-transit</span>
            <span>→</span>
            <span className="pipeline-pill">out-for-delivery</span>
            <span>→</span>
            <span className="pipeline-pill">delivered</span>
          </div>

          {statusError && <div className="alert alert-error">{statusError}</div>}
          {statusSuccess && <div className="alert alert-success">{statusSuccess}</div>}

          <form onSubmit={handleStatusUpdate} noValidate className="form-stack">
            <div className="form-group">
              <label htmlFor="parcelId">Parcel MongoDB ID</label>
              <input
                id="parcelId"
                type="text"
                className={fieldError ? 'input-error' : ''}
                value={parcelId}
                onChange={(e) => {
                  setParcelId(e.target.value);
                  if (fieldError) setFieldError('');
                }}
                placeholder="e.g. 67a1b2c3d4e5f67890123456"
              />
              {fieldError && <span className="field-error">{fieldError}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="targetStatus">Next Status</label>
              <select
                id="targetStatus"
                value={targetStatus}
                onChange={(e) => setTargetStatus(e.target.value)}
              >
                <option value="">Auto-advance to next stage</option>
                <option value="in-transit">in-transit</option>
                <option value="out-for-delivery">out-for-delivery</option>
                <option value="delivered">delivered</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary" disabled={updating}>
              {updating ? 'Updating...' : 'Update Parcel Status'}
            </button>
          </form>
        </div>

        <aside className="form-card" style={{ maxWidth: '100%' }}>
          <h2 style={{ fontSize: '1.15rem', marginBottom: '0.3rem' }}>Hub Operations</h2>
          <p className="subtitle" style={{ marginBottom: '1rem' }}>
            Toggle hub availability (invalidates hub cache).
          </p>

          {hubError && <div className="alert alert-error">{hubError}</div>}

          <div className="form-stack">
            {hubs.map((hub) => (
              <div
                key={hub._id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.75rem 0.9rem',
                  borderRadius: '10px',
                  border: '1px solid var(--border)',
                  background: 'var(--surface-subtle)',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{hub.name}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                    {hub.city} · {hub.isOperational ? 'Operational' : 'Offline'}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-outline"
                  disabled={togglingHubId === hub._id}
                  onClick={() => handleToggleHub(hub._id)}
                >
                  {togglingHubId === hub._id
                    ? '...'
                    : hub.isOperational
                    ? 'Set Offline'
                    : 'Set Online'}
                </button>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default AgentPanel;
