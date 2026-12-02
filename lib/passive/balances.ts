import type { GainLossForCurrency, PassiveBalance } from './types'

export function gainPercent(gain: number | null, costBasis: number | null): number | null {
  if (gain === null || costBasis === null) return null
  return costBasis > 0 ? (gain / costBasis) * 100 : null
}

export function gainLossInputsFrom(balances: PassiveBalance[]): Record<string, string> {
  return Object.fromEntries(
    balances.map((b) => [b.currency, b.gainLossPct != null ? String(b.gainLossPct) : ''])
  )
}

export function toGainLossByCurrency(inputsByCurrency: Record<string, string>): GainLossForCurrency[] {
  return Object.entries(inputsByCurrency).map(([currency, input]) => {
    const parsed = input.trim() === '' ? null : Number(input)
    return { currency, gainLossPct: parsed !== null && Number.isFinite(parsed) ? parsed : null }
  })
}

export function balancesWithFxError(balances: PassiveBalance[]): PassiveBalance[] {
  return balances.filter((b) => b.fxError)
}

export function chfTotalsLabel(balances: PassiveBalance[]): string {
  return balancesWithFxError(balances).length > 0 ? 'Total (CHF, excl. FX failures)' : 'Total (CHF)'
}
