import type { PassiveBalance } from '@/lib/passive/types'
import FormField, { FieldInput } from '@/components/FormField'

function GainLossHint({ lastUpdatedAt }: { lastUpdatedAt: string | null }) {
  if (lastUpdatedAt) return <p className="text-[10px] text-gray-400 mt-1">Last updated: {lastUpdatedAt.slice(0, 10)}</p>
  return <p className="text-xs text-gray-400 mt-1">Leave blank if unknown — defaults to 0% (market value = cost basis).</p>
}

function GainLossField({
  balance,
  value,
  onChange,
}: {
  balance: PassiveBalance
  value: string
  onChange: (value: string) => void
}) {
  const id = `passive-investment-gain-loss-pct-${balance.currency}`
  return (
    <FormField id={id} label={`Gain/Loss % (${balance.currency})`}>
      <FieldInput id={id} type="number" step="0.01" value={value} onChange={onChange} placeholder="e.g. 5.3" />
      <GainLossHint lastUpdatedAt={balance.gainLossUpdatedAt} />
    </FormField>
  )
}

export default function GainLossByCurrencyFields({
  balances,
  inputs,
  onChange,
}: {
  balances: PassiveBalance[]
  inputs: Record<string, string>
  onChange: (inputs: Record<string, string>) => void
}) {
  return (
    <>
      {balances.map((balance) => (
        <GainLossField
          key={balance.currency}
          balance={balance}
          value={inputs[balance.currency] ?? ''}
          onChange={(value) => onChange({ ...inputs, [balance.currency]: value })}
        />
      ))}
    </>
  )
}
