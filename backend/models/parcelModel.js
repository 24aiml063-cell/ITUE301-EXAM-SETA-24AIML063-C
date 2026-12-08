// In-memory parcel store. Async interface: create, findByCustomer,
// findByTrackingId, update. Stage 3 swaps storage for a database.

const SERVICE_TYPES = ['STANDARD', 'EXPRESS'];
const PARCEL_STATUSES = ['BOOKED', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'];

export function calculateCharge(weightKg, serviceType) {
  let charge = 50 + 20 * Number(weightKg);
  if (String(serviceType).toUpperCase() === 'EXPRESS') charge *= 1.5;
  return Math.round(charge);
}

let parcels = [];
let nextId = 1;

export async function create({ customerId, originHub, destinationCity, weightKg, serviceType }) {
  const type = String(serviceType).toUpperCase();
  const parcel = {
    id: nextId++,
    trackingId: `SP${Date.now().toString(36).toUpperCase()}${String(nextId).padStart(4, '0')}`,
    customerId: Number(customerId),
    originHub,
    destinationCity,
    weightKg: Number(weightKg),
    serviceType: type,
    status: 'BOOKED',
    charge: calculateCharge(weightKg, type),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  parcels.push(parcel);
  return { ...parcel };
}

export async function findByCustomer(customerId) {
  return parcels
    .filter((p) => String(p.customerId) === String(customerId))
    .map((p) => ({ ...p }));
}

export async function findByTrackingId(idOrTracking) {
  const key = String(idOrTracking);
  const parcel = parcels.find((p) => p.trackingId === key || String(p.id) === key);
  return parcel ? { ...parcel } : null;
}

export async function update(idOrTracking, patch) {
  const key = String(idOrTracking);
  const parcel = parcels.find((p) => p.trackingId === key || String(p.id) === key);
  if (!parcel) return null;
  Object.assign(parcel, patch, { updatedAt: new Date().toISOString() });
  return { ...parcel };
}

export { SERVICE_TYPES, PARCEL_STATUSES };
