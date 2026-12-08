const STATUS_COLORS = {
  booked: '#6c757d',
  'in-transit': '#0d6efd',
  'out-for-delivery': '#fd7e14',
  delivered: '#198754',
  cancelled: '#dc3545',
};

function StatusBadge({ status }) {
  const key = String(status).toLowerCase();
  const color = STATUS_COLORS[key] || '#495057';
  return (
    <span className="status-badge" style={{ backgroundColor: color }}>
      {key.replace(/-/g, ' ')}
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
  const isExpress = String(serviceType).toLowerCase() === 'express';
  const cancellable = String(status).toLowerCase() === 'booked';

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
