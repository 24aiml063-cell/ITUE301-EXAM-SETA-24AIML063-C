import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import ParcelCard from '../components/ParcelCard';

const STATUSES = ['ALL', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('ALL');

  const loadParcels = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.myParcels(token);
      // api returns the unwrapped data which is the parcels array directly
      setParcels(Array.isArray(data) ? data : []);
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }
      setError(err.message || 'Failed to load parcels');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) loadParcels();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const handleCancel = async (trackingId) => {
    setError('');
    try {
      const updated = await api.cancelParcel(token, trackingId);
      // Update local state using the server response
      setParcels((prev) =>
        prev.map((p) =>
          (p.trackingId === trackingId || String(p.id) === String(trackingId))
            ? { ...p, ...updated, trackingId: p.trackingId ?? updated.trackingId }
            : p
        )
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }
      setError(err.message || 'Cancel failed');
    }
  };

  const visibleParcels = useMemo(() => {
    if (filter === 'ALL') return parcels;
    return parcels.filter((p) => String(p.status).toLowerCase() === filter);
  }, [parcels, filter]);

  return (
    <div className="page">
      <h1>My Parcels</h1>

      <div className="filter-bar">
        <label>
          Filter by status{' '}
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            {STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
          </select>
        </label>
        <button onClick={loadParcels} disabled={loading}>Refresh</button>
      </div>

      {loading && <p className="info">Loading parcels…</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && visibleParcels.length === 0 && (
        <p className="info">No parcels{filter !== 'ALL' ? ` with status ${filter}` : ''}.</p>
      )}

      <div className="parcel-grid">
        {visibleParcels.map((p) => (
          <ParcelCard
            key={p.trackingId ?? p.id}
            trackingId={p.trackingId ?? p.id}
            destinationCity={p.destinationCity}
            weightKg={p.weightKg}
            serviceType={p.serviceType}
            status={p.status}
            charge={p.charge}
            onCancel={handleCancel}
          />
        ))}
      </div>
    </div>
  );
}
