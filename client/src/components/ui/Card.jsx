import { cn } from '../../utils/cn';

/** Surface container with a soft border + shadow. */
export default function Card({ className, children, ...props }) {
  return (
    <div
      className={cn('rounded-2xl border border-hairline bg-surface shadow-card', className)}
      {...props}
    >
      {children}
    </div>
  );
}
