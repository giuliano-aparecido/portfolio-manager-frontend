'use client'

import type { FormEvent } from 'react'
import { apiFetch } from '@/lib/apiFetch'
import { toDateInput } from '@/lib/format'
import { useDraft } from '@/lib/useDraft'
import { useFormRequest } from '@/lib/useFormRequest'
import { DEFAULT_PASSIVE_CURRENCY, PASSIVE_TXN_TYPES } from '@/lib/passive/validation'
import AmountField from '@/components/AmountField'
import CurrencySelect from '@/components/CurrencySelect'
import FormActions from '@/components/FormActions'
import FormField, { FieldInput, OptionSelect } from '@/components/FormField'
import FormShell from '@/components/FormShell'
import NoteField from '@/components/NoteField'

export interface ExistingPassiveTransaction {
  id: number
  date: string
  type: string
  currency: string
  amountNative: number
  notes: string | null
}

interface TransactionDraft {
  type: string
  date: string
  currency: string
  amountNative: string
  notes: string
}

function initialTransactionDraft(existing?: ExistingPassiveTransaction): TransactionDraft {
  return {
    type: existing?.type || PASSIVE_TXN_TYPES[0],
    date: toDateInput(existing?.date ?? new Date().toISOString()),
    currency: existing?.currency || DEFAULT_PASSIVE_CURRENCY,
    amountNative: existing?.amountNative != null ? String(existing.amountNative) : '',
    notes: existing?.notes || '',
  }
}

function buildTransactionPayload({ type, date, currency, amountNative, notes }: TransactionDraft) {
  return { type, date, currency, amountNative: Number(amountNative), notes: notes || undefined }
}

function useTransactionSubmit(
  investmentId: number,
  existing: ExistingPassiveTransaction | undefined,
  draft: TransactionDraft,
  onSaved: () => void
) {
  const { error, isSaving, run } = useFormRequest()
  const collectionUrl = `/passive-investments/${investmentId}/transactions`
  const url = existing ? `${collectionUrl}/${existing.id}` : collectionUrl

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const request = () =>
      apiFetch(url, { method: existing ? 'PUT' : 'POST', body: JSON.stringify(buildTransactionPayload(draft)) })
    run('saving', request, 'Failed to save transaction', onSaved)
  }

  return { error, isSaving, handleSubmit }
}

function TransactionFields({
  draft,
  update,
}: {
  draft: TransactionDraft
  update: (patch: Partial<TransactionDraft>) => void
}) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
      <FormField id="passive-transaction-type" label="Type">
        <OptionSelect id="passive-transaction-type" value={draft.type} options={PASSIVE_TXN_TYPES} onChange={(type) => update({ type })} />
      </FormField>
      <FormField id="passive-transaction-date" label="Date">
        <FieldInput id="passive-transaction-date" type="date" value={draft.date} onChange={(date) => update({ date })} required />
      </FormField>
      <FormField id="passive-transaction-currency" label="Currency">
        <CurrencySelect id="passive-transaction-currency" value={draft.currency} onChange={(currency) => update({ currency })} />
      </FormField>
      <AmountField id="passive-transaction-amount" currency={draft.currency} value={draft.amountNative} onChange={(amountNative) => update({ amountNative })} />
    </div>
  )
}

export default function PassiveTransactionForm({
  investmentId,
  existing,
  onSaved,
  onCancel,
}: {
  investmentId: number
  existing?: ExistingPassiveTransaction
  onSaved: () => void
  onCancel: () => void
}) {
  const [draft, update] = useDraft(() => initialTransactionDraft(existing))
  const { error, isSaving, handleSubmit } = useTransactionSubmit(investmentId, existing, draft, onSaved)
  return (
    <FormShell title={existing ? 'Edit transaction' : 'Add transaction'} error={error} onSubmit={handleSubmit}>
      <TransactionFields draft={draft} update={update} />
      <NoteField id="passive-transaction-notes" value={draft.notes} onChange={(notes) => update({ notes })} />
      <FormActions submitLabel={existing ? 'Save changes' : 'Add transaction'} isSaving={isSaving} onCancel={onCancel} />
    </FormShell>
  )
}
