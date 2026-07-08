import { motion } from 'framer-motion';
import { FiAlertOctagon, FiRefreshCw } from 'react-icons/fi';
import Button from './Button';

/** Centered error state with a retry action. */
export default function ErrorState({ title = 'Something went wrong', description, onRetry }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center px-6 py-16 text-center"
    >
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500">
        <FiAlertOctagon className="h-8 w-8" />
      </div>
      <h3 className="text-cardtitle text-ink">{title}</h3>
      {description && <p className="mt-1.5 max-w-md text-sm text-ink-soft">{description}</p>}
      {onRetry && (
        <Button variant="secondary" icon={FiRefreshCw} onClick={onRetry} className="mt-6">
          Try again
        </Button>
      )}
    </motion.div>
  );
}
