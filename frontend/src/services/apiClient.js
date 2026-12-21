import {
  readTabToken,
  readTabRefreshToken,
  saveTabSession,
  clearTabSession
} from '../sessionAuth.js';

export const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export async function refreshTabAccessToken() {
  const rt = readTabRefreshToken();
  if (!rt) return null;
  try {
    const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: rt })
    });
    if (!res.ok) return null;
    const data = await res.json().catch(() => null);
    if (data?.session?.access_token) {
      saveTabSession(data.session);
      return data.session.access_token;
    }
    return null;
  } catch {
    return null;
  }
}

export async function apiRequest(path, opt = {}, onUnauthorized = null, _retried = false) {
  const activeToken = readTabToken();
  const headers = {
    ...(opt.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...(activeToken ? { Authorization: `Bearer ${activeToken}` } : {}),
    ...(opt.headers || {})
  };

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...opt,
    headers
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    if (res.status === 401 && !_retried) {
      const nextToken = await refreshTabAccessToken();
      if (nextToken) {
        return apiRequest(path, opt, onUnauthorized, true);
      }
    }

    if (res.status === 401) {
      clearTabSession();
      if (typeof onUnauthorized === 'function') {
        onUnauthorized();
      }
    }

    throw new Error(data.error || 'Request gagal.');
  }

  return data;
}
