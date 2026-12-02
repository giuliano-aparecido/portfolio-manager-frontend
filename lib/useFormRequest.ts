import { useState } from 'react'
import { runApiAction } from '@/lib/apiAction'

type PendingAction = 'saving' | 'deleting'

export function useFormRequest() {
  const [error, setError] = useState('')
  const [pending, setPending] = useState<PendingAction | null>(null)

  async function run(
    action: PendingAction,
    request: () => Promise<Response>,
    fallbackErrorMessage: string,
    onSuccess: () => void
  ) {
    setError('')
    setPending(action)
    const ok = await runApiAction(request, { onError: setError, fallbackErrorMessage })
    if (ok) onSuccess()
    else setPending(null)
  }

  return { error, isSaving: pending === 'saving', isDeleting: pending === 'deleting', run }
}
