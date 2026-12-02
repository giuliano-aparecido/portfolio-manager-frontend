import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { apiFetch } from '@/lib/apiFetch'
import { runApiAction } from '@/lib/apiAction'
import { useAuthGatedEffect } from '@/lib/useAuthGatedEffect'
import { toDateInput } from '@/lib/format'
import type { PassiveInvestmentDetail, PassiveTransactionRow } from './types'

async function fetchInvestmentDetail(id: number): Promise<PassiveInvestmentDetail> {
  const res = await apiFetch(`/passive-investments/${id}`)
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error || `Request failed: ${res.status}`)
  }
  return res.json()
}

function useLoadedInvestment(id: number) {
  const { status } = useSession()
  const [data, setData] = useState<PassiveInvestmentDetail | null>(null)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useAuthGatedEffect(status, load, [id])

  async function load() {
    setIsLoading(true)
    setError('')
    try {
      setData(await fetchInvestmentDetail(id))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load passive investment')
    } finally {
      setIsLoading(false)
    }
  }

  return { data, error, isLoading, reload: load }
}

async function deleteThenReload(path: string, fallbackErrorMessage: string, reload: () => void) {
  const ok = await runApiAction(() => apiFetch(path, { method: 'DELETE' }), { onError: alert, fallbackErrorMessage })
  if (ok) reload()
}

export function useInvestmentDetail(id: number) {
  const { data, error, isLoading, reload } = useLoadedInvestment(id)

  async function deleteTransaction(txn: PassiveTransactionRow) {
    if (!confirm(`Delete this ${txn.type} transaction from ${toDateInput(txn.date)}?`)) return
    await deleteThenReload(`/passive-investments/${id}/transactions/${txn.id}`, 'Failed to delete transaction', reload)
  }

  async function deleteRecurringDeposit() {
    if (!confirm('Delete this recurring deposit rule? Already-generated deposits will remain in the ledger.')) return
    await deleteThenReload(`/passive-investments/${id}/recurring-deposit`, 'Failed to delete recurring deposit', reload)
  }

  return { data, error, isLoading, reload, deleteTransaction, deleteRecurringDeposit }
}
