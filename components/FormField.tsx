import type { InputHTMLAttributes, ReactNode } from 'react'

const FIELD_CLASS = 'w-full border border-gray-300 rounded-md px-3 py-2 text-sm'

export default function FormField({
  id,
  label,
  className,
  children,
}: {
  id: string
  label: string
  className?: string
  children: ReactNode
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-xs font-medium text-gray-600 mb-1">
        {label}
      </label>
      {children}
    </div>
  )
}

type FieldInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> & {
  onChange: (value: string) => void
}

export function FieldInput({ onChange, ...inputProps }: FieldInputProps) {
  return <input {...inputProps} onChange={(e) => onChange(e.target.value)} className={FIELD_CLASS} />
}

export function OptionSelect({
  id,
  value,
  options,
  onChange,
}: {
  id: string
  value: string
  options: readonly string[]
  onChange: (value: string) => void
}) {
  return (
    <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={FIELD_CLASS}>
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  )
}
