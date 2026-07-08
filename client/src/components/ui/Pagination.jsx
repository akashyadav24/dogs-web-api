import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { cn } from '../../utils/cn';

/** Compact pager. Hidden entirely when there is only one page. */
export default function Pagination({ page, pageCount, onChange, className }) {
  if (pageCount <= 1) return null;

  const pages = Array.from({ length: pageCount }, (_, i) => i + 1);

  return (
    <nav className={cn('flex items-center justify-center gap-1', className)} aria-label="Pagination">
      <button
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink-soft transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
        aria-label="Previous page"
      >
        <FiChevronLeft className="h-4 w-4" />
      </button>
      {pages.map((p) => (
        <button
          key={p}
          onClick={() => onChange(p)}
          aria-current={p === page ? 'page' : undefined}
          className={cn(
            'inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-3 text-sm font-medium transition',
            p === page ? 'bg-brand text-white shadow-soft' : 'text-ink-soft hover:bg-slate-100'
          )}
        >
          {p}
        </button>
      ))}
      <button
        onClick={() => onChange(page + 1)}
        disabled={page === pageCount}
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink-soft transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
        aria-label="Next page"
      >
        <FiChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
