import { cn } from '../../utils/cn';

/** Shimmering placeholder block. Compose these to build loading states. */
export default function Skeleton({ className }) {
  return <div className={cn('skeleton', className)} />;
}
