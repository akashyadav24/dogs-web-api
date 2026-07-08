/**
 * Tiny classNames helper — joins truthy class strings.
 * Keeps JSX readable without pulling in a dependency.
 */
export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}
