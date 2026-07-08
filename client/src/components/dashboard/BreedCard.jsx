import { motion } from 'framer-motion';
import { FiEye, FiEdit2, FiTrash2, FiMoreVertical } from 'react-icons/fi';
import Card from '../ui/Card';
import Chip from '../ui/Chip';
import Badge from '../ui/Badge';
import IconButton from '../ui/IconButton';
import { ActionMenu } from '../ui/Dropdown';
import { relativeTime, pluralize } from '../../utils/format';

/** Mobile/tablet card representation of a breed (replaces the table row). */
export default function BreedCard({ breed, onView, onEdit, onDelete, index = 0 }) {
  const subs = breed.subBreeds ?? [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: Math.min(index * 0.03, 0.2) }}
    >
      <Card className="p-4">
        <div className="flex items-start justify-between gap-3">
          <button onClick={onView} className="flex items-center gap-3 text-left">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/10 text-sm font-bold uppercase text-brand">
              {breed.name.slice(0, 2)}
            </span>
            <span>
              <span className="block font-semibold capitalize text-ink">{breed.name}</span>
              <span className="block text-xs text-ink-muted">{pluralize(subs.length, 'sub-breed')}</span>
            </span>
          </button>
          <ActionMenu
            trigger={<IconButton icon={FiMoreVertical} label="More actions" />}
            items={[
              { label: 'View', icon: FiEye, onClick: onView },
              { label: 'Edit', icon: FiEdit2, onClick: onEdit },
              { label: 'Delete', icon: FiTrash2, onClick: onDelete, danger: true },
            ]}
          />
        </div>

        {subs.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {subs.slice(0, 6).map((s) => (
              <Chip key={s} label={s} />
            ))}
            {subs.length > 6 && (
              <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-ink-soft">
                +{subs.length - 6}
              </span>
            )}
          </div>
        )}

        <div className="mt-4 flex items-center justify-between border-t border-hairline pt-3">
          <Badge tone="success" dot>
            Active
          </Badge>
          <span className="text-xs text-ink-muted">Updated {relativeTime(breed.updatedAt)}</span>
        </div>
      </Card>
    </motion.div>
  );
}
