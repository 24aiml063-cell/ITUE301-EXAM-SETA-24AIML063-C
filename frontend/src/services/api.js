const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

export { BASE_URL };

export function authHeaders(token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

async function request(path, { method = 'GET', token, body } = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: authHeaders(token),
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    let message = `Request failed with status ${res.status}`;
    try {
      const data = await res.json();
      // Backend returns { success: false, error: { code, message } }
      message = data?.error?.message || data?.message || message;
    } catch {
      /* non-JSON error body */
    }
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }
  const json = await res.json();
  // Backend wraps every success in { success: true, data: ... }
  return json.data !== undefined ? json.data : json;
}

export const api = {
  login: (payload) => request('/api/v1/auth/login', { method: 'POST', body: payload }),
  register: (payload) => request('/api/v1/auth/register', { method: 'POST', body: payload }),
  bookParcel: (token, payload) => request('/api/v1/parcels', { method: 'POST', token, body: payload }),
  myParcels: (token) => request('/api/v1/parcels/my', { token }),
  cancelParcel: (token, id) => request(`/api/v1/parcels/${id}/cancel`, { method: 'PATCH', token }),
  // Agent endpoints
  listHubs: (token) => request('/api/v1/hubs', { token }),
  updateHub: (token, id, patch) => request(`/api/v1/hubs/${id}`, { method: 'PATCH', token, body: patch }),
  allParcels: (token) => request('/api/v1/parcels/all', { token }),
  updateParcelStatus: (token, id, status) =>
    request(`/api/v1/parcels/${id}/status`, { method: 'PATCH', token, body: { status } }),
};
