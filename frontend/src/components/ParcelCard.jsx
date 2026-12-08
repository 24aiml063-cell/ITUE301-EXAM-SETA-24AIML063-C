const STATUS_COLORS = {
  BOOKED: '#6c757d',
  PICKED_UP: '#0d6efd',
  IN_TRANSIT: '#6f42c1',
  OUT_FOR_DELIVERY: '#fd7e14',
  DELIVERED: '#198754',
  CANCELLED: '#dc3545',
};

function StatusBadge({ status }) {
  const key = String(status).toUpperCase();
  const color = STATUS_COLORS[key] || '#495057';
  return (
    <span className="status-badge" style={{ backgroundColor: color }}>
      {key.replace(/_/g, ' ')}
    </span>
  );
}

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const isExpress = String(serviceType).toUpperCase() === 'EXPRESS';
  const cancellable = String(status).toUpperCase() === 'BOOKED';

  return (
    <div className="parcel-card">
      <div className="parcel-card-head">
        <span className="tracking-id">{trackingId}</span>
        <StatusBadge status={status} />
      </div>

      <div className="parcel-card-body">
        <p><strong>Destination:</strong> {destinationCity}</p>
        <p><strong>Weight:</strong> {weightKg} kg</p>
        <p><strong>Service:</strong> {serviceType}{isExpress && <span className="express-tag">EXPRESS</span>}</p>
        <p><strong>Charge:</strong> ₹{charge}</p>
      </div>

      {cancellable && onCancel && (
        <button className="btn-cancel" onClick={() => onCancel(trackingId)}>
          Cancel Parcel
        </button>
      )}
    </div>
  );
}
