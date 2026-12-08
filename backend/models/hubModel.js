// In-memory hub store. Async interface kept so a database can replace it in
// Stage 3 without controller changes.

const seed = () => [
  { id: 1, name: 'Mumbai Hub', city: 'Mumbai', capacity: 500, active: true },
  { id: 2, name: 'Delhi Hub', city: 'Delhi', capacity: 400, active: true },
  { id: 3, name: 'Bengaluru Hub', city: 'Bengaluru', capacity: 350, active: true },
  { id: 4, name: 'Pune Hub', city: 'Pune', capacity: 200, active: true },
];

let hubs = seed();
let nextId = 5;

export async function findAll() {
  return [...hubs];
}

export async function findById(id) {
  return hubs.find((h) => String(h.id) === String(id)) || null;
}

export async function findByCity(city) {
  return hubs.find(
    (h) => h.city.toLowerCase() === String(city).toLowerCase()
  ) || null;
}

export async function update(id, patch) {
  const hub = hubs.find((h) => String(h.id) === String(id));
  if (!hub) return null;
  Object.assign(hub, patch);
  return { ...hub };
}

export function _reset() {
  hubs = seed();
  nextId = 5;
}
