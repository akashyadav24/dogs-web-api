import { useState } from 'react';

// Form to create a new breed (with an optional comma-separated sub-breed list).
export default function BreedForm({ onCreate }) {
  const [name, setName] = useState('');
  const [subBreeds, setSubBreeds] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!name.trim() || busy) return;
    setBusy(true);
    const subs = subBreeds
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const ok = await onCreate(name.trim(), subs);
    setBusy(false);
    if (ok) {
      setName('');
      setSubBreeds('');
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row">
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="New breed name"
        className="flex-1 rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
        aria-label="New breed name"
      />
      <input
        value={subBreeds}
        onChange={(e) => setSubBreeds(e.target.value)}
        placeholder="Sub-breeds (comma separated, optional)"
        className="flex-1 rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
        aria-label="Sub-breeds"
      />
      <button
        type="submit"
        disabled={busy || !name.trim()}
        className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Add breed
      </button>
    </form>
  );
}
