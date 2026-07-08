import { Fragment } from 'react';
import { Dialog, DialogPanel, DialogTitle, Transition, TransitionChild } from '@headlessui/react';
import { FiX } from 'react-icons/fi';
import IconButton from './IconButton';

/**
 * Right-side sliding drawer. Same Headless UI Dialog accessibility as Modal,
 * animated as a slide-in panel via Transition. `footer` pins actions to the
 * bottom.
 */
export default function Drawer({ open, onClose, title, subtitle, children, footer, width = 'max-w-[420px]' }) {
  return (
    <Transition show={open} as={Fragment}>
      <Dialog onClose={onClose} className="relative z-50">
        <TransitionChild
          as={Fragment}
          enter="ease-out duration-200"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-ink/40 backdrop-blur-sm" aria-hidden="true" />
        </TransitionChild>

        <div className="fixed inset-y-0 right-0 flex max-w-full pl-10">
          <TransitionChild
            as={Fragment}
            enter="transform transition ease-out duration-300"
            enterFrom="translate-x-full"
            enterTo="translate-x-0"
            leave="transform transition ease-in duration-200"
            leaveFrom="translate-x-0"
            leaveTo="translate-x-full"
          >
            <DialogPanel className={`flex h-full w-screen ${width} flex-col bg-surface shadow-elevated`}>
              <div className="flex items-start justify-between gap-3 border-b border-hairline p-5">
                <div className="min-w-0">
                  <DialogTitle className="truncate text-cardtitle capitalize text-ink">{title}</DialogTitle>
                  {subtitle && <p className="mt-1 text-sm text-ink-soft">{subtitle}</p>}
                </div>
                <IconButton icon={FiX} label="Close drawer" onClick={onClose} />
              </div>

              <div className="flex-1 overflow-y-auto p-5">{children}</div>

              {footer && <div className="border-t border-hairline bg-slate-50/60 p-4">{footer}</div>}
            </DialogPanel>
          </TransitionChild>
        </div>
      </Dialog>
    </Transition>
  );
}
