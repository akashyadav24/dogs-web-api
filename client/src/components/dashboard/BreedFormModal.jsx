import { useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { FiPlus, FiTrash2, FiGitBranch, FiEdit3 } from 'react-icons/fi';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import IconButton from '../ui/IconButton';

const NAME_PATTERN = /^[a-zA-Z][a-zA-Z \-]*$/;

/**
 * Shared modal for creating and editing a breed. In "edit" mode it is pre-filled
 * and submits an update; in "create" mode it starts blank. Sub-breeds are a
 * dynamic input list powered by react-hook-form's useFieldArray.
 *
 * `onSubmit(name, subBreeds)` should return a truthy value on success so the
 * modal knows it can close.
 */
export default function BreedFormModal({ open, onClose, mode = 'create', breed, onSubmit }) {
  const isEdit = mode === 'edit';

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { name: '', subBreeds: [] },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'subBreeds' });

  // Reset the form whenever the modal opens (or the target breed changes).
  useEffect(() => {
    if (open) {
      reset({
        name: isEdit ? breed?.name ?? '' : '',
        subBreeds: isEdit ? (breed?.subBreeds ?? []).map((value) => ({ value })) : [],
      });
    }
  }, [open, isEdit, breed, reset]);

  const submit = handleSubmit(async (data) => {
    const subBreeds = data.subBreeds.map((s) => s.value.trim()).filter(Boolean);
    const ok = await onSubmit(data.name.trim(), subBreeds);
    if (ok) onClose();
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit Breed' : 'Add Breed'}
      description={isEdit ? 'Update the breed name and its sub-breeds.' : 'Create a new breed and optionally add sub-breeds.'}
      icon={isEdit ? FiEdit3 : FiGitBranch}
    >
      <form onSubmit={submit} className="space-y-5">
        {/* Breed name */}
        <div>
          <label htmlFor="breed-name" className="mb-1.5 block text-sm font-medium text-ink">
            Breed name
          </label>
          <input
            id="breed-name"
            autoFocus
            {...register('name', {
              required: 'Breed name is required',
              pattern: { value: NAME_PATTERN, message: 'Letters, spaces and hyphens only' },
            })}
            placeholder="e.g. Labrador"
            className="h-11 w-full rounded-xl border border-hairline bg-surface px-3.5 text-sm text-ink shadow-soft focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
          />
          {errors.name && <p className="mt-1.5 text-xs font-medium text-red-500">{errors.name.message}</p>}
        </div>

        {/* Sub-breeds */}
        <div>
          <span className="mb-1.5 block text-sm font-medium text-ink">Sub-breeds</span>
          <div className="max-h-[38vh] space-y-2 overflow-y-auto pr-1">
            {fields.length === 0 && (
              <p className="rounded-lg border border-dashed border-hairline px-3 py-3 text-center text-xs text-ink-muted">
                No sub-breeds yet. Add one below.
              </p>
            )}
            {fields.map((field, index) => (
              <div key={field.id} className="flex items-center gap-2">
                <input
                  {...register(`subBreeds.${index}.value`, {
                    pattern: { value: NAME_PATTERN, message: 'Invalid name' },
                  })}
                  placeholder={`Sub-breed ${index + 1}`}
                  className="h-10 flex-1 rounded-lg border border-hairline bg-surface px-3 text-sm text-ink shadow-soft focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
                />
                <IconButton icon={FiTrash2} label="Remove sub-breed" variant="danger" onClick={() => remove(index)} />
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => append({ value: '' })}
            className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-brand transition hover:text-brand-hover"
          >
            <FiPlus className="h-4 w-4" /> Add another sub-breed
          </button>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 border-t border-hairline pt-4">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting}>
            {isEdit ? 'Update Breed' : 'Create Breed'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
