import { Fragment } from 'react';
import { Dialog, DialogPanel, DialogTitle, Transition, TransitionChild } from '@headlessui/react';
import { FiX } from 'react-icons/fi';
import IconButton from './IconButton';

/**
 * Centered modal dialog. Headless UI's Dialog provides focus trapping, ESC-to-
 * close and outside-click-to-close; its Transition handles the backdrop fade and
 * panel zoom (enter/leave), keeping the panel mounted until the leave completes.
 */
export default function Modal({ open, onClose, title, description, icon: Icon, children, maxWidth = 'max-w-lg' }) {
  return (
    <Transition show={open} as={Fragment}>
      <Dialog onClose={onClose} className="relative z-50">
        <TransitionChild
          as={Fragment}
          enter="ease-out duration-200"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-150"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-ink/40 backdrop-blur-sm" aria-hidden="true" />
        </TransitionChild>

        <div className="fixed inset-0 flex items-center justify-center p-4">
          <TransitionChild
            as={Fragment}
            enter="ease-out duration-200"
            enterFrom="opacity-0 scale-95 translate-y-3"
            enterTo="opacity-100 scale-100 translate-y-0"
            leave="ease-in duration-150"
            leaveFrom="opacity-100 scale-100"
            leaveTo="opacity-0 scale-95"
          >
            <DialogPanel
              className={`flex max-h-[85vh] w-full ${maxWidth} flex-col overflow-hidden rounded-2xl border border-hairline bg-surface shadow-elevated`}
            >
              <div className="flex shrink-0 items-start gap-4 border-b border-hairline p-5">
                {Icon && (
                  <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
                    <Icon className="h-5 w-5" />
                  </span>
                )}
                <div className="flex-1">
                  <DialogTitle className="text-cardtitle text-ink">{title}</DialogTitle>
                  {description && <p className="mt-1 text-sm text-ink-soft">{description}</p>}
                </div>
                <IconButton icon={FiX} label="Close" onClick={onClose} />
              </div>
              <div className="flex-1 overflow-y-auto p-5">{children}</div>
            </DialogPanel>
          </TransitionChild>
        </div>
      </Dialog>
    </Transition>
  );
}
