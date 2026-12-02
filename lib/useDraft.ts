import { useState } from 'react'

export function useDraft<T>(createInitial: () => T) {
  const [draft, setDraft] = useState(createInitial)
  const update = (patch: Partial<T>) => setDraft((current) => ({ ...current, ...patch }))
  return [draft, update] as const
}
