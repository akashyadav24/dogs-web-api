// Lightweight fetch wrapper used across the app.
//
// The API base is derived from VITE_API_BASE_URL:
//  - unset (local dev / same-origin deploy)  -> "/api" (Vite proxies to backend)
//  - set to the backend's URL (split deploy)  -> "https://api.example.com/api"
//
// Adds a timeout via AbortController and normalises errors into readable Errors.
const API_ORIGIN = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
const BASE = `${API_ORIGIN}/api`;
const TIMEOUT_MS = 15000;

async function request(path, { method = 'GET', body, params } = {}) {
  const url = new URL(BASE + path, window.location.origin);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, value);
      }
    });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response;
  try {
    response = await fetch(url, {
      method,
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (err) {
    clearTimeout(timer);
    if (err.name === 'AbortError') {
      throw new Error('The request timed out. Please try again.');
    }
    throw new Error('Cannot reach the server. Check your connection.');
  }
  clearTimeout(timer);

  // 204 No Content (e.g. successful DELETE) has no body.
  if (response.status === 204) return null;

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    // Backend returns { error: { message } }.
    throw new Error(data?.error?.message || `Request failed (${response.status})`);
  }
  return data;
}

// Small method-based surface so callers read cleanly.
export const apiClient = {
  get: (path, options) => request(path, { ...options, method: 'GET' }),
  post: (path, body) => request(path, { method: 'POST', body }),
  put: (path, body) => request(path, { method: 'PUT', body }),
  delete: (path) => request(path, { method: 'DELETE' }),
};
