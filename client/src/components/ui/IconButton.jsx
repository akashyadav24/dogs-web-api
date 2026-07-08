import { forwardRef } from 'react';
import { cn } from '../../utils/cn';

/**
 * Square icon-only button with an accessible label. Used for row actions,
 * toolbar controls and menu triggers.
 */
const IconButton = forwardRef(function IconButton(
  { icon: Icon, label, size = 'md', variant = 'ghost', className, ...props },
  ref
) {
  const sizes = { sm: 'h-8 w-8', md: 'h-9 w-9', lg: 'h-10 w-10' };
  const variants = {
    ghost: 'text-ink-soft hover:bg-slate-100 hover:text-ink',
    danger: 'text-ink-soft hover:bg-red-50 hover:text-red-600',
    surface: 'border border-hairline bg-surface text-ink-soft shadow-soft hover:bg-slate-50 hover:text-ink',
  };
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex items-center justify-center rounded-lg transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas',
        sizes[size],
        variants[variant],
        className
      )}
      {...props}
    >
      <Icon className="h-[1.1rem] w-[1.1rem]" />
    </button>
  );
});

export default IconButton;
