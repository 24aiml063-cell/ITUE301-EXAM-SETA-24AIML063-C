const STATUS_COLORS = {
  'booked':           '#6366f1',
  'in-transit':       '#3b82f6',
  'out-for-delivery': '#f59e0b',
  'delivered':        '#10b981',
  'cancelled':        '#ef4444',
};

const STATUS_ICONS = {
  'booked':           '🕐',
  'in-transit':       '🚚',
  'out-for-delivery': '📬',
  'delivered':        '✅',
  'cancelled':        '❌',
};

function StatusBadge({ status }) {
  const key   = String(status).toLowerCase();
  const color = STATUS_COLORS[key] || '#6b7280';
  const icon  = STATUS_ICONS[key]  || '•';
  return (
    <span className="status-badge" style={{ backgroundColor: color }}>
      {icon} {key.replace(/-/g, ' ')}
    </span>
  );
}

export default function ParcelCard({
  trackingId, destinationCity, weightKg,
  serviceType, status, charge, onCancel,
}) {
  const isExpress   = String(serviceType).toLowerCase() === 'express';
  const cancellable = String(status).toLowerCase() === 'booked';

  return (
    <div className="parcel-card">
      <div className="parcel-card-head">
        <span className="tracking-id">#{trackingId}</span>
        <StatusBadge status={status} />
      </div>

      <div className="parcel-card-body">
        <p><strong>📍 To</strong> <span>{destinationCity}</span></p>
        <p><strong>⚖️ Weight</strong> <span>{weightKg} kg</span></p>
        <p>
          <strong>🚀 Service</strong>
          <span>
            {serviceType}
            {isExpress && <span className="express-tag">EXPRESS</span>}
          </span>
        </p>
        <p><strong>💰 Charge</strong> <span className="parcel-charge">₹{charge}</span></p>
      </div>

      {cancellable && onCancel && (
        <button className="btn-cancel" onClick={() => onCancel(trackingId)}>
          🗑 Cancel Parcel
        </button>
      )}
    </div>
  );
}
