import { useEffect, useState } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiCheck, FiX, FiEdit3 } from 'react-icons/fi';
import Drawer from '../ui/Drawer';
import Button from '../ui/Button';
import IconButton from '../ui/IconButton';
import Badge from '../ui/Badge';
import { pluralize, relativeTime } from '../../utils/format';

const NAME_PATTERN = /^[a-zA-Z][a-zA-Z \-]*$/;

/**
 * Right-side drawer to view a breed and manage its sub-breeds. Edits are held
 * locally (add / rename / delete) and persisted together via "Save Changes",
 * so the user can review before committing. Renaming the breed itself opens the
 * edit modal via onEditBreed.
 */
export default function BreedDrawer({ open, breed, onClose, onSave, onEditBreed }) {
  const [subs, setSubs] = useState([]);
  const [newSub, setNewSub] = useState('');
  const [editing, setEditing] = useState({ index: -1, value: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open && breed) {
      setSubs(breed.subBreeds ?? []);
      setNewSub('');
      setEditing({ index: -1, value: '' });
      setError('');
    }
  }, [open, breed]);

  const dirty = breed ? JSON.stringify(subs) !== JSON.stringify(breed.subBreeds ?? []) : false;

  const validate = (value, ignoreIndex = -1) => {
    const v = value.trim().toLowerCase();
    if (!v) return 'Name is required';
    if (!NAME_PATTERN.test(value.trim())) return 'Letters, spaces and hyphens only';
    if (subs.some((s, i) => s === v && i !== ignoreIndex)) return 'That sub-breed already exists';
    return '';
  };

  const addSub = (e) => {
    e.preventDefault();
    const err = validate(newSub);
    if (err) return setError(err);
    setSubs((prev) => [...prev, newSub.trim().toLowerCase()].sort());
    setNewSub('');
    setError('');
  };

  const startEdit = (index) => setEditing({ index, value: subs[index] });

  const commitEdit = () => {
    const err = validate(editing.value, editing.index);
    if (err) return setError(err);
    setSubs((prev) => prev.map((s, i) => (i === editing.index ? editing.value.trim().toLowerCase() : s)).sort());
    setEditing({ index: -1, value: '' });
    setError('');
  };

  const removeSub = (index) => setSubs((prev) => prev.filter((_, i) => i !== index));

  const save = async () => {
    setSaving(true);
    const ok = await onSave(breed.name, subs);
    setSaving(false);
    if (ok) onClose();
  };

  if (!breed) return null;

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={breed.name}
      subtitle={`${pluralize(subs.length, 'sub-breed')} · updated ${relativeTime(breed.updatedAt)}`}
      footer={
        <div className="flex items-center justify-between gap-3">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save} loading={saving} disabled={!dirty} icon={FiCheck}>
            Save Changes
          </Button>
        </div>
      }
    >
      {/* Breed summary + edit */}
      <div className="mb-5 flex items-center justify-between rounded-xl border border-hairline bg-slate-50/60 p-4">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/10 text-base font-bold uppercase text-brand">
            {breed.name.slice(0, 2)}
          </span>
          <div>
            <p className="font-semibold capitalize text-ink">{breed.name}</p>
            <Badge tone="success" dot>
              Active
            </Badge>
          </div>
        </div>
        <Button variant="secondary" size="sm" icon={FiEdit3} onClick={() => onEditBreed(breed)}>
          Edit
        </Button>
      </div>

      <h4 className="mb-2 text-sm font-semibold text-ink">Sub-breeds</h4>

      {subs.length === 0 ? (
        <p className="rounded-lg border border-dashed border-hairline px-3 py-6 text-center text-sm text-ink-muted">
          No sub-breeds yet.
        </p>
      ) : (
        <ul className="space-y-2">
          {subs.map((sub, index) => (
            <li
              key={`${sub}-${index}`}
              className="flex items-center gap-2 rounded-lg border border-hairline bg-surface px-3 py-2 shadow-soft"
            >
              {editing.index === index ? (
                <>
                  <input
                    autoFocus
                    value={editing.value}
                    onChange={(e) => setEditing((prev) => ({ ...prev, value: e.target.value }))}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') commitEdit();
                      if (e.key === 'Escape') setEditing({ index: -1, value: '' });
                    }}
                    className="h-8 flex-1 rounded-md border border-brand/40 px-2 text-sm capitalize focus:outline-none focus:ring-2 focus:ring-brand/20"
                  />
                  <IconButton icon={FiCheck} label="Confirm rename" size="sm" onClick={commitEdit} />
                  <IconButton icon={FiX} label="Cancel rename" size="sm" onClick={() => setEditing({ index: -1, value: '' })} />
                </>
              ) : (
                <>
                  <span className="flex-1 text-sm capitalize text-ink">{sub}</span>
                  <IconButton icon={FiEdit2} label={`Rename ${sub}`} size="sm" onClick={() => startEdit(index)} />
                  <IconButton icon={FiTrash2} label={`Delete ${sub}`} size="sm" variant="danger" onClick={() => removeSub(index)} />
                </>
              )}
            </li>
          ))}
        </ul>
      )}

      {/* Add sub-breed */}
      <form onSubmit={addSub} className="mt-4 flex gap-2">
        <input
          value={newSub}
          onChange={(e) => {
            setNewSub(e.target.value);
            setError('');
          }}
          placeholder="Add a sub-breed"
          className="h-10 flex-1 rounded-lg border border-hairline bg-surface px-3 text-sm text-ink shadow-soft focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
        />
        <Button type="submit" variant="secondary" icon={FiPlus} disabled={!newSub.trim()}>
          Add
        </Button>
      </form>
      {error && <p className="mt-2 text-xs font-medium text-red-500">{error}</p>}
    </Drawer>
  );
}
