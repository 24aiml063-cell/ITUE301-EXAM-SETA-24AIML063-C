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
      message = data.message || data.error || message;
    } catch {
      /* non-JSON error body */
    }
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

export const api = {
  login: (payload) => request('/api/v1/auth/login', { method: 'POST', body: payload }),
  bookParcel: (token, payload) => request('/api/v1/parcels', { method: 'POST', token, body: payload }),
  myParcels: (token) => request('/api/v1/parcels/my', { token }),
  cancelParcel: (token, id) => request(`/api/v1/parcels/${id}/cancel`, { method: 'PATCH', token }),
};
