import { motion } from 'framer-motion';
import Card from '../ui/Card';
import { cn } from '../../utils/cn';

const TONES = {
  brand: 'bg-brand/10 text-brand',
  accent: 'bg-teal-50 text-teal-600',
  amber: 'bg-amber-50 text-amber-600',
  success: 'bg-green-50 text-green-600',
};

/**
 * Animated statistic card. Fades/slides up on mount (staggered by `index`)
 * and lifts slightly on hover.
 */
export default function StatCard({ icon: Icon, label, value, hint, tone = 'brand', index = 0, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.07, ease: 'easeOut' }}
      whileHover={{ y: -4 }}
    >
      <Card className="p-5 transition-shadow hover:shadow-elevated">
        <div className="flex items-start justify-between">
          <span className={cn('flex h-11 w-11 items-center justify-center rounded-xl', TONES[tone])}>
            <Icon className="h-5 w-5" />
          </span>
          {children}
        </div>
        <p className="mt-4 text-sm font-medium text-ink-soft">{label}</p>
        <p className="mt-1 text-[28px] font-bold leading-none tracking-tight text-ink">{value}</p>
        {hint && <p className="mt-1.5 text-xs text-ink-muted">{hint}</p>}
      </Card>
    </motion.div>
  );
}
