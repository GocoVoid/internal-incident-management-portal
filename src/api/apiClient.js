// src/api/apiClient.js
//
// Token-based fetch wrapper.
// The backend returns { accessToken, refreshToken, expiresIn, ... }
// in the login response body — NOT in HttpOnly cookies.
//
// Token strategy:
//   • accessToken  — stored in memory (_accessToken). Attached as
//                    "Authorization: Bearer <token>" on every request.
//   • refreshToken — stored in sessionStorage only.
//                    sessionStorage survives page refresh within the tab
//                    but is cleared when the tab is closed (safer than localStorage).
//   • On 401 mid-session → attempt one silent refresh via POST /auth/refresh.
//     If refresh succeeds, retry the original request with the new token.
//     If refresh fails, call onUnauthorized() to clear auth state.

const BASE_URL   = import.meta.env.VITE_API_BASE_URL ?? 'http://192.168.0.205:6969/api';
const TIMEOUT_MS = 15_000;

const REFRESH_TOKEN_KEY = 'iimp_refresh_token';
const USER_KEY          = 'iimp_user';

// ─── In-memory access token (never persisted to storage) ─────────────────────
let _accessToken = null;

export function setAccessToken(token) {
  _accessToken = token;
}

export function getAccessToken() {
  return _accessToken;
}

export function clearAccessToken() {
  _accessToken = null;
}

// ─── Refresh token (sessionStorage) ──────────────────────────────────────────
export function setRefreshToken(token) {
  if (token) sessionStorage.setItem(REFRESH_TOKEN_KEY, token);
  else       sessionStorage.removeItem(REFRESH_TOKEN_KEY);
}

export function getRefreshToken() {
  return sessionStorage.getItem(REFRESH_TOKEN_KEY);
}

// ─── Persisted user (sessionStorage — for page refresh rehydration) ───────────
// We store the normalized user object so GET /auth/me is not needed.
export function persistUser(user) {
  if (user) sessionStorage.setItem(USER_KEY, JSON.stringify(user));
  else      sessionStorage.removeItem(USER_KEY);
}

export function getPersistedUser() {
  try {
    const raw = sessionStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearSession() {
  _accessToken = null;
  sessionStorage.removeItem(REFRESH_TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
}

// ─── ApiError ─────────────────────────────────────────────────────────────────
export class ApiError extends Error {
  constructor(status, message, data = null) {
    super(message);
    this.name   = 'ApiError';
    this.status = status;
    this.data   = data;
  }
}

// ─── Unauthorized callback ────────────────────────────────────────────────────
let _onUnauthorized = null;
export function setOnUnauthorized(cb) {
  _onUnauthorized = cb;
}

// ─── Silent token refresh ─────────────────────────────────────────────────────
let _isRefreshing       = false;
let _refreshSubscribers = [];        // queued retries waiting for new token

function subscribeTokenRefresh(cb) {
  _refreshSubscribers.push(cb);
}

function notifySubscribers(newToken) {
  _refreshSubscribers.forEach(cb => cb(newToken));
  _refreshSubscribers = [];
}

async function attemptRefresh() {
  const refreshToken = getRefreshToken();
  if (!refreshToken) throw new ApiError(401, 'No refresh token available.');

  const response = await fetch(`${BASE_URL}/auth/refresh`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ refreshToken }),
    signal:  AbortSignal.timeout(10_000),
  });

  if (!response.ok) throw new ApiError(401, 'Session expired. Please log in again.');

  const data = await response.json();
  const newAccessToken = data.accessToken ?? data.access_token;
  if (!newAccessToken) throw new ApiError(401, 'Invalid refresh response.');

  setAccessToken(newAccessToken);

  // Update refresh token if backend rotates it
  if (data.refreshToken ?? data.refresh_token) {
    setRefreshToken(data.refreshToken ?? data.refresh_token);
  }

  return newAccessToken;
}

// ─── Core request function ────────────────────────────────────────────────────
async function request(method, path, body = undefined, extraHeaders = {}, _retry = false) {
  const controller = new AbortController();
  const timeoutId  = setTimeout(() => controller.abort(), TIMEOUT_MS);

  const headers = {
    'Content-Type': 'application/json',
    ...extraHeaders,
  };

  // Attach Bearer token if available
  if (_accessToken) {
    headers['Authorization'] = `Bearer ${_accessToken}`;
  }

  const options = {
    method,
    headers,
    signal: controller.signal,
  };

  if (body !== undefined) {
    options.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, options);
  } catch (err) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      throw new ApiError(0, 'Request timed out. Please try again.');
    }
    throw new ApiError(0, 'Network error. Check your connection.');
  }

  clearTimeout(timeoutId);

  // Parse body
  let data = null;
  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    data = await response.json();
  }

  // Handle 401 — try silent refresh once
  if (response.status === 401 && !_retry) {
    if (_isRefreshing) {
      // Another refresh is already in flight — queue this request
      return new Promise((resolve, reject) => {
        subscribeTokenRefresh(async (newToken) => {
          try {
            resolve(await request(method, path, body, extraHeaders, true));
          } catch (e) {
            reject(e);
          }
        });
      });
    }

    _isRefreshing = true;
    try {
      const newToken = await attemptRefresh();
      notifySubscribers(newToken);
      _isRefreshing = false;
      // Retry original request with new token
      return request(method, path, body, extraHeaders, true);
    } catch {
      _isRefreshing = false;
      notifySubscribers(null);
      clearSession();
      if (_onUnauthorized) _onUnauthorized();
      throw new ApiError(401, 'Session expired. Please log in again.');
    }
  }

  // If second attempt also 401 — session truly expired
  if (response.status === 401 && _retry) {
    clearSession();
    if (_onUnauthorized) _onUnauthorized();
    throw new ApiError(401, 'Session expired. Please log in again.');
  }

  if (!response.ok) {
    const message = data?.message ?? data?.error ?? `Request failed (${response.status})`;
    throw new ApiError(response.status, message, data);
  }

  return data;
}

// ─── HTTP verb helpers ────────────────────────────────────────────────────────
export const apiClient = {
  get:    (path)       => request('GET',    path),
  post:   (path, body) => request('POST',   path, body),
  put:    (path, body) => request('PUT',    path, body),
  patch:  (path, body) => request('PATCH',  path, body),
  delete: (path)       => request('DELETE', path),
};
