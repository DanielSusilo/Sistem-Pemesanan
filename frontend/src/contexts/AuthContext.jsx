import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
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

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const { show } = useNotification();

  const [token, setToken] = useState(() => readTabToken());
  const [profile, setProfile] = useState(() => readTabProfile());
  const [loadingProfile, setLoadingProfile] = useState(() => Boolean(readTabToken()));

  useEffect(() => {
    getOrCreateTabId();
    try {
      localStorage.removeItem('p1_token');
      localStorage.removeItem('p1_profile');
    } catch {
      // ignore
    }
  }, []);

  // Tangani token dari URL hash (misalnya setelah link verifikasi email Supabase diklik)
  useEffect(() => {
    const hash = window.location.hash;
    if (hash && hash.includes('access_token')) {
      const params = new URLSearchParams(hash.replace(/^#/, ''));
      const accessToken = params.get('access_token');
      const refreshToken = params.get('refresh_token');
      const type = params.get('type');
      if (accessToken) {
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
    clearTabSession();
    setToken(null);
    setProfile(null);
  }, []);

  const api = useCallback(
    (path, opt = {}) => apiRequest(path, opt, handleUnauthorized),
    [handleUnauthorized]
  );

  const logout = useCallback(() => {
    clearTabSession();
    setToken(null);
    setProfile(null);
    navigate('/', { replace: true });
  }, [navigate]);

  const handleLogin = useCallback(
    (s, p) => {
      saveTabSession(s, p);
      setToken(s.access_token);
      setProfile(p);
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

  useEffect(() => {
    if (!token) {
      setLoadingProfile(false);
      return;
    }

    let cancelled = false;
    setLoadingProfile(true);
    api('/me')
      .then((x) => {
        if (cancelled) return;
        if (x?.profile) {
          setProfile(x.profile);
          saveTabProfile(x.profile);
        } else {
          logout();
        }
      })
      .catch((error) => {
        if (cancelled) return;
        console.error('Gagal memuat profil:', error);
        clearTabSession();
        setToken(null);
        setProfile(null);
      })
      .finally(() => {
        if (!cancelled) setLoadingProfile(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token, api, logout]);

  return (
    <AuthContext.Provider
      value={{
        token,
        profile,
        loadingProfile,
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
