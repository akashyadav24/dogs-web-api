import { Fragment, useState } from 'react';
import { Dialog, DialogPanel, DialogTitle, Transition, TransitionChild } from '@headlessui/react';
import { FiAlertTriangle } from 'react-icons/fi';
import Button from '../ui/Button';

/** Destructive-action confirmation modal with a prominent warning. */
export default function DeleteBreedDialog({ open, breed, onClose, onConfirm }) {
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    setBusy(true);
    await onConfirm(breed);
    setBusy(false);
    onClose();
  };

  return (
    <Transition show={open} as={Fragment}>
      <Dialog onClose={busy ? () => {} : onClose} className="relative z-[55]">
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
            <DialogPanel className="w-full max-w-md rounded-2xl border border-hairline bg-surface p-6 text-center shadow-elevated">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
                <FiAlertTriangle className="h-7 w-7" />
              </div>
              <DialogTitle className="mt-4 text-cardtitle text-ink">Delete Breed?</DialogTitle>
              <p className="mt-2 text-sm text-ink-soft">
                You are about to delete{' '}
                <span className="font-semibold capitalize text-ink">“{breed?.name}”</span>
                {breed?.subBreeds?.length ? ` and its ${breed.subBreeds.length} sub-breed(s)` : ''}. This action cannot be
                undone.
              </p>
              <div className="mt-6 flex justify-center gap-3">
                <Button variant="secondary" onClick={onClose} disabled={busy} className="flex-1">
                  Cancel
                </Button>
                <Button variant="danger" onClick={confirm} loading={busy} className="flex-1">
                  Delete
                </Button>
              </div>
            </DialogPanel>
          </TransitionChild>
        </div>
      </Dialog>
    </Transition>
  );
}
