/**
 * sessionAuth.js
 * Isolasi session autentikasi per tab browser menggunakan window.sessionStorage.
 * - Setiap tab memiliki access_token, refresh_token, profile, dan tabId sendiri.
 * - Membuka tab baru selalu memulai tanpa session (menampilkan Login/Register).
 * - Refresh tab mempertahankan session tab tersebut.
 * - Logout hanya menghapus sessionStorage pada tab yang bersangkutan.
 */

const TAB_ID_KEY = 'dapoersari_tab_id';
const TAB_TOKEN_KEY = 'dapoersari_tab_access_token';
const TAB_REFRESH_KEY = 'dapoersari_tab_refresh_token';
const TAB_EXPIRES_AT_KEY = 'dapoersari_tab_expires_at';
const TAB_PROFILE_KEY = 'dapoersari_tab_profile';

export function getOrCreateTabId() {
  try {
    let tabId = window.sessionStorage.getItem(TAB_ID_KEY);
    if (!tabId) {
      tabId =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `tab_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      window.sessionStorage.setItem(TAB_ID_KEY, tabId);
    }
    return tabId;
  } catch {
    return 'tab_default';
  }
}

export function readTabToken() {
  try {
    return window.sessionStorage.getItem(TAB_TOKEN_KEY) || null;
  } catch {
    return null;
  }
}

export function readTabRefreshToken() {
  try {
    return window.sessionStorage.getItem(TAB_REFRESH_KEY) || null;
  } catch {
    return null;
  }
}

export function readTabProfile() {
  try {
    const raw = window.sessionStorage.getItem(TAB_PROFILE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveTabSession(session, profile = null) {
  try {
    getOrCreateTabId();
    if (session?.access_token) {
      window.sessionStorage.setItem(TAB_TOKEN_KEY, session.access_token);
    }
    if (session?.refresh_token) {
      window.sessionStorage.setItem(TAB_REFRESH_KEY, session.refresh_token);
    }
    if (session?.expires_at) {
      window.sessionStorage.setItem(TAB_EXPIRES_AT_KEY, String(session.expires_at));
    }
    if (profile) {
      window.sessionStorage.setItem(TAB_PROFILE_KEY, JSON.stringify(profile));
    }
  } catch {
    // ignore storage errors
  }
}

export function saveTabProfile(profile) {
  try {
    if (profile) {
      window.sessionStorage.setItem(TAB_PROFILE_KEY, JSON.stringify(profile));
    } else {
      window.sessionStorage.removeItem(TAB_PROFILE_KEY);
    }
  } catch {
    // ignore
  }
}

export function clearTabSession() {
  try {
    window.sessionStorage.removeItem(TAB_TOKEN_KEY);
    window.sessionStorage.removeItem(TAB_REFRESH_KEY);
    window.sessionStorage.removeItem(TAB_EXPIRES_AT_KEY);
    window.sessionStorage.removeItem(TAB_PROFILE_KEY);
  } catch {
    // ignore
  }
}
