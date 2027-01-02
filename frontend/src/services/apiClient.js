import {
  readTabToken,
  readTabRefreshToken,
  saveTabSession,
  clearTabSession
} from '../sessionAuth.js';

function resolveApiBaseUrl() {
  const configured = String(import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
  if (!configured) return '/api';

  // Production safety guard: jangan pernah mengizinkan domain non-localhost memanggil localhost/127.0.0.1
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    const isLocalBrowser = host === 'localhost' || host === '127.0.0.1';
    const pointsToLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(configured);
    if (!isLocalBrowser && pointsToLocalhost) {
      return '/api';
    }
  }

  return configured;
}

export const API_BASE_URL = resolveApiBaseUrl();

const DEFAULT_TIMEOUT_MS = 15_000;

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

  const controller = new AbortController();
  const timeoutMs = opt.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const timeoutId = opt.signal ? null : setTimeout(() => controller.abort(), timeoutMs);

  let res;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      ...opt,
      headers,
      signal: opt.signal || controller.signal
    });
  } catch (networkErr) {
    if (timeoutId) clearTimeout(timeoutId);
    const err = new Error(
      networkErr?.name === 'AbortError'
        ? 'Koneksi ke server melebihi batas waktu. Silakan coba lagi.'
        : 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.'
    );
    err.isTimeout = networkErr?.name === 'AbortError';
    err.isNetworkError = !err.isTimeout;
    throw err;
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }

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

    const err = new Error(data.error || 'Request gagal.');
    err.status = res.status;
    err.code = data.code;
    throw err;
  }

  return data;
}
