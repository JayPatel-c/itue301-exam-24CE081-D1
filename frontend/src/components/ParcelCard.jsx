const STATUS_COLORS = {
  booked: { bg: '#dbeafe', text: '#1d4ed8', border: '#93c5fd' },
  'in-transit': { bg: '#ffedd5', text: '#c2410c', border: '#fdba74' },
  'out-for-delivery': { bg: '#f3e8ff', text: '#7e22ce', border: '#d8b4fe' },
  delivered: { bg: '#dcfce7', text: '#15803d', border: '#86efac' },
  cancelled: { bg: '#f3f4f6', text: '#4b5563', border: '#d1d5db' },
};

const ParcelCard = ({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) => {
  const badgeStyle = STATUS_COLORS[status] || STATUS_COLORS.booked;

  return (
    <div className="parcel-card">
      <div className="parcel-card-header">
        <div className="parcel-tracking">
          <span className="tracking-label">Tracking ID</span>
          <strong className="tracking-id">{trackingId}</strong>
        </div>
        <div className="parcel-badges">
          {serviceType === 'express' && (
            <span className="express-tag">EXPRESS</span>
          )}
          <span
            className="status-pill"
            style={{
              backgroundColor: badgeStyle.bg,
              color: badgeStyle.text,
              borderColor: badgeStyle.border,
            }}
          >
            {status}
          </span>
        </div>
      </div>

      <div className="parcel-card-body">
        <div className="parcel-detail">
          <span className="detail-label">Destination</span>
          <span className="detail-value">{destinationCity}</span>
        </div>
        <div className="parcel-detail">
          <span className="detail-label">Weight</span>
          <span className="detail-value">{weightKg} kg</span>
        </div>
        <div className="parcel-detail">
          <span className="detail-label">Service</span>
          <span className="detail-value" style={{ textTransform: 'capitalize' }}>
            {serviceType}
          </span>
        </div>
        <div className="parcel-detail">
          <span className="detail-label">Charge</span>
          <span className="detail-value charge-value">₹{charge}</span>
        </div>
      </div>

      {status === 'booked' && (
        <div className="parcel-card-footer">
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
};

export default ParcelCard;
