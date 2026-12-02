'use client'

import type { FormEvent } from 'react'
import { apiFetch } from '@/lib/apiFetch'
import { toDateInput } from '@/lib/format'
import { useDraft } from '@/lib/useDraft'
import { useFormRequest } from '@/lib/useFormRequest'
import { DEFAULT_PASSIVE_CURRENCY, RECURRING_FREQUENCIES } from '@/lib/passive/validation'
import AmountField from '@/components/AmountField'
import CurrencySelect from '@/components/CurrencySelect'
import FormActions from '@/components/FormActions'
import FormField, { FieldInput, OptionSelect } from '@/components/FormField'
import FormShell from '@/components/FormShell'
import NoteField from '@/components/NoteField'

export interface ExistingRecurringDeposit {
  id: number
  currency: string
  amountNative: number
  startDate: string
  frequency: string
  endDate: string | null
  notes: string | null
}

interface RecurringDepositDraft {
  currency: string
  amountNative: string
  startDate: string
  frequency: string
  endDate: string
  notes: string
}

const DELETE_CONFIRMATION = 'Delete this recurring deposit rule? Already-generated deposits will remain in the ledger.'

function initialRecurringDepositDraft(existing?: ExistingRecurringDeposit): RecurringDepositDraft {
  return {
    currency: existing?.currency || DEFAULT_PASSIVE_CURRENCY,
    amountNative: existing?.amountNative != null ? String(existing.amountNative) : '',
    startDate: toDateInput(existing?.startDate ?? new Date().toISOString()),
    frequency: existing?.frequency || RECURRING_FREQUENCIES[0],
    endDate: existing?.endDate ? toDateInput(existing.endDate) : '',
    notes: existing?.notes || '',
  }
}

function buildRecurringDepositPayload({ currency, amountNative, frequency, startDate, endDate, notes }: RecurringDepositDraft) {
  return {
    currency,
    amountNative: Number(amountNative),
    frequency,
    startDate,
    endDate: endDate || undefined,
    notes: notes || undefined,
  }
}

function useRecurringDepositActions(
  investmentId: number,
  isEdit: boolean,
  draft: RecurringDepositDraft,
  onSaved: () => void
) {
  const { error, isSaving, isDeleting, run } = useFormRequest()
  const url = `/passive-investments/${investmentId}/recurring-deposit`

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const body = JSON.stringify(buildRecurringDepositPayload(draft))
    run('saving', () => apiFetch(url, { method: isEdit ? 'PUT' : 'POST', body }), 'Failed to save recurring deposit', onSaved)
  }

  function handleDelete() {
    if (!confirm(DELETE_CONFIRMATION)) return
    run('deleting', () => apiFetch(url, { method: 'DELETE' }), 'Failed to delete recurring deposit', onSaved)
  }

  return { error, isSaving, isDeleting, handleSubmit, handleDelete }
}

function ScheduleFields({
  draft,
  isEdit,
  update,
}: {
  draft: RecurringDepositDraft
  isEdit: boolean
  update: (patch: Partial<RecurringDepositDraft>) => void
}) {
  return (
    <>
      <FormField id="recurring-deposit-start-date" label="Start date">
        <FieldInput id="recurring-deposit-start-date" type="date" value={draft.startDate} onChange={(startDate) => update({ startDate })} required />
        {isEdit && (
          <p className="text-xs text-gray-500 mt-1">
            Changing the start date to an earlier date won&apos;t backfill deposits already passed.
          </p>
        )}
      </FormField>
      <FormField id="recurring-deposit-frequency" label="Frequency">
        <OptionSelect id="recurring-deposit-frequency" value={draft.frequency} options={RECURRING_FREQUENCIES} onChange={(frequency) => update({ frequency })} />
      </FormField>
      <FormField id="recurring-deposit-end-date" label="End date (optional)">
        <FieldInput id="recurring-deposit-end-date" type="date" value={draft.endDate} onChange={(endDate) => update({ endDate })} />
      </FormField>
    </>
  )
}

function RecurringDepositFields({
  draft,
  isEdit,
  update,
}: {
  draft: RecurringDepositDraft
  isEdit: boolean
  update: (patch: Partial<RecurringDepositDraft>) => void
}) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
      <FormField id="recurring-deposit-currency" label="Currency">
        <CurrencySelect id="recurring-deposit-currency" value={draft.currency} onChange={(currency) => update({ currency })} />
      </FormField>
      <AmountField id="recurring-deposit-amount" currency={draft.currency} value={draft.amountNative} onChange={(amountNative) => update({ amountNative })} />
      <ScheduleFields draft={draft} isEdit={isEdit} update={update} />
    </div>
  )
}

export default function RecurringDepositForm({
  investmentId,
  existing,
  onSaved,
  onCancel,
}: {
  investmentId: number
  existing?: ExistingRecurringDeposit
  onSaved: () => void
  onCancel: () => void
}) {
  const isEdit = !!existing
  const [draft, update] = useDraft(() => initialRecurringDepositDraft(existing))
  const actions = useRecurringDepositActions(investmentId, isEdit, draft, onSaved)
  return (
    <FormShell title={isEdit ? 'Edit recurring deposit' : 'Set up recurring deposit'} error={actions.error} onSubmit={actions.handleSubmit}>
      <RecurringDepositFields draft={draft} isEdit={isEdit} update={update} />
      <NoteField id="recurring-deposit-notes" value={draft.notes} onChange={(notes) => update({ notes })} />
      <FormActions
        submitLabel={isEdit ? 'Save changes' : 'Set up recurring deposit'}
        deleteLabel="Delete recurring deposit"
        isSaving={actions.isSaving}
        isDeleting={actions.isDeleting}
        onCancel={onCancel}
        onDelete={isEdit ? actions.handleDelete : undefined}
      />
    </FormShell>
  )
}
