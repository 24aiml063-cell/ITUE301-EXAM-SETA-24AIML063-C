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

  const [hubs, setHubs]       = useState([]);
  const [form, setForm]        = useState({
    originHub: '',
    destinationCity: '',
    weightKg: '',
    serviceType: 'standard',
  });
  const [error, setError]      = useState('');
  const [booking, setBooking]  = useState(null);
  const [busy, setBusy]        = useState(false);

  // Load operational hubs for the dropdown on mount
  useEffect(() => {
    api.listHubs(token)
      .then((data) => {
        const operational = (Array.isArray(data) ? data : []).filter((h) => h.isOperational);
        setHubs(operational);
        if (operational.length > 0) {
          setForm((f) => ({ ...f, originHub: operational[0].city }));
        }
      })
      .catch(() => {}); // non-fatal — user can type manually
  }, [token]);

  const weight = Number(form.weightKg) || 0;
  const charge = calculateCharge(weight, form.serviceType);
  const isExpress = form.serviceType === 'express';

  const onChange = (e) => {
    setError('');
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBooking(null);

    // Client-side guard before hitting the server
    if (weight < 0.1 || weight > 30) {
      setError('Weight must be between 0.1 kg and 30 kg.');
      return;
    }

    setBusy(true);
    try {
      const res = await api.bookParcel(token, {
        originHub: form.originHub,
        destinationCity: form.destinationCity,
        weightKg: weight,
        serviceType: form.serviceType,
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
    <div className="page">
      <h1>Book a Parcel</h1>

      <form onSubmit={handleSubmit} className="book-form">

        {/* Origin Hub — dropdown of operational hubs */}
        <label>
          Origin Hub
          {hubs.length > 0 ? (
            <select name="originHub" value={form.originHub} onChange={onChange} required>
              {hubs.map((h) => (
                <option key={h._id} value={h.city}>{h.name} — {h.city}</option>
              ))}
            </select>
          ) : (
            <input
              name="originHub"
              value={form.originHub}
              onChange={onChange}
              placeholder="e.g. Mumbai"
              required
            />
          )}
        </label>

        {/* Destination City */}
        <label>
          Destination City
          <input
            name="destinationCity"
            value={form.destinationCity}
            onChange={onChange}
            placeholder="e.g. Pune"
            required
          />
        </label>

        {/* Weight */}
        <label>
          Weight (kg)
          <input
            name="weightKg"
            type="number"
            min="0.1"
            max="30"
            step="0.1"
            value={form.weightKg}
            onChange={onChange}
            placeholder="0.1 – 30 kg"
            required
          />
          <small style={{ color: '#6c757d' }}>Maximum 30 kg per parcel</small>
        </label>

        {/* Service Type */}
        <label>
          Service Type
          <select name="serviceType" value={form.serviceType} onChange={onChange}>
            {SERVICE_TYPES.map((t) => (
              <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
            ))}
          </select>
        </label>

        {/* Live charge estimate */}
        {weight > 0 && (
          <div className="charge-box">
            <span>Estimated charge</span>
            <strong>₹{charge}</strong>
            {isExpress && <small> (1.5× express multiplier applied)</small>}
          </div>
        )}

        {error && <p className="error">{error}</p>}

        <button type="submit" disabled={busy || !form.originHub || !form.destinationCity || !form.weightKg}>
          {busy ? 'Booking…' : 'Book Parcel'}
        </button>
      </form>

      {booking && (
        <div className="success-box">
          <h3>✅ Parcel booked!</h3>
          <p>Tracking ID: <strong>{booking.trackingId}</strong></p>
          <p>Charge: <strong>₹{booking.charge}</strong></p>
        </div>
      )}
    </div>
  );
}
