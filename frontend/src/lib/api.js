const API_BASE = '/api';

function getSessionToken() {
  return localStorage.getItem('foodhub-token') || '';
}

export async function api(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  const token = getSessionToken();

  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || 'Request failed');
  }

  return data;
}
