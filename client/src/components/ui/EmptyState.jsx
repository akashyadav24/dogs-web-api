import { motion } from 'framer-motion';
import DogIllustration from './DogIllustration';
import Button from './Button';
import { FiPlus } from 'react-icons/fi';

/** Friendly empty state with an illustration and a primary call to action. */
export default function EmptyState({ title = 'No breeds found', description, actionLabel, onAction }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center px-6 py-16 text-center"
    >
      <div className="mb-5 flex h-24 w-24 items-center justify-center rounded-full bg-brand/5 text-brand">
        <DogIllustration className="h-16 w-16" />
      </div>
      <h3 className="text-cardtitle text-ink">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-sm text-ink-soft">{description}</p>}
      {actionLabel && onAction && (
        <Button icon={FiPlus} onClick={onAction} className="mt-6">
          {actionLabel}
        </Button>
      )}
    </motion.div>
  );
}
