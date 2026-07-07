import { useState } from 'react';

// One breed: shows sub-breed chips, expands to manage sub-breeds, and supports
// inline rename + delete of the breed itself. All mutations are delegated to
// callbacks passed from App so the API + toast logic lives in one place.
export default function BreedRow({
  breed,
  onRenameBreed,
  onDeleteBreed,
  onAddSubBreed,
  onRenameSubBreed,
  onDeleteSubBreed,
}) {
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(breed.name);
  const [newSub, setNewSub] = useState('');

  const saveRename = async () => {
    const trimmed = draftName.trim();
    if (!trimmed || trimmed === breed.name) {
      setEditing(false);
      setDraftName(breed.name);
      return;
    }
    const ok = await onRenameBreed(breed.name, trimmed);
    if (ok) setEditing(false);
    else setDraftName(breed.name);
  };

  const addSub = async (e) => {
    e.preventDefault();
    if (!newSub.trim()) return;
    const ok = await onAddSubBreed(breed.name, newSub.trim());
    if (ok) setNewSub('');
  };

  const editSub = async (sub) => {
    const next = window.prompt(`Rename sub-breed "${sub}" to:`, sub);
    if (next && next.trim() && next.trim() !== sub) {
      await onRenameSubBreed(breed.name, sub, next.trim());
    }
  };

  return (
    <li className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-3 p-4">
        <button
          onClick={() => setExpanded((v) => !v)}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          aria-label={expanded ? 'Collapse' : 'Expand'}
        >
          <svg
            className={`h-4 w-4 transition-transform ${expanded ? 'rotate-90' : ''}`}
            fill="none" viewBox="0 0 24 24" stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>

        {editing ? (
          <input
            autoFocus
            value={draftName}
            onChange={(e) => setDraftName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') saveRename();
              if (e.key === 'Escape') { setEditing(false); setDraftName(breed.name); }
            }}
            onBlur={saveRename}
            className="flex-1 rounded-md border border-indigo-300 px-2 py-1 text-sm capitalize focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
        ) : (
          <button
            onClick={() => setExpanded((v) => !v)}
            className="flex-1 text-left text-base font-semibold capitalize text-slate-800"
          >
            {breed.name}
            {breed.subBreeds.length > 0 && (
              <span className="ml-2 rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-600">
                {breed.subBreeds.length} sub-breed{breed.subBreeds.length > 1 ? 's' : ''}
              </span>
            )}
          </button>
        )}

        <button
          onClick={() => setEditing((v) => !v)}
          className="rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-indigo-600"
          aria-label="Rename breed"
          title="Rename breed"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
        <button
          onClick={() => onDeleteBreed(breed.name)}
          className="rounded-md p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
          aria-label="Delete breed"
          title="Delete breed"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>

      {expanded && (
        <div className="border-t border-slate-100 bg-slate-50 p-4">
          {breed.subBreeds.length === 0 ? (
            <p className="text-sm text-slate-400">No sub-breeds yet.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {breed.subBreeds.map((sub) => (
                <span
                  key={sub}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-sm capitalize text-slate-700"
                >
                  {sub}
                  <button
                    onClick={() => editSub(sub)}
                    className="text-slate-400 hover:text-indigo-600"
                    aria-label={`Rename sub-breed ${sub}`}
                    title="Rename"
                  >
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => onDeleteSubBreed(breed.name, sub)}
                    className="text-slate-400 hover:text-red-600"
                    aria-label={`Delete sub-breed ${sub}`}
                    title="Delete"
                  >
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </span>
              ))}
            </div>
          )}

          <form onSubmit={addSub} className="mt-3 flex gap-2">
            <input
              value={newSub}
              onChange={(e) => setNewSub(e.target.value)}
              placeholder="Add a sub-breed"
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              aria-label={`Add sub-breed to ${breed.name}`}
            />
            <button
              type="submit"
              disabled={!newSub.trim()}
              className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-900 disabled:opacity-50"
            >
              Add
            </button>
          </form>
        </div>
      )}
    </li>
  );
}
