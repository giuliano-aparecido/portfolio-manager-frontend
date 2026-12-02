function DeleteButton({
  label,
  isDeleting,
  isBusy,
  onClick,
}: {
  label: string
  isDeleting: boolean
  isBusy: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isBusy}
      className="ml-auto px-4 py-2 border border-red-300 text-red-700 rounded-md text-sm disabled:opacity-50"
    >
      {isDeleting ? 'Deleting…' : label}
    </button>
  )
}

export default function FormActions({
  submitLabel,
  deleteLabel,
  isSaving,
  isDeleting = false,
  onCancel,
  onDelete,
}: {
  submitLabel: string
  deleteLabel?: string
  isSaving: boolean
  isDeleting?: boolean
  onCancel: () => void
  onDelete?: () => void
}) {
  const isBusy = isSaving || isDeleting
  return (
    <div className="flex gap-2">
      <button type="submit" disabled={isBusy} className="px-4 py-2 bg-gray-900 text-white rounded-md text-sm disabled:opacity-50">
        {isSaving ? 'Saving…' : submitLabel}
      </button>
      <button type="button" onClick={onCancel} className="px-4 py-2 border border-gray-300 rounded-md text-sm text-gray-700">
        Cancel
      </button>
      {onDelete && <DeleteButton label={deleteLabel ?? 'Delete'} isDeleting={isDeleting} isBusy={isBusy} onClick={onDelete} />}
    </div>
  )
}
