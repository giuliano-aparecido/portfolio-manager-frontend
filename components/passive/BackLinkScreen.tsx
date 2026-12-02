import type { ReactNode } from 'react'
import Link from 'next/link'

export default function BackLinkScreen({ children }: { children: ReactNode }) {
  return (
    <div className="max-w-6xl mx-auto p-6">
      <Link href="/passive" className="text-sm text-blue-600">
        ← Back
      </Link>
      {children}
    </div>
  )
}
