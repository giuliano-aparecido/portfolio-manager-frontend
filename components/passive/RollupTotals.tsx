import { fmt, gainClass } from '@/lib/format'
import type { PassiveRollup } from '@/lib/passive/types'
import StatCard from './StatCard'

export default function RollupTotals({ rollup }: { rollup: PassiveRollup }) {
  return (
    <div className="flex gap-4 mb-8">
      <StatCard label="Market Value" value={`${fmt(rollup.totalMarketValueCHF)} CHF`} className="max-w-xs" />
      <StatCard
        label="Total Unrealized G/L"
        value={`${fmt(rollup.totalUnrealizedGainCHF)} CHF`}
        valueClass={gainClass(rollup.totalUnrealizedGainCHF)}
        className="max-w-xs"
      />
    </div>
  )
}
