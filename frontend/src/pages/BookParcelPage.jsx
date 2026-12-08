import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const CITY_REGEX = /^[a-zA-Z\s.-]{2,50}$/;
const ALLOWED_SERVICES = ['standard', 'express'];

const BookParcelPage = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');

  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedTrackingId, setBookedTrackingId] = useState('');

  // Derived during render, never stored in a separate state variable
  const numericWeight = parseFloat(weightKg);
  const estimatedCharge =
    !Number.isNaN(numericWeight) && numericWeight >= 0.1 && numericWeight <= 30
      ? Math.round((50 + 20 * numericWeight) * (serviceType === 'express' ? 1.5 : 1))
      : 0;

  const clearFieldError = (field) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  useEffect(() => {
    const fetchHubs = async () => {
      try {
        const res = await fetch(`${API_URL}/api/v1/hubs`);
        const data = await res.json();
        if (res.ok && Array.isArray(data.hubs)) {
          setHubs(data.hubs);
          const firstOperational = data.hubs.find((h) => h.isOperational);
          if (firstOperational) {
            setOriginHubId(firstOperational._id);
          }
        }
      } catch (err) {
        setError('Failed to load hubs.');
      }
    };
    fetchHubs();
  }, []);

  const selectedHub = hubs.find((h) => h._id === originHubId);

  const validateForm = () => {
    const errors = {};

    if (!originHubId) {
      errors.originHubId = 'Please select an origin hub.';
    } else if (selectedHub && !selectedHub.isOperational) {
      errors.originHubId = 'Selected hub is offline. Choose an operational hub.';
    }

    const trimmedCity = destinationCity.trim();
    if (!trimmedCity) {
      errors.destinationCity = 'Destination city is required.';
    } else if (!CITY_REGEX.test(trimmedCity)) {
      errors.destinationCity = 'Enter a valid city name (2–50 letters, spaces, or hyphens).';
    }

    if (weightKg === '' || weightKg === null) {
      errors.weightKg = 'Weight in kg is required.';
    } else if (Number.isNaN(numericWeight) || numericWeight < 0.1 || numericWeight > 30) {
      errors.weightKg = 'Weight must be between 0.1 kg and 30 kg.';
    }

    if (!ALLOWED_SERVICES.includes(serviceType)) {
      errors.serviceType = 'Service type must be standard or express.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedTrackingId('');

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/api/v1/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: Number(weightKg),
          serviceType,
        }),
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to book parcel');
      }

      setBookedTrackingId(data.parcel.trackingId);
      setDestinationCity('');
      setWeightKg('');
      setServiceType('standard');
      setFieldErrors({});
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
    <div className="page-container">
      <div className="book-layout">
        <div className="form-card">
          <h1>Book a Parcel</h1>
          <p className="subtitle">Enter shipment details to dispatch from an operational hub.</p>

          {error && <div className="alert alert-error">{error}</div>}
          {bookedTrackingId && (
            <div className="alert alert-success">
              Parcel booked successfully! Tracking ID: <strong>{bookedTrackingId}</strong>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="form-stack">
            <div className="form-group">
              <label htmlFor="originHub">Origin Hub</label>
              <select
                id="originHub"
                className={fieldErrors.originHubId ? 'input-error' : ''}
                value={originHubId}
                onChange={(e) => {
                  setOriginHubId(e.target.value);
                  clearFieldError('originHubId');
                }}
              >
                <option value="">-- Select Origin Hub --</option>
                {hubs.map((hub) => (
                  <option key={hub._id} value={hub._id} disabled={!hub.isOperational}>
                    {hub.name} ({hub.city}) {!hub.isOperational ? '[Offline]' : ''}
                  </option>
                ))}
              </select>
              {fieldErrors.originHubId && (
                <span className="field-error">{fieldErrors.originHubId}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="destinationCity">Destination City</label>
              <input
                id="destinationCity"
                type="text"
                className={fieldErrors.destinationCity ? 'input-error' : ''}
                value={destinationCity}
                onChange={(e) => {
                  setDestinationCity(e.target.value);
                  clearFieldError('destinationCity');
                }}
                placeholder="e.g. Mumbai"
              />
              {fieldErrors.destinationCity && (
                <span className="field-error">{fieldErrors.destinationCity}</span>
              )}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="weightKg">Weight (kg)</label>
                <input
                  id="weightKg"
                  type="number"
                  step="0.1"
                  min="0.1"
                  max="30"
                  className={fieldErrors.weightKg ? 'input-error' : ''}
                  value={weightKg}
                  onChange={(e) => {
                    setWeightKg(e.target.value);
                    clearFieldError('weightKg');
                  }}
                  placeholder="e.g. 2"
                />
                {fieldErrors.weightKg && (
                  <span className="field-error">{fieldErrors.weightKg}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="serviceType">Service Type</label>
                <select
                  id="serviceType"
                  className={fieldErrors.serviceType ? 'input-error' : ''}
                  value={serviceType}
                  onChange={(e) => {
                    setServiceType(e.target.value);
                    clearFieldError('serviceType');
                  }}
                >
                  <option value="standard">Standard</option>
                  <option value="express">Express (1.5x)</option>
                </select>
                {fieldErrors.serviceType && (
                  <span className="field-error">{fieldErrors.serviceType}</span>
                )}
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Booking...' : 'Confirm & Book Parcel'}
            </button>
          </form>
        </div>

        <aside className="summary-card">
          <h2>Shipment Fare Summary</h2>
          <div className="summary-divider" />
          <div className="summary-row">
            <span>Origin Hub</span>
            <strong>{selectedHub ? selectedHub.city : '—'}</strong>
          </div>
          <div className="summary-row">
            <span>Destination</span>
            <strong>{destinationCity.trim() || '—'}</strong>
          </div>
          <div className="summary-row">
            <span>Weight</span>
            <strong>
              {!Number.isNaN(numericWeight) && numericWeight >= 0.1 && numericWeight <= 30
                ? `${numericWeight} kg`
                : '—'}
            </strong>
          </div>
          <div className="summary-row">
            <span>Service Tier</span>
            <strong>{serviceType}</strong>
          </div>
          <div className="summary-divider" />
          <div className="estimate-banner">
            <span>Estimated charge:</span>
            <strong className="estimate-amount">₹{estimatedCharge}</strong>
          </div>
          <p className="rate-hint">
            Tariff rule: ₹50 base + ₹20/kg. Express shipments apply a 1.5× priority multiplier, rounded to the nearest rupee.
          </p>
        </aside>
      </div>
    </div>
  );
};

export default BookParcelPage;
