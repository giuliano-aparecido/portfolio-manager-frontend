'use client'

import type { FormEvent } from 'react'
import { apiFetch } from '@/lib/apiFetch'
import { useDraft } from '@/lib/useDraft'
import { useFormRequest } from '@/lib/useFormRequest'
import { DEFAULT_PASSIVE_CURRENCY, PASSIVE_TYPES } from '@/lib/passive/validation'
import { gainLossInputsFrom, toGainLossByCurrency } from '@/lib/passive/balances'
import type { PassiveBalance } from '@/lib/passive/types'
import CurrencySelect from '@/components/CurrencySelect'
import FormActions from '@/components/FormActions'
import FormField, { FieldInput, OptionSelect } from '@/components/FormField'
import FormShell from '@/components/FormShell'
import GainLossByCurrencyFields from '@/components/GainLossByCurrencyFields'

export interface ExistingPassiveInvestment {
  id: number
  name: string
  type: string
  currency: string
  notes: string | null
}

interface InvestmentDraft {
  name: string
  type: string
  currency: string
  notes: string
  gainLossInputs: Record<string, string>
}

function initialInvestmentDraft(existing: ExistingPassiveInvestment | undefined, balances: PassiveBalance[]): InvestmentDraft {
  return {
    name: existing?.name || '',
    type: existing?.type || PASSIVE_TYPES[0],
    currency: existing?.currency || DEFAULT_PASSIVE_CURRENCY,
    notes: existing?.notes || '',
    gainLossInputs: gainLossInputsFrom(balances),
  }
}

function buildInvestmentPayload(draft: InvestmentDraft, editableBalances: PassiveBalance[]) {
  const { name, type, currency, notes } = draft
  const shouldSendGainLoss = editableBalances.length > 0
  return {
    name,
    type,
    currency,
    notes,
    ...(shouldSendGainLoss && { gainLossByCurrency: toGainLossByCurrency(draft.gainLossInputs) }),
  }
}

function useInvestmentActions({
  existing,
  draft,
  editableBalances,
  onSaved,
  onDeleted,
}: {
  existing?: ExistingPassiveInvestment
  draft: InvestmentDraft
  editableBalances: PassiveBalance[]
  onSaved: () => void
  onDeleted?: () => void
}) {
  const { error, isSaving, isDeleting, run } = useFormRequest()

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const url = existing ? `/passive-investments/${existing.id}` : '/passive-investments'
    const body = JSON.stringify(buildInvestmentPayload(draft, editableBalances))
    run('saving', () => apiFetch(url, { method: existing ? 'PUT' : 'POST', body }), 'Failed to save passive investment', onSaved)
  }

  function handleDelete() {
    if (!existing || !confirm(`Delete "${existing.name}"? This cannot be undone.`)) return
    const request = () => apiFetch(`/passive-investments/${existing.id}`, { method: 'DELETE' })
    run('deleting', request, 'Failed to delete passive investment', () => onDeleted?.())
  }

  return { error, isSaving, isDeleting, handleSubmit, handleDelete }
}

function InvestmentFields({
  draft,
  editableBalances,
  update,
}: {
  draft: InvestmentDraft
  editableBalances: PassiveBalance[]
  update: (patch: Partial<InvestmentDraft>) => void
}) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
      <FormField id="passive-investment-name" label="Name">
        <FieldInput id="passive-investment-name" type="text" value={draft.name} onChange={(name) => update({ name })} placeholder="e.g. Emergency bucket" required />
      </FormField>
      <FormField id="passive-investment-type" label="Type">
        <OptionSelect id="passive-investment-type" value={draft.type} options={PASSIVE_TYPES} onChange={(type) => update({ type })} />
      </FormField>
      <FormField id="passive-investment-currency" label="Currency">
        <CurrencySelect id="passive-investment-currency" value={draft.currency} onChange={(currency) => update({ currency })} />
      </FormField>
      <GainLossByCurrencyFields balances={editableBalances} inputs={draft.gainLossInputs} onChange={(gainLossInputs) => update({ gainLossInputs })} />
      <FormField id="passive-investment-notes" label="Notes (optional)">
        <FieldInput id="passive-investment-notes" type="text" value={draft.notes} onChange={(notes) => update({ notes })} />
      </FormField>
    </div>
  )
}

export default function PassiveInvestmentForm({
  existing,
  balances = [],
  onSaved,
  onCancel,
  onDeleted,
}: {
  existing?: ExistingPassiveInvestment
  balances?: PassiveBalance[]
  onSaved: () => void
  onCancel: () => void
  onDeleted?: () => void
}) {
  const editableBalances = existing ? balances : []
  const [draft, update] = useDraft(() => initialInvestmentDraft(existing, balances))
  const actions = useInvestmentActions({ existing, draft, editableBalances, onSaved, onDeleted })
  return (
    <FormShell title={existing ? `Edit ${existing.name}` : 'Add passive investment'} error={actions.error} onSubmit={actions.handleSubmit}>
      <InvestmentFields draft={draft} editableBalances={editableBalances} update={update} />
      <FormActions
        submitLabel={existing ? 'Save changes' : 'Add investment'}
        deleteLabel="Delete investment"
        isSaving={actions.isSaving}
        isDeleting={actions.isDeleting}
        onCancel={onCancel}
        onDelete={existing ? actions.handleDelete : undefined}
      />
    </FormShell>
  )
}
