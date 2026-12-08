import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import ParcelCard from '../components/ParcelCard';

const STATUSES = ['ALL', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');
  const [filter,  setFilter]  = useState('ALL');

  const loadParcels = async () => {
    setLoading(true); setError('');
    try {
      const data = await api.myParcels(token);
      setParcels(Array.isArray(data) ? data : []);
    } catch (err) {
      if (err.status === 401) { logout(); return; }
      setError(err.message || 'Failed to load parcels');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (token) loadParcels(); }, [token]);

  const handleCancel = async (trackingId) => {
    setError('');
    try {
      const updated = await api.cancelParcel(token, trackingId);
      setParcels((prev) =>
        prev.map((p) =>
          (p.trackingId === trackingId || String(p._id) === String(trackingId))
            ? { ...p, ...updated, trackingId: p.trackingId ?? updated.trackingId }
            : p
        )
      );
    } catch (err) {
      if (err.status === 401) { logout(); return; }
      setError(err.message || 'Cancel failed');
    }
  };

  const visibleParcels = useMemo(() => {
    if (filter === 'ALL') return parcels;
    return parcels.filter((p) => String(p.status).toLowerCase() === filter);
  }, [parcels, filter]);

  // Count per status for the pill filters
  const counts = STATUSES.slice(1).reduce((acc, s) => {
    acc[s] = parcels.filter((p) => p.status === s).length;
    return acc;
  }, {});

  return (
    <div className="page">
      <div className="page-header">
        <h1>📋 My Parcels</h1>
        <p>Track and manage all your shipments</p>
      </div>

      {/* Filter pills */}
      <div className="filter-bar">
        {STATUSES.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setFilter(s)}
            style={{
              background: filter === s ? 'var(--primary)' : 'var(--surface)',
              color: filter === s ? '#fff' : 'var(--text)',
              border: `1.5px solid ${filter === s ? 'var(--primary)' : 'var(--border)'}`,
              padding: '0.4rem 0.9rem',
              borderRadius: 999,
              cursor: 'pointer',
              fontSize: '0.82rem',
              fontWeight: filter === s ? 700 : 400,
              transition: 'all 0.15s',
              display: 'flex', alignItems: 'center', gap: '0.35rem',
            }}
          >
            {s === 'ALL' ? 'All' : s.replace(/-/g, ' ')}
            {s !== 'ALL' && counts[s] > 0 && (
              <span style={{
                background: filter === s ? 'rgba(255,255,255,0.3)' : 'var(--border)',
                borderRadius: 999, padding: '0.1rem 0.4rem', fontSize: '0.75rem', fontWeight: 700,
              }}>
                {counts[s]}
              </span>
            )}
          </button>
        ))}
        <button
          type="button" onClick={loadParcels} disabled={loading}
          style={{ marginLeft: 'auto', padding: '0.4rem 0.9rem', background: 'var(--surface)', border: '1.5px solid var(--border)', borderRadius: 999, cursor: 'pointer', fontSize: '0.82rem' }}
        >
          {loading ? '⏳' : '↻'} Refresh
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="spinner-wrap">
          <div className="spinner" />
          Loading your parcels…
        </div>
      )}

      {/* Error */}
      {error && <div className="error-box" style={{ marginBottom: '1rem' }}>⚠️ {error}</div>}

      {/* Empty state */}
      {!loading && !error && visibleParcels.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">📭</div>
          <h3>No parcels found</h3>
          <p>{filter !== 'ALL' ? `No parcels with status "${filter}"` : 'You haven\'t booked any parcels yet.'}</p>
        </div>
      )}

      {/* Grid */}
      <div className="parcel-grid">
        {visibleParcels.map((p) => (
          <ParcelCard
            key={p.trackingId ?? p._id}
            trackingId={p.trackingId ?? p._id}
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
