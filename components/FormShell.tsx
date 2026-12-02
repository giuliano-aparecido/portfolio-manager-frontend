import type { FormEvent, ReactNode } from 'react'

export default function FormShell({
  title,
  error,
  onSubmit,
  children,
}: {
  title: string
  error: string
  onSubmit: (e: FormEvent) => void
  children: ReactNode
}) {
  return (
    <form onSubmit={onSubmit} className="bg-white rounded-lg shadow p-6 mb-8">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">{title}</h2>
      {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md text-red-800 text-sm">{error}</div>}
      {children}
    </form>
  )
}
