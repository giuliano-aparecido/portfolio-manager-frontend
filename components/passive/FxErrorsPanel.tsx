import type { PassiveFxError } from '@/lib/passive/types'

function FxErrorItem({ fxError }: { fxError: PassiveFxError }) {
  return (
    <li>
      {fxError.currency}: {fxError.error}
      {fxError.affectedInvestments.length > 0 && <> — affects: {fxError.affectedInvestments.join(', ')}</>}
    </li>
  )
}

export default function FxErrorsPanel({ fxErrors }: { fxErrors: PassiveFxError[] }) {
  if (fxErrors.length === 0) return null
  return (
    <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-md text-yellow-800 text-sm">
      <div className="font-semibold mb-1">
        FX rate fetch failed for {fxErrors.length} currenc{fxErrors.length === 1 ? 'y' : 'ies'} — excluded from totals above:
      </div>
      <ul className="list-disc list-inside">
        {fxErrors.map((fxError) => (
          <FxErrorItem key={fxError.currency} fxError={fxError} />
        ))}
      </ul>
    </div>
  )
}
