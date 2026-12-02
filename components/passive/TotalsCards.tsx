import { fmt, fmtPct, gainClass } from '@/lib/format'
import { gainPercent } from '@/lib/passive/balances'
import type { PassiveInvestmentDetail } from '@/lib/passive/types'
import StatCard from './StatCard'

export default function TotalsCards({
  investment,
  hasFxFailures,
}: {
  investment: PassiveInvestmentDetail
  hasFxFailures: boolean
}) {
  const gainPct = gainPercent(investment.unrealizedGainCHF, investment.costBasisCHF)
  return (
    <>
      {hasFxFailures && (
        <div className="mb-2 text-xs text-gray-500">Totals exclude currencies without a live FX rate.</div>
      )}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Cost Basis" value={`${fmt(investment.costBasisCHF)} CHF`} />
        <StatCard label="Total Market Value" value={`${fmt(investment.marketValueCHF)} CHF`} />
        <StatCard
          label="Total Unrealized G/L"
          value={`${fmt(investment.unrealizedGainCHF)} CHF`}
          valueClass={gainClass(investment.unrealizedGainCHF)}
        />
        <StatCard label="Total Unrealized G/L %" value={fmtPct(gainPct)} valueClass={gainClass(gainPct ?? 0)} />
      </div>
    </>
  )
}
