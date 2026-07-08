import { cn } from '../../utils/cn';

/** Circular avatar showing initials over a soft brand gradient. */
export default function Avatar({ name = 'User', className }) {
  const initials = name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div
      className={cn(
        'inline-flex h-9 w-9 select-none items-center justify-center rounded-full bg-gradient-to-br from-brand to-accent text-xs font-bold text-white shadow-soft',
        className
      )}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
}
