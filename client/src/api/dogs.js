// Thin wrapper around the REST API. Uses a relative /api base so the same
// build works locally (via Vite proxy) and in production (same-origin Express).
const BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = data?.error?.message || `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data;
}

const enc = encodeURIComponent;

export const dogsApi = {
  listBreeds: (search = '') =>
    request(`/breeds${search ? `?search=${enc(search)}` : ''}`),

  createBreed: (name, subBreeds = []) =>
    request('/breeds', { method: 'POST', body: JSON.stringify({ name, subBreeds }) }),

  renameBreed: (name, newName) =>
    request(`/breeds/${enc(name)}`, { method: 'PUT', body: JSON.stringify({ name: newName }) }),

  deleteBreed: (name) =>
    request(`/breeds/${enc(name)}`, { method: 'DELETE' }),

  addSubBreed: (name, subBreed) =>
    request(`/breeds/${enc(name)}/sub-breeds`, {
      method: 'POST',
      body: JSON.stringify({ subBreed }),
    }),

  renameSubBreed: (name, oldSub, newSub) =>
    request(`/breeds/${enc(name)}/sub-breeds/${enc(oldSub)}`, {
      method: 'PUT',
      body: JSON.stringify({ subBreed: newSub }),
    }),

  deleteSubBreed: (name, sub) =>
    request(`/breeds/${enc(name)}/sub-breeds/${enc(sub)}`, { method: 'DELETE' }),
};
