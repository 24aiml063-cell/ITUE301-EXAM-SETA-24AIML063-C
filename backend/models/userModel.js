// In-memory user store. The async interface (findAll, findById, findByEmail,
// create, update) is what the controllers depend on; Stage 3 will replace the
// underlying storage with a database without touching the controllers.

let users = [];
let nextId = 1;

export async function findAll() {
  return users.map(({ passwordHash, ...safe }) => safe);
}

export async function findById(id) {
  const user = users.find((u) => String(u.id) === String(id));
  if (!user) return null;
  const { passwordHash, ...safe } = user;
  return safe;
}

export async function findByEmail(email) {
  return users.find((u) => u.email === String(email).toLowerCase()) || null;
}

export async function create({ name, email, passwordHash, role }) {
  const user = {
    id: nextId++,
    name,
    email: String(email).toLowerCase(),
    passwordHash,
    role,
    createdAt: new Date().toISOString(),
  };
  users.push(user);
  const { passwordHash: _omit, ...safe } = user;
  return safe;
}

export async function update(id, patch) {
  const user = users.find((u) => String(u.id) === String(id));
  if (!user) return null;
  Object.assign(user, patch);
  const { passwordHash: _omit, ...safe } = user;
  return safe;
}

export function _reset() {
  users = [];
  nextId = 1;
}
