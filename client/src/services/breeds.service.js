import { apiClient } from '../api/client';

const enc = encodeURIComponent;

/**
 * Breed API surface. Each method resolves to the parsed response body (or throws
 * a normalised Error). Kept free of React so it can be reused/tested anywhere.
 */
export const breedsService = {
  health: () => apiClient.get('/health'),

  list: (search = '') => apiClient.get('/breeds', { params: search ? { search } : undefined }),

  get: (name) => apiClient.get(`/breeds/${enc(name)}`),

  create: (name, subBreeds = []) => apiClient.post('/breeds', { name, subBreeds }),

  update: (name, payload) => apiClient.put(`/breeds/${enc(name)}`, payload),

  remove: (name) => apiClient.delete(`/breeds/${enc(name)}`),

  addSubBreed: (name, subBreed) => apiClient.post(`/breeds/${enc(name)}/sub-breeds`, { subBreed }),

  renameSubBreed: (name, oldSub, subBreed) =>
    apiClient.put(`/breeds/${enc(name)}/sub-breeds/${enc(oldSub)}`, { subBreed }),

  removeSubBreed: (name, sub) => apiClient.delete(`/breeds/${enc(name)}/sub-breeds/${enc(sub)}`),
};
