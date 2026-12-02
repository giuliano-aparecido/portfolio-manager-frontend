import { fmt, fmtOrDash, fmtPct, gainClass } from '@/lib/format'
import { chfTotalsLabel, gainPercent } from '@/lib/passive/balances'
import type { PassiveBalance, PassiveInvestmentDetail } from '@/lib/passive/types'

const HEADER_CELL_CLASS = 'px-4 py-3 font-semibold text-gray-900'
const BALANCE_COLUMNS = [
  { label: 'Currency', alignClass: 'text-left' },
  { label: 'Cost Basis', alignClass: 'text-right' },
  { label: 'Market Value', alignClass: 'text-right' },
  { label: 'Unrealized G/L', alignClass: 'text-right' },
  { label: 'G/L %', alignClass: 'text-right' },
  { label: 'FX rate', alignClass: 'text-right' },
  { label: 'Value (CHF)', alignClass: 'text-right' },
]

export function BalanceRow({ balance }: { balance: PassiveBalance }) {
  const gainPct = gainPercent(balance.unrealizedGainNative, balance.costBasisNative)
  return (
    <tr>
      <td className="px-4 py-3 text-gray-900">{balance.currency}</td>
      <td className="px-4 py-3 text-right font-mono text-gray-900">{fmt(balance.costBasisNative)}</td>
      <td className="px-4 py-3 text-right font-mono text-gray-900">{fmt(balance.marketValueNative)}</td>
      <td className={`px-4 py-3 text-right font-mono ${gainClass(balance.unrealizedGainNative)}`}>
        {fmt(balance.unrealizedGainNative)}
      </td>
      <td className={`px-4 py-3 text-right font-mono ${gainClass(gainPct ?? 0)}`}>{fmtPct(gainPct)}</td>
      <td className="px-4 py-3 text-right font-mono text-gray-900">
        {balance.fxRateToCHF != null ? balance.fxRateToCHF.toFixed(4) : '—'}
      </td>
      <td className="px-4 py-3 text-right font-mono text-gray-900">
        {balance.fxError ? <span className="text-yellow-700">FX error</span> : fmtOrDash(balance.marketValueCHF)}
      </td>
    </tr>
  )
}

function BalancesHead() {
  return (
    <thead className="bg-gray-100 border-b-2 border-gray-200">
      <tr>
        {BALANCE_COLUMNS.map(({ label, alignClass }) => (
          <th key={label} className={`${HEADER_CELL_CLASS} ${alignClass}`}>
            {label}
          </th>
        ))}
      </tr>
    </thead>
  )
}

function TotalRow({ label, marketValueCHF }: { label: string; marketValueCHF: number }) {
  return (
    <tr className="bg-gray-50 font-semibold">
      <td className="px-4 py-3 text-gray-900">{label}</td>
      <td colSpan={5} />
      <td className="px-4 py-3 text-right font-mono text-gray-900">{fmt(marketValueCHF)}</td>
    </tr>
  )
}

function FxErrorBanners({ fxFailures }: { fxFailures: PassiveBalance[] }) {
  return (
    <>
      {fxFailures.map((b) => (
        <div key={b.currency} className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-md text-yellow-800 text-sm">
          Live FX rate unavailable for {b.currency}: {b.fxError}
        </div>
      ))}
    </>
  )
}

export default function BalancesTable({
  investment,
  fxFailures,
}: {
  investment: PassiveInvestmentDetail
  fxFailures: PassiveBalance[]
}) {
  return (
    <>
      <div className="bg-white rounded-lg shadow overflow-x-auto mb-8">
        <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase border-b">Balances by currency</div>
        <table className="w-full text-sm">
          <BalancesHead />
          <tbody className="divide-y divide-gray-200">
            {investment.balances.map((b) => (
              <BalanceRow key={b.currency} balance={b} />
            ))}
            <TotalRow label={chfTotalsLabel(fxFailures.length > 0)} marketValueCHF={investment.marketValueCHF} />
          </tbody>
        </table>
      </div>
      <FxErrorBanners fxFailures={fxFailures} />
    </>
  )
}
