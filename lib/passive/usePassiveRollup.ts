import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { apiFetch } from '@/lib/apiFetch'
import { runApiAction } from '@/lib/apiAction'
import { useAuthGatedEffect } from '@/lib/useAuthGatedEffect'
import { useAddOrEdit } from '@/lib/useAddOrEdit'
import type { PassiveInvestmentRollupRow, PassiveRollup } from './types'

async function fetchRollup(forceRefresh: boolean): Promise<PassiveRollup> {
  const res = await apiFetch(`/passive-rollup${forceRefresh ? '?refresh=true' : ''}`)
  const body = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(body.error || `Request failed: ${res.status}`)
  }
  return body
}

function useLoadedRollup() {
  const { status } = useSession()
  const [data, setData] = useState<PassiveRollup | null>(null)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useAuthGatedEffect(status, () => load(false))

  async function load(forceRefresh: boolean) {
    setIsLoading(true)
    setError('')
    try {
      setData(await fetchRollup(forceRefresh))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load passive investments')
    } finally {
      setIsLoading(false)
    }
  }

  return { data, error, isLoading, load }
}

export function usePassiveRollup() {
  const { data, error, isLoading, load } = useLoadedRollup()

  async function deleteRow(row: PassiveInvestmentRollupRow) {
    if (!confirm(`Delete "${row.name}" and all of its transactions? This cannot be undone.`)) return
    const ok = await runApiAction(() => apiFetch(`/passive-investments/${row.id}`, { method: 'DELETE' }), {
      onError: alert,
      fallbackErrorMessage: 'Failed to delete passive investment',
    })
    if (ok) load(false)
  }

  return { data, error, isLoading, load, deleteRow }
}

export function useRollupForms(reload: () => void) {
  const forms = useAddOrEdit<PassiveInvestmentRollupRow>()

  function handleSaved() {
    forms.addForm.close()
    forms.closeEditing()
    reload()
  }

  return { ...forms, handleSaved }
}

export type RollupForms = ReturnType<typeof useRollupForms>
