import { cn } from '../../utils/cn';

const TONES = {
  neutral: 'bg-slate-100 text-ink-soft',
  brand: 'bg-brand/10 text-brand',
  success: 'bg-green-50 text-green-700',
  warning: 'bg-amber-50 text-amber-700',
  danger: 'bg-red-50 text-red-600',
  accent: 'bg-teal-50 text-teal-700',
};

/** Small status pill. `dot` renders a leading status dot. */
export default function Badge({ tone = 'neutral', dot = false, className, children }) {
  const dotColor = {
    neutral: 'bg-ink-muted',
    brand: 'bg-brand',
    success: 'bg-green-500',
    warning: 'bg-amber-500',
    danger: 'bg-red-500',
    accent: 'bg-teal-500',
  }[tone];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold',
        TONES[tone],
        className
      )}
    >
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full', dotColor)} />}
      {children}
    </span>
  );
}
