import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

const SERVICE_TYPES = ['standard', 'express'];

export function calculateCharge(weightKg, serviceType) {
  const weight = Number(weightKg) || 0;
  let charge = 50 + 20 * weight;
  if (String(serviceType).toLowerCase() === 'express') charge *= 1.5;
  return Math.round(charge);
}

export default function BookParcelPage() {
  const { token } = useAuth();

  const [hubs,    setHubs]    = useState([]);
  const [form,    setForm]    = useState({ originHub: '', destinationCity: '', weightKg: '', serviceType: 'standard' });
  const [error,   setError]   = useState('');
  const [booking, setBooking] = useState(null);
  const [busy,    setBusy]    = useState(false);

  useEffect(() => {
    api.listHubs(token)
      .then((data) => {
        const ops = (Array.isArray(data) ? data : []).filter((h) => h.isOperational);
        setHubs(ops);
        if (ops.length > 0) setForm((f) => ({ ...f, originHub: ops[0].city }));
      })
      .catch(() => {});
  }, [token]);

  const weight   = Number(form.weightKg) || 0;
  const charge   = calculateCharge(weight, form.serviceType);
  const isExpress = form.serviceType === 'express';
  const onChange  = (e) => { setError(''); setForm((f) => ({ ...f, [e.target.name]: e.target.value })); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setBooking(null);
    if (weight < 0.1 || weight > 30) { setError('Weight must be between 0.1 and 30 kg.'); return; }
    setBusy(true);
    try {
      const res = await api.bookParcel(token, {
        originHub: form.originHub, destinationCity: form.destinationCity,
        weightKg: weight, serviceType: form.serviceType,
      });
      setBooking({ trackingId: res.trackingId, charge: res.charge ?? charge });
      setForm((f) => ({ ...f, destinationCity: '', weightKg: '' }));
    } catch (err) {
      setError(err.message || 'Booking failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page book-page">
      <div className="page-header">
        <h1>📦 Book a Parcel</h1>
        <p>Fill in the details below to create a new shipment</p>
      </div>

      <form onSubmit={handleSubmit} className="book-form">
        {/* Origin Hub */}
        <label>
          🏭 Origin Hub
          {hubs.length > 0 ? (
            <select name="originHub" value={form.originHub} onChange={onChange} required>
              {hubs.map((h) => <option key={h._id} value={h.city}>{h.name} — {h.city}</option>)}
            </select>
          ) : (
            <input name="originHub" value={form.originHub} onChange={onChange} placeholder="e.g. Mumbai" required />
          )}
        </label>

        {/* Destination */}
        <label>
          📍 Destination City
          <input name="destinationCity" value={form.destinationCity} onChange={onChange} placeholder="e.g. Delhi" required />
        </label>

        {/* Weight */}
        <label>
          ⚖️ Weight (kg)
          <input name="weightKg" type="number" min="0.1" max="30" step="0.1"
            value={form.weightKg} onChange={onChange} placeholder="0.1 – 30 kg" required />
          <small>Maximum 30 kg per parcel</small>
        </label>

        {/* Service Type */}
        <label>
          🚀 Service Type
          <select name="serviceType" value={form.serviceType} onChange={onChange}>
            {SERVICE_TYPES.map((t) => (
              <option key={t} value={t}>
                {t === 'express' ? '⚡ Express (1.5× charge, faster delivery)' : '📦 Standard'}
              </option>
            ))}
          </select>
        </label>

        {/* Charge preview */}
        {weight > 0 && (
          <div className="charge-box">
            <div>
              <div className="charge-label">Estimated charge</div>
              <div className="charge-amount">₹{charge}</div>
            </div>
            {isExpress && <span className="express-pill">⚡ EXPRESS ×1.5</span>}
          </div>
        )}

        {error && <div className="error-box">⚠️ {error}</div>}

        <button type="submit" disabled={busy || !form.originHub || !form.destinationCity || !form.weightKg}>
          {busy ? '⏳ Booking…' : '✅ Confirm Booking'}
        </button>
      </form>

      {booking && (
        <div className="success-box">
          <h3>✅ Parcel booked successfully!</h3>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Tracking ID</div>
          <div className="success-tid">{booking.trackingId}</div>
          <div style={{ marginTop: '0.5rem' }}>
            Charge: <strong style={{ color: 'var(--success)' }}>₹{booking.charge}</strong>
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
            Save your tracking ID to follow your shipment.
          </div>
        </div>
      )}
    </div>
  );
}
