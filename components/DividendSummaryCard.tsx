import { fmt, fmtPct } from '@/lib/format'
import type { PortfolioDividends } from '@/lib/portfolio/types'

const FULL_COVERAGE_PERCENT = 100

export default function DividendSummaryCard({
  dividends,
  tooltip,
}: {
  dividends: PortfolioDividends | null
  tooltip: string
}) {
  const yieldPct = dividends?.portfolioDividendYieldPct
  const isPartialCoverage = dividends != null && dividends.coveredPercent < FULL_COVERAGE_PERCENT
  // Rounded down so a partial total never reads as covering 100%.
  const coveredWholePercent = Math.floor(dividends?.coveredPercent ?? 0)
  return (
    <div className="bg-white rounded-lg shadow p-4" title={tooltip}>
      <div className="text-xs text-gray-500 uppercase">Dividends (last 12 months)</div>
      <div className={`text-lg font-mono font-semibold ${dividends ? 'text-gray-900' : 'text-gray-400'}`}>
        {dividends ? `${fmt(dividends.totalAnnualDividendCHF)} CHF` : '—'}
      </div>
      {yieldPct != null && <div className="text-xs text-gray-500 mt-1">yield {fmtPct(yieldPct)}</div>}
      {isPartialCoverage && (
        <div className="text-xs text-gray-500 mt-1">covers {coveredWholePercent}% of holdings</div>
      )}
    </div>
  )
}
