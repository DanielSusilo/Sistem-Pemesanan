/**
 * sessionAuth.js
 * Isolasi session autentikasi per tab browser menggunakan window.sessionStorage
 * dengan in-memory fallback agar tetap aman pada setiap tab.
 */

const TAB_ID_KEY = 'dapoersari_tab_id';
const TAB_TOKEN_KEY = 'dapoersari_tab_access_token';
const TAB_REFRESH_KEY = 'dapoersari_tab_refresh_token';
const TAB_EXPIRES_AT_KEY = 'dapoersari_tab_expires_at';
const TAB_PROFILE_KEY = 'dapoersari_tab_profile';
const TAB_LAST_ACTIVITY_KEY = 'dapoersari_tab_last_activity';

const memoryFallback = {
  tabId: null,
  accessToken: null,
  refreshToken: null,
  expiresAt: null,
  profile: null,
  lastActivity: null
};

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
    memoryFallback.tabId = tabId;
    return tabId;
  } catch {
    if (!memoryFallback.tabId) {
      memoryFallback.tabId = `tab_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    }
    return memoryFallback.tabId;
  }
}

export function readTabToken() {
  try {
    return window.sessionStorage.getItem(TAB_TOKEN_KEY) || memoryFallback.accessToken || null;
  } catch {
    return memoryFallback.accessToken || null;
  }
}

export function readTabRefreshToken() {
  try {
    return window.sessionStorage.getItem(TAB_REFRESH_KEY) || memoryFallback.refreshToken || null;
  } catch {
    return memoryFallback.refreshToken || null;
  }
}

export function readTabProfile() {
  try {
    const raw = window.sessionStorage.getItem(TAB_PROFILE_KEY);
    return raw ? JSON.parse(raw) : memoryFallback.profile || null;
  } catch {
    return memoryFallback.profile || null;
  }
}

export function saveTabSession(session, profile = null) {
  if (session?.access_token) memoryFallback.accessToken = session.access_token;
  if (session?.refresh_token) memoryFallback.refreshToken = session.refresh_token;
  if (session?.expires_at) memoryFallback.expiresAt = String(session.expires_at);
  if (profile) memoryFallback.profile = profile;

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
    // ignore storage errors; memoryFallback remains active for this tab
  }
}

export function saveTabProfile(profile) {
  memoryFallback.profile = profile || null;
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

export function readTabLastActivity() {
  try {
    const raw = window.sessionStorage.getItem(TAB_LAST_ACTIVITY_KEY);
    if (raw) return Number(raw);
  } catch {
    // ignore
  }
  return memoryFallback.lastActivity ? Number(memoryFallback.lastActivity) : null;
}

export function touchTabActivity(ts = Date.now()) {
  memoryFallback.lastActivity = ts;
  try {
    window.sessionStorage.setItem(TAB_LAST_ACTIVITY_KEY, String(ts));
  } catch {
    // ignore
  }
  return ts;
}

export function clearTabSession() {
  memoryFallback.accessToken = null;
  memoryFallback.refreshToken = null;
  memoryFallback.expiresAt = null;
  memoryFallback.profile = null;
  memoryFallback.lastActivity = null;
  try {
    window.sessionStorage.removeItem(TAB_TOKEN_KEY);
    window.sessionStorage.removeItem(TAB_REFRESH_KEY);
    window.sessionStorage.removeItem(TAB_EXPIRES_AT_KEY);
    window.sessionStorage.removeItem(TAB_PROFILE_KEY);
    window.sessionStorage.removeItem(TAB_LAST_ACTIVITY_KEY);
  } catch {
    // ignore
  }
}
