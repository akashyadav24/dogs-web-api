import { forwardRef } from 'react';
import { cn } from '../../utils/cn';

const VARIANTS = {
  primary: 'bg-brand text-white shadow-soft hover:bg-brand-hover active:bg-brand-hover',
  secondary: 'bg-surface text-ink border border-hairline shadow-soft hover:bg-slate-50',
  ghost: 'text-ink-soft hover:bg-slate-100 hover:text-ink',
  danger: 'bg-red-500 text-white shadow-soft hover:bg-red-600',
  subtle: 'bg-slate-100 text-ink hover:bg-slate-200',
};

const SIZES = {
  sm: 'h-9 px-3 text-sm gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-12 px-6 text-base gap-2',
};

/**
 * Primary button primitive. Supports variants, sizes, an optional leading icon,
 * and a loading state that disables interaction and shows a spinner.
 */
const Button = forwardRef(function Button(
  { variant = 'primary', size = 'md', icon: Icon, loading = false, className, children, disabled, ...props },
  ref
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center rounded-lg font-semibold transition-colors duration-150',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas',
        'disabled:cursor-not-allowed disabled:opacity-60',
        VARIANTS[variant],
        SIZES[size],
        className
      )}
      {...props}
    >
      {loading ? (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : (
        Icon && <Icon className="h-[1.15em] w-[1.15em]" />
      )}
      {children}
    </button>
  );
});

export default Button;
