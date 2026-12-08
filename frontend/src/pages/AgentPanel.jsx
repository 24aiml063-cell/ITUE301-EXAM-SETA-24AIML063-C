import { useEffect, useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

const STATUS_COLORS = {
  'booked':            '#6c757d',
  'in-transit':        '#0d6efd',
  'out-for-delivery':  '#fd7e14',
  'delivered':         '#198754',
  'cancelled':         '#dc3545',
};

const NEXT_STATUS = {
  'booked':           'in-transit',
  'in-transit':       'out-for-delivery',
  'out-for-delivery': 'delivered',
};

const ALL_STATUSES = ['ALL', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

function Badge({ status }) {
  const color = STATUS_COLORS[status] || '#495057';
  return (
    <span style={{
      background: color, color: '#fff', fontSize: '0.7rem',
      padding: '0.2rem 0.55rem', borderRadius: 999, letterSpacing: '0.03em',
      textTransform: 'uppercase', whiteSpace: 'nowrap',
    }}>
      {status}
    </span>
  );
}

export default function AgentPanel() {
  const { token } = useAuth();

  // ── Parcels ──
  const [parcels,       setParcels]       = useState([]);
  const [parcelLoading, setParcelLoading] = useState(true);
  const [parcelError,   setParcelError]   = useState('');
  const [statusFilter,  setStatusFilter]  = useState('ALL');
  const [updating,      setUpdating]      = useState({});   // { [trackingId]: true }

  // ── Hubs ──
  const [hubs,       setHubs]       = useState([]);
  const [hubLoading, setHubLoading] = useState(true);
  const [hubError,   setHubError]   = useState('');
  const [toggling,   setToggling]   = useState({});   // { [id]: true }

  // ── Active tab ──
  const [tab, setTab] = useState('parcels');  // 'parcels' | 'hubs'

  // ── Search ──
  const [search, setSearch] = useState('');

  // Load all parcels
  const loadParcels = async () => {
    setParcelLoading(true); setParcelError('');
    try {
      const data = await api.allParcels(token);
      setParcels(Array.isArray(data) ? data : []);
    } catch (err) {
      setParcelError(err.message || 'Failed to load parcels');
    } finally {
      setParcelLoading(false);
    }
  };

  // Load hubs
  const loadHubs = async () => {
    setHubLoading(true); setHubError('');
    try {
      const data = await api.listHubs(token);
      setHubs(Array.isArray(data) ? data : []);
    } catch (err) {
      setHubError(err.message || 'Failed to load hubs');
    } finally {
      setHubLoading(false);
    }
  };

  useEffect(() => { loadParcels(); loadHubs(); }, []);

  // Advance parcel to next status
  const handleAdvance = async (trackingId, currentStatus) => {
    const next = NEXT_STATUS[currentStatus];
    if (!next) return;
    setUpdating((u) => ({ ...u, [trackingId]: true }));
    try {
      const updated = await api.updateParcelStatus(token, trackingId, next);
      setParcels((prev) =>
        prev.map((p) => (p.trackingId === trackingId ? { ...p, ...updated } : p))
      );
    } catch (err) {
      alert(`Status update failed: ${err.message}`);
    } finally {
      setUpdating((u) => ({ ...u, [trackingId]: false }));
    }
  };

  // Toggle hub operational
  const handleToggleHub = async (hub) => {
    setToggling((t) => ({ ...t, [hub._id]: true }));
    try {
      const updated = await api.updateHub(token, hub._id, { isOperational: !hub.isOperational });
      setHubs((prev) => prev.map((h) => (h._id === hub._id ? { ...h, ...updated } : h)));
    } catch (err) {
      alert(`Hub update failed: ${err.message}`);
    } finally {
      setToggling((t) => ({ ...t, [hub._id]: false }));
    }
  };

  const visibleParcels = useMemo(() => {
    let result = statusFilter === 'ALL' ? parcels : parcels.filter((p) => p.status === statusFilter);
    const q = search.trim().toLowerCase();
    if (q) {
      result = result.filter((p) =>
        (p.trackingId ?? '').toLowerCase().includes(q)
      );
    }
    return result;
  }, [parcels, statusFilter, search]);

  // ── Summary counts ──
  const counts = ALL_STATUSES.slice(1).reduce((acc, s) => {
    acc[s] = parcels.filter((p) => p.status === s).length;
    return acc;
  }, {});

  return (
    <div className="page">
      <h1>Agent Panel</h1>

      {/* Summary cards */}
      <div className="agent-summary">
        <div className="summary-card total">
          <span className="summary-num">{parcels.length}</span>
          <span className="summary-label">Total Parcels</span>
        </div>
        {Object.entries(counts).map(([status, count]) => (
          <div
            key={status}
            className="summary-card"
            style={{ borderTop: `4px solid ${STATUS_COLORS[status]}`, cursor: 'pointer' }}
            onClick={() => { setStatusFilter(status); setTab('parcels'); }}
          >
            <span className="summary-num">{count}</span>
            <span className="summary-label" style={{ textTransform: 'capitalize' }}>{status}</span>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="auth-tabs" style={{ marginBottom: '1.25rem' }}>
        <button className={`auth-tab${tab === 'parcels' ? ' active' : ''}`} onClick={() => setTab('parcels')}>
          All Parcels ({parcels.length})
        </button>
        <button className={`auth-tab${tab === 'hubs' ? ' active' : ''}`} onClick={() => setTab('hubs')}>
          Hub Management ({hubs.length})
        </button>
      </div>

      {/* ── PARCELS TAB ── */}
      {tab === 'parcels' && (
        <>
          <div className="filter-bar">
            {/* Search by Tracking ID */}
            <div className="search-bar">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                placeholder="Search by Tracking ID…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="search-input"
              />
              {search && (
                <button className="search-clear" onClick={() => setSearch('')} title="Clear">✕</button>
              )}
            </div>

            <label>
              Filter by status&nbsp;
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                {ALL_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s === 'ALL' ? 'ALL' : `${s} (${counts[s] ?? 0})`}
                  </option>
                ))}
              </select>
            </label>
            <button onClick={loadParcels} disabled={parcelLoading}>↻ Refresh</button>
          </div>

          {parcelLoading && <p className="info">Loading parcels…</p>}
          {parcelError   && <p className="error">{parcelError}</p>}
          {!parcelLoading && visibleParcels.length === 0 && (
            <p className="info">
              No parcels found
              {search ? <> matching <strong>"{search}"</strong></> : ''}
              {statusFilter !== 'ALL' ? <> with status <strong>"{statusFilter}"</strong></> : ''}.
            </p>
          )}

          {visibleParcels.length > 0 && (
            <div style={{ overflowX: 'auto' }}>
              <table className="agent-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Tracking ID</th>
                    <th>Customer</th>
                    <th>Origin</th>
                    <th>Destination</th>
                    <th>Weight</th>
                    <th>Service</th>
                    <th>Charge</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleParcels.map((p, i) => {
                    const next = NEXT_STATUS[p.status];
                    return (
                      <tr key={p.trackingId ?? p._id}>
                        <td>{i + 1}</td>
                        <td><code style={{ fontSize: '0.78rem' }}>{p.trackingId}</code></td>
                        <td style={{ fontSize: '0.82rem' }}>
                          {p.customerId?.name ?? '—'}<br />
                          <span style={{ color: '#6c757d', fontSize: '0.75rem' }}>{p.customerId?.email}</span>
                        </td>
                        <td>{p.originHubId?.name ?? '—'}</td>
                        <td>{p.destinationCity}</td>
                        <td>{p.weightKg} kg</td>
                        <td style={{ textTransform: 'capitalize' }}>
                          {p.serviceType}
                          {p.serviceType === 'express' && (
                            <span style={{ background: '#ffc107', color: '#000', fontSize: '0.65rem', padding: '0.1rem 0.4rem', borderRadius: 4, marginLeft: 4 }}>
                              EXPRESS
                            </span>
                          )}
                        </td>
                        <td>₹{p.charge}</td>
                        <td><Badge status={p.status} /></td>
                        <td>
                          {next ? (
                            <button
                              className="btn-advance"
                              disabled={updating[p.trackingId]}
                              onClick={() => handleAdvance(p.trackingId, p.status)}
                            >
                              {updating[p.trackingId] ? '…' : `→ ${next}`}
                            </button>
                          ) : (
                            <span style={{ color: '#adb5bd', fontSize: '0.78rem' }}>
                              {p.status === 'delivered' ? 'Delivered ✓' : 'Cancelled ✗'}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {/* ── HUBS TAB ── */}
      {tab === 'hubs' && (
        <>
          {hubLoading && <p className="info">Loading hubs…</p>}
          {hubError   && <p className="error">{hubError}</p>}
          {!hubLoading && (
            <div style={{ overflowX: 'auto' }}>
              <table className="agent-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Hub Name</th>
                    <th>City</th>
                    <th>Pincode</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {hubs.map((h, i) => (
                    <tr key={h._id}>
                      <td>{i + 1}</td>
                      <td>{h.name}</td>
                      <td>{h.city}</td>
                      <td>{h.pincode}</td>
                      <td>
                        <span style={{
                          background: h.isOperational ? '#198754' : '#dc3545',
                          color: '#fff', fontSize: '0.75rem',
                          padding: '0.2rem 0.6rem', borderRadius: 999,
                        }}>
                          {h.isOperational ? 'Operational' : 'Offline'}
                        </span>
                      </td>
                      <td>
                        <button
                          className="btn-advance"
                          style={{ background: h.isOperational ? '#dc3545' : '#198754' }}
                          disabled={toggling[h._id]}
                          onClick={() => handleToggleHub(h)}
                        >
                          {toggling[h._id]
                            ? '…'
                            : h.isOperational ? 'Set Offline' : 'Set Online'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
