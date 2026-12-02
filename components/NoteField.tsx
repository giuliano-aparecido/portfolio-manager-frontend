import FormField, { FieldInput } from '@/components/FormField'

export default function NoteField({
  id,
  value,
  onChange,
}: {
  id: string
  value: string
  onChange: (value: string) => void
}) {
  return (
    <FormField id={id} label="Note (optional)" className="mb-4">
      <FieldInput id={id} type="text" value={value} onChange={onChange} />
    </FormField>
  )
}
