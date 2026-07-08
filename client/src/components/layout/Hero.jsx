import { motion } from 'framer-motion';
import { FiPlus } from 'react-icons/fi';
import Button from '../ui/Button';

/** Page hero: heading + subtitle, and the primary "Add Breed" CTA. */
export default function Hero({ onAddBreed }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between"
    >
      <div>
        <h1 className="text-hero text-ink">Dogs Management</h1>
        <p className="mt-2 max-w-xl text-base text-ink-soft">
          Manage dog breeds and sub-breeds with a clean, intuitive interface.
        </p>
      </div>
      <Button size="lg" icon={FiPlus} onClick={onAddBreed} className="hidden shrink-0 sm:inline-flex">
        Add Breed
      </Button>
    </motion.section>
  );
}
