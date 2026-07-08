import { FiChevronRight } from 'react-icons/fi';
import { Fragment } from 'react';

/** Simple breadcrumb trail. `items` is an array of { label, href? }. */
export default function Breadcrumb({ items }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex items-center gap-1.5 text-sm text-ink-muted">
        {items.map((item, i) => (
          <Fragment key={item.label}>
            {i > 0 && <FiChevronRight className="h-3.5 w-3.5" />}
            <li className={i === items.length - 1 ? 'font-medium text-ink-soft' : ''}>{item.label}</li>
          </Fragment>
        ))}
      </ol>
    </nav>
  );
}
