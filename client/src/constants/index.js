// Central place for option lists used by the toolbar dropdowns.

export const FILTER_OPTIONS = [
  { value: 'all', label: 'All breeds' },
  { value: 'with', label: 'With sub-breeds' },
  { value: 'without', label: 'Without sub-breeds' },
];

export const SORT_OPTIONS = [
  { value: 'name-asc', label: 'Name (A–Z)' },
  { value: 'name-desc', label: 'Name (Z–A)' },
  { value: 'subs-desc', label: 'Most sub-breeds' },
  { value: 'subs-asc', label: 'Fewest sub-breeds' },
  { value: 'updated-desc', label: 'Recently updated' },
];

export const PAGE_SIZE = 8;
