import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AgentPanel = () => {
  const { role } = useAuth();

  if (role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }

  return (
    <div className="page-container">
      <div className="form-card">
        <h1>Delivery Agent Panel</h1>
        <p className="subtitle">
          Agent operations workspace for updating parcel transit statuses and hub availability.
        </p>
        <div className="placeholder-box">
          <h3>Status Updates</h3>
          <p>
            Advance parcels strictly forward along the delivery pipeline:
          </p>
          <div className="pipeline-steps">
            <span className="pipeline-pill">booked</span>
            <span>→</span>
            <span className="pipeline-pill">in-transit</span>
            <span>→</span>
            <span className="pipeline-pill">out-for-delivery</span>
            <span>→</span>
            <span className="pipeline-pill">delivered</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgentPanel;
