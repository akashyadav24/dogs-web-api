import { useCallback, useEffect, useRef, useState } from 'react';
import { breedsService } from '../services/breeds.service';
import { useToast } from '../components/ui/Toast';

/**
 * Owns all breed data and mutations for the dashboard.
 *
 * Responsibilities:
 *  - fetch + expose { breeds, loading, error }
 *  - debounced server-side search
 *  - CRUD for breeds and sub-breeds, with toast feedback
 *  - optimistic UI for destructive actions (delete breed / sub-breed), with
 *    rollback if the request fails
 */
export function useBreeds() {
  const notify = useToast();
  const [breeds, setBreeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [health, setHealth] = useState('healthy');
  const reqId = useRef(0);

  const load = useCallback(async (term) => {
    const id = ++reqId.current;
    setLoading(true);
    setError(null);
    try {
      const data = await breedsService.list(term);
      if (id === reqId.current) setBreeds(data);
    } catch (err) {
      if (id === reqId.current) setError(err.message);
    } finally {
      if (id === reqId.current) setLoading(false);
    }
  }, []);

  // Debounced search.
  useEffect(() => {
    const t = setTimeout(() => load(search.trim()), 250);
    return () => clearTimeout(t);
  }, [search, load]);

  // Health probe for the "Database Status" card.
  useEffect(() => {
    breedsService
      .health()
      .then(() => setHealth('healthy'))
      .catch(() => setHealth('down'));
  }, []);

  const refresh = useCallback(() => load(search.trim()), [load, search]);

  // Merge an updated breed back into local state.
  const upsert = useCallback((breed) => {
    setBreeds((prev) => {
      const next = prev.some((b) => b.name === breed.name)
        ? prev.map((b) => (b.name === breed.name ? breed : b))
        : [...prev, breed];
      return next;
    });
  }, []);

  const createBreed = useCallback(
    async (name, subBreeds) => {
      try {
        const created = await breedsService.create(name, subBreeds);
        await refresh();
        notify(`Added “${created.name}”`, 'success');
        return true;
      } catch (err) {
        notify(err.message, 'error');
        return false;
      }
    },
    [notify, refresh]
  );

  const renameBreed = useCallback(
    async (name, newName) => {
      try {
        const updated = await breedsService.update(name, { name: newName });
        await refresh();
        notify(`Renamed to “${updated.name}”`, 'success');
        return updated;
      } catch (err) {
        notify(err.message, 'error');
        return null;
      }
    },
    [notify, refresh]
  );

  const deleteBreed = useCallback(
    async (name) => {
      const snapshot = breeds;
      // Optimistic removal.
      setBreeds((prev) => prev.filter((b) => b.name !== name));
      try {
        await breedsService.remove(name);
        notify(`Deleted “${name}”`, 'success');
        return true;
      } catch (err) {
        setBreeds(snapshot); // rollback
        notify(err.message, 'error');
        return false;
      }
    },
    [breeds, notify]
  );

  const addSubBreed = useCallback(
    async (name, sub) => {
      try {
        const updated = await breedsService.addSubBreed(name, sub);
        upsert(updated);
        notify(`Added sub-breed “${sub}”`, 'success');
        return updated;
      } catch (err) {
        notify(err.message, 'error');
        return null;
      }
    },
    [notify, upsert]
  );

  const renameSubBreed = useCallback(
    async (name, oldSub, newSub) => {
      try {
        const updated = await breedsService.renameSubBreed(name, oldSub, newSub);
        upsert(updated);
        notify(`Renamed sub-breed to “${newSub}”`, 'success');
        return updated;
      } catch (err) {
        notify(err.message, 'error');
        return null;
      }
    },
    [notify, upsert]
  );

  const removeSubBreed = useCallback(
    async (name, sub) => {
      try {
        const updated = await breedsService.removeSubBreed(name, sub);
        upsert(updated);
        notify(`Removed sub-breed “${sub}”`, 'success');
        return updated;
      } catch (err) {
        notify(err.message, 'error');
        return null;
      }
    },
    [notify, upsert]
  );

  // Combined edit (rename + replace sub-breeds) used by the edit modal.
  const editBreed = useCallback(
    async (oldName, name, subBreeds) => {
      try {
        const updated = await breedsService.update(oldName, { name, subBreeds });
        await refresh();
        notify(`Updated “${updated.name}”`, 'success');
        return true;
      } catch (err) {
        notify(err.message, 'error');
        return false;
      }
    },
    [notify, refresh]
  );

  // Persist just the sub-breed list (used by the drawer's Save Changes).
  const updateBreedSubs = useCallback(
    async (name, subBreeds) => {
      try {
        const updated = await breedsService.update(name, { subBreeds });
        upsert(updated);
        notify('Saved changes', 'success');
        return updated;
      } catch (err) {
        notify(err.message, 'error');
        return null;
      }
    },
    [notify, upsert]
  );

  return {
    breeds,
    loading,
    error,
    search,
    setSearch,
    health,
    refresh,
    createBreed,
    renameBreed,
    editBreed,
    deleteBreed,
    addSubBreed,
    renameSubBreed,
    removeSubBreed,
    updateBreedSubs,
  };
}
