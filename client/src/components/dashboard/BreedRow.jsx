import { FiEye, FiEdit2, FiTrash2, FiMoreVertical } from 'react-icons/fi';
import Chip from '../ui/Chip';
import Badge from '../ui/Badge';
import IconButton from '../ui/IconButton';
import { ActionMenu } from '../ui/Dropdown';
import { relativeTime, pluralize } from '../../utils/format';

const MAX_VISIBLE_SUBS = 3;

/** A single breed row in the desktop table. */
export default function BreedRow({ breed, onView, onEdit, onDelete }) {
  const subs = breed.subBreeds ?? [];
  const visible = subs.slice(0, MAX_VISIBLE_SUBS);
  const extra = subs.length - visible.length;

  return (
    <tr className="group transition-colors hover:bg-slate-50/70">
      {/* Breed */}
      <td className="whitespace-nowrap px-5 py-3.5">
        <button onClick={onView} className="flex items-center gap-3 text-left">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand/10 text-sm font-bold uppercase text-brand">
            {breed.name.slice(0, 2)}
          </span>
          <span>
            <span className="block font-semibold capitalize text-ink group-hover:text-brand">{breed.name}</span>
            <span className="block text-xs text-ink-muted">{pluralize(subs.length, 'sub-breed')}</span>
          </span>
        </button>
      </td>

      {/* Sub Breeds */}
      <td className="px-5 py-3.5">
        {subs.length === 0 ? (
          <span className="text-sm text-ink-muted">—</span>
        ) : (
          <div className="flex flex-wrap items-center gap-1.5">
            {visible.map((s) => (
              <Chip key={s} label={s} />
            ))}
            {extra > 0 && (
              <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-ink-soft">+{extra}</span>
            )}
          </div>
        )}
      </td>

      {/* Last Updated */}
      <td className="whitespace-nowrap px-5 py-3.5 text-sm text-ink-soft">{relativeTime(breed.updatedAt)}</td>

      {/* Status */}
      <td className="whitespace-nowrap px-5 py-3.5">
        <Badge tone="success" dot>
          Active
        </Badge>
      </td>

      {/* Actions */}
      <td className="whitespace-nowrap px-5 py-3.5">
        <div className="flex items-center justify-end gap-1">
          <IconButton icon={FiEye} label="View breed" onClick={onView} />
          <IconButton icon={FiEdit2} label="Edit breed" onClick={onEdit} className="hidden sm:inline-flex" />
          <ActionMenu
            trigger={<IconButton icon={FiMoreVertical} label="More actions" />}
            items={[
              { label: 'View', icon: FiEye, onClick: onView },
              { label: 'Edit', icon: FiEdit2, onClick: onEdit },
              { label: 'Delete', icon: FiTrash2, onClick: onDelete, danger: true },
            ]}
          />
        </div>
      </td>
    </tr>
  );
}
