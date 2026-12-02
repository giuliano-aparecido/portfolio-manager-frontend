import { fmt, toDateInput } from '@/lib/format'
import type { PassiveRecurringDepositInfo } from '@/lib/passive/types'
import type { Flag } from '@/lib/useFlag'
import RecurringDepositForm from '@/components/RecurringDepositForm'

function RecurringDepositSummary({
  deposit,
  onEdit,
  onDelete,
}: {
  deposit: PassiveRecurringDepositInfo
  onEdit: () => void
  onDelete: () => void
}) {
  return (
    <div className="mb-6 p-4 bg-white rounded-lg shadow text-sm">
      <div className="flex items-center justify-between mb-2">
        <div className="text-xs text-gray-500 uppercase font-semibold">Recurring Deposit</div>
        <div>
          <button onClick={onEdit} className="text-blue-600 text-xs mr-3">
            Edit
          </button>
          <button onClick={onDelete} className="text-red-600 text-xs">
            Delete
          </button>
        </div>
      </div>
      <div className="text-gray-900">
        {fmt(deposit.amountNative)} {deposit.currency} · {deposit.frequency} · starts {toDateInput(deposit.startDate)}
        {deposit.endDate && <> · ends {toDateInput(deposit.endDate)}</>}
      </div>
      {deposit.notes && <div className="text-gray-600 mt-1">{deposit.notes}</div>}
    </div>
  )
}

function NoRecurringDeposit({ onSetUp }: { onSetUp: () => void }) {
  return (
    <div className="mb-6 p-4 bg-white rounded-lg shadow flex items-center justify-between text-sm">
      <span className="text-gray-500">No recurring deposit configured.</span>
      <button onClick={onSetUp} className="px-3 py-1.5 border border-gray-300 rounded-md text-gray-700">
        Set up recurring deposit
      </button>
    </div>
  )
}

export default function RecurringDepositPanel({
  investmentId,
  deposit,
  form,
  onSaved,
  onDelete,
}: {
  investmentId: number
  deposit: PassiveRecurringDepositInfo | null
  form: Flag
  onSaved: () => void
  onDelete: () => void
}) {
  if (form.isOn) {
    return (
      <RecurringDepositForm
        key={deposit?.id ?? 'new'}
        investmentId={investmentId}
        existing={deposit ?? undefined}
        onSaved={onSaved}
        onCancel={form.close}
      />
    )
  }
  if (!deposit) return <NoRecurringDeposit onSetUp={form.open} />
  return <RecurringDepositSummary deposit={deposit} onEdit={form.open} onDelete={onDelete} />
}
