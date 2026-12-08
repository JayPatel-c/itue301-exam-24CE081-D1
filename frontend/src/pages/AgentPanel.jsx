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
            Select a parcel ID to advance its status along the delivery pipeline:
            <strong> booked → in-transit → out-for-delivery → delivered</strong>.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AgentPanel;
