const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export async function api(path, body, method = body ? 'POST' : 'GET') {
  const token = JSON.parse(localStorage.getItem('session'))?.token;
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && token) { // expired session
    localStorage.removeItem('session');
    window.location.assign('/login');
  }
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}