import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react';
import { FiChevronDown, FiCheck } from 'react-icons/fi';
import { cn } from '../../utils/cn';

/**
 * Accessible select-style dropdown built on Headless UI Menu (keyboard nav,
 * focus management, ARIA handled for us). Used for the Filter and Sort controls.
 */
export function SelectMenu({ label, icon: Icon, value, options, onChange, align = 'left' }) {
  const current = options.find((o) => o.value === value);

  return (
    <Menu as="div" className="relative">
      <MenuButton className="inline-flex h-11 items-center gap-2 rounded-xl border border-hairline bg-surface px-3.5 text-sm font-medium text-ink shadow-soft transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/40">
        {Icon && <Icon className="h-4 w-4 text-ink-muted" />}
        <span className="hidden text-ink-soft sm:inline">{label}:</span>
        <span className="max-w-[9rem] truncate">{current?.label ?? 'Select'}</span>
        <FiChevronDown className="h-4 w-4 text-ink-muted" />
      </MenuButton>
      <MenuItems
        anchor={{ to: align === 'right' ? 'bottom end' : 'bottom start', gap: 8 }}
        className="z-50 w-56 origin-top rounded-xl border border-hairline bg-surface p-1.5 shadow-elevated focus:outline-none"
      >
        {options.map((option) => (
          <MenuItem key={option.value}>
            {({ focus }) => (
              <button
                onClick={() => onChange(option.value)}
                className={cn(
                  'flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition',
                  focus ? 'bg-slate-100 text-ink' : 'text-ink-soft'
                )}
              >
                {option.label}
                {option.value === value && <FiCheck className="h-4 w-4 text-brand" />}
              </button>
            )}
          </MenuItem>
        ))}
      </MenuItems>
    </Menu>
  );
}

/**
 * Generic action menu (three-dot). `items` is an array of
 * { label, icon, onClick, danger? }.
 */
export function ActionMenu({ trigger, items, align = 'right' }) {
  return (
    <Menu as="div" className="relative">
      <MenuButton as="div">{trigger}</MenuButton>
      <MenuItems
        anchor={{ to: align === 'right' ? 'bottom end' : 'bottom start', gap: 8 }}
        className="z-50 w-44 origin-top rounded-xl border border-hairline bg-surface p-1.5 shadow-elevated focus:outline-none"
      >
        {items.map((item) => (
          <MenuItem key={item.label}>
            {({ focus }) => (
              <button
                onClick={item.onClick}
                className={cn(
                  'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition',
                  item.danger
                    ? focus
                      ? 'bg-red-50 text-red-600'
                      : 'text-red-600'
                    : focus
                      ? 'bg-slate-100 text-ink'
                      : 'text-ink-soft'
                )}
              >
                {item.icon && <item.icon className="h-4 w-4" />}
                {item.label}
              </button>
            )}
          </MenuItem>
        ))}
      </MenuItems>
    </Menu>
  );
}
