const API_URL = import.meta.env.VITE_API_URL;

function getToken() {
  return localStorage.getItem('token') || '';
}

async function request(path, { method = 'GET', body, auth = false } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) headers.Authorization = `Bearer ${getToken()}`;

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let data;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }

  if (!res.ok) {
    const msg = data?.error || `HTTP ${res.status}`;
    throw new Error(msg);
  }
  return data;
}

export const api = {
  register: (email, password) => request('/auth/register', { method: 'POST', body: { email, password } }),
  login:    (email, password) => request('/auth/login',    { method: 'POST', body: { email, password } }),
  me:       () => request('/me', { auth: true }),
  listTx:   () => request('/transactions', { auth: true }),
  addTx:    (tx) => request('/transactions', { method: 'POST', body: tx, auth: true }),
  delTx:    (id) => request(`/transactions/${id}`, { method: 'DELETE', auth: true }),
};
