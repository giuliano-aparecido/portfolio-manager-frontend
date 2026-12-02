import FormField, { FieldInput } from '@/components/FormField'

export default function AmountField({
  id,
  currency,
  value,
  onChange,
}: {
  id: string
  currency: string
  value: string
  onChange: (value: string) => void
}) {
  return (
    <FormField id={id} label={`Amount (${currency})`}>
      <FieldInput id={id} type="number" step="any" min="0" value={value} onChange={onChange} required />
    </FormField>
  )
}
