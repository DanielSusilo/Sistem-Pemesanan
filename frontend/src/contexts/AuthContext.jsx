import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getOrCreateTabId,
  readTabToken,
  readTabProfile,
  saveTabSession,
  saveTabProfile,
  clearTabSession
} from '../sessionAuth.js';
import { apiRequest } from '../services/apiClient.js';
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

  const logout = useCallback(() => {
    verifiedTokenRef.current = null;
    clearAllApiCache();
    clearTabSession();
    setToken(null);
    setProfile(null);
    setAuthError('');
    navigate('/', { replace: true });
  }, [navigate]);

  const handleLogin = useCallback(
    (s, p) => {
      clearAllApiCache();
      saveTabSession(s, p);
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
