import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getOrCreateTabId,
  readTabToken,
  readTabProfile,
  readTabLastActivity,
  touchTabActivity,
  saveTabSession,
  saveTabProfile,
  clearTabSession
} from '../sessionAuth.js';
import { apiRequest, API_BASE_URL } from '../services/apiClient.js';
import { useNotification } from './NotificationContext.jsx';
import {
  getCachedEntry,
  setCachedEntry,
  getCacheTtlForPath,
  invalidateCacheByPrefixes,
  clearAllApiCache,
  deduplicatedFetch
} from '../utils/apiCache.js';

const AuthContext = createContext(null);
const SESSION_IDLE_TIMEOUT_MS = 30 * 60 * 1000; // 30 menit tanpa aktivitas
const SESSION_WARNING_BEFORE_MS = 2 * 60 * 1000; // Peringatan 2 menit sebelum berakhir

function getInvalidationPrefixes(path) {
  if (path.startsWith('/cashier/menu')) return ['/cashier/menu', '/menu', '/recommendations/summary'];
  if (path.startsWith('/cashier/categories')) return ['/cashier/categories', '/categories'];
  if (path.startsWith('/cashier/variations')) return ['/cashier/variations', '/variations'];
  if (path.startsWith('/cashier/orders') || path.startsWith('/orders')) {
    return ['/cashier/orders', '/cashier/dashboard', '/my/orders', '/recommendations/summary'];
  }
  if (path.startsWith('/menu/') && path.endsWith('/like')) return ['/recommendations/summary'];
  return [];
}

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const { show } = useNotification();

  const [token, setToken] = useState(() => readTabToken());
  const [profile, setProfile] = useState(() => readTabProfile());
  const [loadingProfile, setLoadingProfile] = useState(
    () => Boolean(readTabToken()) && !readTabProfile()
  );
  const [authError, setAuthError] = useState('');
  const [sessionWarningSec, setSessionWarningSec] = useState(null);

  // Mencegah pemanggilan /api/me berulang untuk token yang sama dalam satu sesi tab
  const verifiedTokenRef = useRef(null);

  useEffect(() => {
    getOrCreateTabId();
    try {
      localStorage.removeItem('p1_token');
      localStorage.removeItem('p1_profile');
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const hash = window.location.hash;
    if (hash && hash.includes('access_token')) {
      const params = new URLSearchParams(hash.replace(/^#/, ''));
      const accessToken = params.get('access_token');
      const refreshToken = params.get('refresh_token');
      const type = params.get('type');
      if (accessToken) {
        verifiedTokenRef.current = null;
        saveTabSession({ access_token: accessToken, refresh_token: refreshToken });
        setToken(accessToken);
        window.history.replaceState(null, '', window.location.pathname);
        show(
          type === 'signup'
            ? 'Verifikasi email berhasil! Selamat datang di Ayam Geprek Dapoer Sari.'
            : 'Login berhasil!',
          'success'
        );
      }
    }
  }, [show]);

  const handleUnauthorized = useCallback(() => {
    verifiedTokenRef.current = null;
    clearAllApiCache();
    clearTabSession();
    setToken(null);
    setProfile(null);
    setAuthError('');
  }, []);

  const cacheNamespace = useMemo(() => {
    if (profile?.id) return `${profile.id}:${profile.role || 'customer'}`;
    if (token) return `tok:${token.slice(-12)}`;
    return 'anon';
  }, [profile?.id, profile?.role, token]);

  const api = useMemo(() => {
    const fn = async (path, opt = {}) => {
      const method = String(opt.method || 'GET').toUpperCase();
      if (method === 'GET' && !opt.skipCache) {
        const result = await deduplicatedFetch(cacheNamespace, path, () =>
          apiRequest(path, opt, handleUnauthorized)
        );
        setCachedEntry(cacheNamespace, path, result, getCacheTtlForPath(path));
        return result;
      }

      const result = await apiRequest(path, opt, handleUnauthorized);
      if (method !== 'GET') {
        const prefixes = getInvalidationPrefixes(path);
        if (prefixes.length) {
          invalidateCacheByPrefixes(cacheNamespace, prefixes);
        }
      }
      return result;
    };

    fn.getCached = (path) => {
      const entry = getCachedEntry(cacheNamespace, path);
      return entry ? entry.data : null;
    };

    fn.swr = async (path, { ttlMs, onUpdate, force = false } = {}) => {
      const entry = getCachedEntry(cacheNamespace, path);
      const now = Date.now();
      const effectiveTtl = ttlMs ?? getCacheTtlForPath(path);

      if (entry && !force) {
        if (typeof onUpdate === 'function') {
          onUpdate(entry.data, { fromCache: true, stale: now > entry.expiresAt });
        }
        if (now > entry.expiresAt) {
          deduplicatedFetch(cacheNamespace, path, () => apiRequest(path, {}, handleUnauthorized))
            .then((fresh) => {
              setCachedEntry(cacheNamespace, path, fresh, effectiveTtl);
              if (typeof onUpdate === 'function') {
                onUpdate(fresh, { fromCache: false, stale: false });
              }
            })
            .catch(() => {});
        }
        return entry.data;
      }

      const fresh = await deduplicatedFetch(cacheNamespace, path, () =>
        apiRequest(path, {}, handleUnauthorized)
      );
      setCachedEntry(cacheNamespace, path, fresh, effectiveTtl);
      if (typeof onUpdate === 'function') {
        onUpdate(fresh, { fromCache: false, stale: false });
      }
      return fresh;
    };

    fn.invalidate = (prefixes) => invalidateCacheByPrefixes(cacheNamespace, prefixes);

    return fn;
  }, [cacheNamespace, handleUnauthorized]);

  const performServerLogoutAudit = useCallback((activeToken, reason) => {
    if (!activeToken) return;
    const safeReason = typeof reason === 'string' ? reason : 'manual';
    fetch(`${API_BASE_URL}/auth/logout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${activeToken}`
      },
      body: JSON.stringify({ reason: safeReason })
    }).catch(() => {});
  }, []);

  const logout = useCallback(
    (reason = 'manual') => {
      const safeReason = typeof reason === 'string' ? reason : 'manual';
      const currentToken = readTabToken() || token;
      performServerLogoutAudit(currentToken, safeReason);
      verifiedTokenRef.current = null;
      setSessionWarningSec(null);
      clearAllApiCache();
      clearTabSession();
      setToken(null);
      setProfile(null);
      setAuthError('');
      if (safeReason === 'manual') {
        show('Berhasil keluar dari akun.', 'success');
      }
      navigate('/login', { replace: true });
    },
    [navigate, performServerLogoutAudit, show, token]
  );

  const handleLogin = useCallback(
    (s, p) => {
      clearAllApiCache();
      saveTabSession(s, p);
      touchTabActivity();
      setSessionWarningSec(null);
      verifiedTokenRef.current = s.access_token;
      setToken(s.access_token);
      setProfile(p);
      setAuthError('');
      setLoadingProfile(false);
      if (p.role === 'cashier') {
        navigate('/kasir', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    },
    [navigate]
  );

  const updateProfile = useCallback((nextProfile) => {
    setProfile(nextProfile);
    saveTabProfile(nextProfile);
  }, []);

  const verifySessionInBackground = useCallback(
    async (force = false) => {
      if (!token) {
        setLoadingProfile(false);
        return;
      }

      if (!force && verifiedTokenRef.current === token && profile) {
        setLoadingProfile(false);
        return;
      }

      // Hanya tampilkan loading full-screen jika belum ada profil cache sama sekali
      if (!readTabProfile()) {
        setLoadingProfile(true);
      }
      setAuthError('');

      try {
        const x = await deduplicatedFetch(cacheNamespace, '/me', () =>
          apiRequest('/me', {}, handleUnauthorized)
        );
        if (x?.profile) {
          verifiedTokenRef.current = token;
          setProfile(x.profile);
          saveTabProfile(x.profile);
        } else {
          handleUnauthorized();
        }
      } catch (error) {
        console.error('Gagal memverifikasi sesi:', error);
        if (error?.status === 401) {
          handleUnauthorized();
          return;
        }
        if (error?.status === 403) {
          const msg = error.message || 'Akses ditolak. Periksa izin akun Anda.';
          setAuthError(msg);
          show(msg, 'error');
          return;
        }
        // HTTP 500, network error, atau timeout: pertahankan profil cache & session
        if (!readTabProfile()) {
          setAuthError(
            error?.message || 'Gagal terhubung ke server. Silakan coba lagi.'
          );
        }
      } finally {
        setLoadingProfile(false);
      }
    },
    [token, profile, cacheNamespace, handleUnauthorized, show]
  );

  useEffect(() => {
    verifySessionInBackground(false);
  }, [token]);

  // Session Idle Timeout (30 menit) per tab + peringatan 2 menit sebelum berakhir
  useEffect(() => {
    if (!token) {
      setSessionWarningSec(null);
      return;
    }

    const last = readTabLastActivity();
    if (last && Date.now() - last >= SESSION_IDLE_TIMEOUT_MS) {
      show(
        'Sesi Anda telah berakhir karena tidak ada aktivitas selama 30 menit. Silakan masuk kembali.',
        'warning'
      );
      logout('session_timeout');
      return;
    }

    if (!last) {
      touchTabActivity();
    }

    let lastTouchWrite = Date.now();
    const recordActivity = () => {
      const now = Date.now();
      if (now - lastTouchWrite > 10000) {
        lastTouchWrite = now;
        touchTabActivity(now);
      }
      setSessionWarningSec(null);
    };

    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];
    events.forEach((evt) => window.addEventListener(evt, recordActivity, { passive: true }));

    const checker = setInterval(() => {
      const latest = readTabLastActivity() || Date.now();
      const elapsed = Date.now() - latest;
      const remaining = SESSION_IDLE_TIMEOUT_MS - elapsed;

      if (remaining <= 0) {
        clearInterval(checker);
        show(
          'Sesi Anda telah berakhir karena tidak ada aktivitas selama 30 menit. Silakan masuk kembali.',
          'warning'
        );
        logout('session_timeout');
      } else if (remaining <= SESSION_WARNING_BEFORE_MS) {
        setSessionWarningSec(Math.ceil(remaining / 1000));
      } else {
        setSessionWarningSec(null);
      }
    }, 5000);

    return () => {
      events.forEach((evt) => window.removeEventListener(evt, recordActivity));
      clearInterval(checker);
    };
  }, [token, logout, show]);

  const extendSession = useCallback(() => {
    touchTabActivity();
    setSessionWarningSec(null);
  }, []);

  const retryAuth = useCallback(() => {
    verifySessionInBackground(true);
  }, [verifySessionInBackground]);

  return (
    <AuthContext.Provider
      value={{
        token,
        profile,
        loadingProfile,
        authError,
        retryAuth,
        api,
        handleLogin,
        logout,
        updateProfile
      }}
    >
      {children}
      {token && sessionWarningSec !== null && (
        <div
          role="alert"
          style={{
            position: 'fixed',
            bottom: '20px',
            right: '20px',
            zIndex: 100008,
            background: '#111827',
            color: '#FFFFFF',
            border: '1px solid #F97316',
            borderRadius: '14px',
            padding: '14px 18px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.25)',
            maxWidth: '340px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px'
          }}
        >
          <strong style={{ fontSize: '13.5px', color: '#FDBA74' }}>
            Peringatan Session Timeout
          </strong>
          <span style={{ fontSize: '12.5px', lineHeight: 1.45 }}>
            Sesi Anda akan berakhir dalam {sessionWarningSec} detik karena tidak ada aktivitas.
          </span>
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '4px' }}>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ padding: '6px 10px', fontSize: '12px' }}
              onClick={() => logout('manual')}
            >
              Keluar
            </button>
            <button
              type="button"
              className="btn btn-primary"
              style={{ padding: '6px 12px', fontSize: '12px' }}
              onClick={extendSession}
            >
              Lanjutkan Sesi
            </button>
          </div>
        </div>
      )}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuthContext must be used within AuthProvider');
  }
  return ctx;
}
