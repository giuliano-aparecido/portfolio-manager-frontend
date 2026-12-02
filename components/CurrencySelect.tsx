import { currencyOptionsIncluding } from '@/lib/passive/currencyOptions'

export default function CurrencySelect({
  id,
  value,
  onChange,
}: {
  id: string
  value: string
  onChange: (currency: string) => void
}) {
  return (
    <select
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
    >
      {currencyOptionsIncluding(value).map((c) => (
        <option key={c} value={c}>
          {c}
        </option>
      ))}
    </select>
  )
}
