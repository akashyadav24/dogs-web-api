/** Capitalise the first letter of a word. */
export function titleCase(value = '') {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/** Pluralise a noun based on count, e.g. pluralize(1, 'breed') -> "1 breed". */
export function pluralize(count, noun, suffix = 's') {
  return `${count} ${noun}${count === 1 ? '' : suffix}`;
}

/**
 * Human-friendly relative time, e.g. "just now", "3m ago", "2d ago".
 * Falls back to a locale date string for anything older than a week.
 */
export function relativeTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime()) || date.getFullYear() < 2000) return '—';

  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 45) return 'just now';

  const units = [
    ['y', 31536000],
    ['mo', 2592000],
    ['w', 604800],
    ['d', 86400],
    ['h', 3600],
    ['m', 60],
  ];
  for (const [label, secondsPerUnit] of units) {
    const value = Math.floor(seconds / secondsPerUnit);
    if (value >= 1) {
      if (label === 'w' || label === 'mo' || label === 'y') {
        return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
      }
      return `${value}${label} ago`;
    }
  }
  return 'just now';
}
