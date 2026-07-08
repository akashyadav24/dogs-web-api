import { FiX, FiEdit2 } from 'react-icons/fi';
import { cn } from '../../utils/cn';

/**
 * Removable/renamable chip used to display a sub-breed. Optional onEdit / onRemove
 * render inline icon actions.
 */
export default function Chip({ label, onEdit, onRemove, className }) {
  return (
    <span
      className={cn(
        'group inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface px-3 py-1 text-sm capitalize text-ink shadow-soft',
        className
      )}
    >
      {label}
      {onEdit && (
        <button
          type="button"
          onClick={onEdit}
          className="text-ink-muted transition hover:text-brand"
          aria-label={`Rename ${label}`}
          title="Rename"
        >
          <FiEdit2 className="h-3.5 w-3.5" />
        </button>
      )}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="text-ink-muted transition hover:text-red-500"
          aria-label={`Remove ${label}`}
          title="Remove"
        >
          <FiX className="h-3.5 w-3.5" />
        </button>
      )}
    </span>
  );
}
