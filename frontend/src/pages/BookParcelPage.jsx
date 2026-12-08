import { useState } from 'react';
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
  const { token, customer } = useAuth();

  const [form, setForm] = useState({
    originHub: '',
    destinationCity: '',
    weightKg: '',
    serviceType: 'standard',
  });
  const [error, setError] = useState('');
  const [booking, setBooking] = useState(null); // { trackingId, charge }
  const [busy, setBusy] = useState(false);

  const charge = calculateCharge(form.weightKg, form.serviceType);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBooking(null);
    setBusy(true);
    try {
      const res = await api.bookParcel(token, {
        customerName: customer?.name,
        originHub: form.originHub,
        destinationCity: form.destinationCity,
        weightKg: Number(form.weightKg),
        serviceType: form.serviceType,
      });
      // Expected: { trackingId, ...parcel }
      setBooking({ trackingId: res.trackingId ?? res.id, charge: res.charge ?? charge });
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
        <label>
          Origin Hub
          <input name="originHub" value={form.originHub} onChange={onChange}
            placeholder="e.g. Mumbai Hub" required />
        </label>

        <label>
          Destination City
          <input name="destinationCity" value={form.destinationCity} onChange={onChange}
            placeholder="e.g. Pune" required />
        </label>

        <label>
          Weight (kg)
          <input name="weightKg" type="number" min="0.5" step="0.5"
            value={form.weightKg} onChange={onChange} required />
        </label>

        <label>
          Service Type
          <select name="serviceType" value={form.serviceType} onChange={onChange}>
            {SERVICE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </label>

        <div className="charge-box">
          <span>Estimated charge</span>
          <strong>₹{charge}</strong>
          {String(form.serviceType).toLowerCase() === 'express' && (
            <small> (includes 1.5× express multiplier)</small>
          )}
        </div>

        {error && <p className="error">{error}</p>}

        <button type="submit" disabled={busy}>{busy ? 'Booking…' : 'Book Parcel'}</button>
      </form>

      {booking && (
        <div className="success-box">
          <h3>✅ Parcel booked!</h3>
          <p>Tracking ID: <strong>{booking.trackingId}</strong></p>
          <p>Charge: ₹{booking.charge}</p>
        </div>
      )}
    </div>
  );
}
