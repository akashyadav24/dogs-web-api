import { useCallback, useEffect, useState } from 'react';
import { dogsApi } from './api/dogs';
import { useToast } from './components/Toast.jsx';
import SearchBar from './components/SearchBar.jsx';
import BreedForm from './components/BreedForm.jsx';
import BreedRow from './components/BreedRow.jsx';
import ConfirmDialog from './components/ConfirmDialog.jsx';

export default function App() {
  const notify = useToast();
  const [breeds, setBreeds] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);

  // Load breeds, re-running (debounced) whenever the search term changes.
  const load = useCallback(async (term) => {
    setLoading(true);
    setError(null);
    try {
      const data = await dogsApi.listBreeds(term);
      setBreeds(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const id = setTimeout(() => load(search), 250);
    return () => clearTimeout(id);
  }, [search, load]);

  // Helper: run a mutation, refresh, toast, and report success/failure.
  const run = async (fn, successMsg) => {
    try {
      await fn();
      await load(search);
      if (successMsg) notify(successMsg, 'success');
      return true;
    } catch (err) {
      notify(err.message, 'error');
      return false;
    }
  };

  const handleCreate = (name, subs) =>
    run(() => dogsApi.createBreed(name, subs), `Added "${name}"`);

  const handleRenameBreed = (name, newName) =>
    run(() => dogsApi.renameBreed(name, newName), `Renamed to "${newName}"`);

  const handleAddSubBreed = (name, sub) =>
    run(() => dogsApi.addSubBreed(name, sub), `Added sub-breed "${sub}"`);

  const handleRenameSubBreed = (name, oldSub, newSub) =>
    run(() => dogsApi.renameSubBreed(name, oldSub, newSub), `Renamed sub-breed to "${newSub}"`);

  const handleDeleteSubBreed = (name, sub) =>
    run(() => dogsApi.deleteSubBreed(name, sub), `Removed sub-breed "${sub}"`);

  const confirmDelete = () => {
    const name = pendingDelete;
    setPendingDelete(null);
    run(() => dogsApi.deleteBreed(name), `Deleted "${name}"`);
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow">
        <div className="mx-auto max-w-3xl px-4 py-8">
          <h1 className="flex items-center gap-3 text-3xl font-bold">
            <img src="/dog.svg" alt="" className="h-9 w-9 rounded bg-white/90 p-1" />
            Dogs Web API
          </h1>
          <p className="mt-1 text-indigo-100">
            Create, read, update and delete dog breeds and their sub-breeds.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        <section className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Add a breed
          </h2>
          <BreedForm onCreate={handleCreate} />
        </section>

        <div className="mb-4">
          <SearchBar value={search} onChange={setSearch} />
        </div>

        {loading && <p className="py-10 text-center text-slate-400">Loading…</p>}

        {error && !loading && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-center text-sm text-red-700">
            Could not load breeds: {error}
            <button onClick={() => load(search)} className="ml-2 font-semibold underline">
              Retry
            </button>
          </div>
        )}

        {!loading && !error && breeds.length === 0 && (
          <p className="py-10 text-center text-slate-400">
            {search ? `No breeds match "${search}".` : 'No breeds yet — add one above.'}
          </p>
        )}

        {!loading && !error && breeds.length > 0 && (
          <>
            <p className="mb-3 text-sm text-slate-500">
              {breeds.length} breed{breeds.length > 1 ? 's' : ''}
            </p>
            <ul className="flex flex-col gap-3">
              {breeds.map((breed) => (
                <BreedRow
                  key={breed.name}
                  breed={breed}
                  onRenameBreed={handleRenameBreed}
                  onDeleteBreed={(name) => setPendingDelete(name)}
                  onAddSubBreed={handleAddSubBreed}
                  onRenameSubBreed={handleRenameSubBreed}
                  onDeleteSubBreed={handleDeleteSubBreed}
                />
              ))}
            </ul>
          </>
        )}
      </main>

      <footer className="py-8 text-center text-xs text-slate-400">
        Dogs Web API · React + Express + MongoDB
      </footer>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete breed?"
        message={`This will permanently delete "${pendingDelete}" and all its sub-breeds.`}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
