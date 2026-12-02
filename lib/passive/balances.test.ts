import { describe, expect, it } from 'vitest'
import { balancesWithFxError, chfTotalsLabel, gainLossInputsFrom, gainPercent, toGainLossByCurrency } from './balances'
import type { PassiveBalance } from './types'

function balance(overrides: Partial<PassiveBalance>): PassiveBalance {
  return {
    currency: 'CHF',
    costBasisNative: 100,
    marketValueNative: 100,
    unrealizedGainNative: 0,
    gainLossPct: null,
    gainLossUpdatedAt: null,
    fxRateToCHF: 1,
    costBasisCHF: 100,
    marketValueCHF: 100,
    unrealizedGainCHF: 0,
    fxError: null,
    ...overrides,
  }
}

describe('gainPercent', () => {
  it('is the gain relative to the cost basis', () => {
    expect(gainPercent(5, 100)).toBe(5)
    expect(gainPercent(-25, 200)).toBe(-12.5)
  })

  it('is null when there is no cost basis to compare against', () => {
    expect(gainPercent(5, 0)).toBeNull()
  })

  it('is null when the gain or the cost basis is unknown', () => {
    expect(gainPercent(null, 100)).toBeNull()
    expect(gainPercent(5, null)).toBeNull()
  })
})

describe('balancesWithFxError with unconverted CHF figures', () => {
  it('keeps a balance whose CHF figures are all null', () => {
    const failing = balance({
      currency: 'USD',
      fxRateToCHF: null,
      costBasisCHF: null,
      marketValueCHF: null,
      unrealizedGainCHF: null,
      fxError: 'rate unavailable',
    })
    expect(balancesWithFxError([failing])).toEqual([failing])
  })
})

describe('gainLossInputsFrom', () => {
  it('keys one input per currency, blank when no percentage is stored', () => {
    const balances = [balance({ currency: 'CHF', gainLossPct: 5.3 }), balance({ currency: 'USD' })]
    expect(gainLossInputsFrom(balances)).toEqual({ CHF: '5.3', USD: '' })
  })
})

describe('toGainLossByCurrency', () => {
  it('parses each currency input to a number', () => {
    expect(toGainLossByCurrency({ CHF: '5.3', USD: '-2' })).toEqual([
      { currency: 'CHF', gainLossPct: 5.3 },
      { currency: 'USD', gainLossPct: -2 },
    ])
  })

  it('clears a currency whose input is blank', () => {
    expect(toGainLossByCurrency({ USD: '  ' })).toEqual([{ currency: 'USD', gainLossPct: null }])
  })

  it('clears a currency whose input is not a number', () => {
    expect(toGainLossByCurrency({ USD: 'abc' })).toEqual([{ currency: 'USD', gainLossPct: null }])
  })

  it('keeps an explicit zero percent', () => {
    expect(toGainLossByCurrency({ USD: '0' })).toEqual([{ currency: 'USD', gainLossPct: 0 }])
  })
})

describe('balancesWithFxError', () => {
  it('returns only the balances whose FX rate could not be fetched', () => {
    const failing = balance({ currency: 'USD', fxError: 'rate unavailable' })
    expect(balancesWithFxError([balance({}), failing])).toEqual([failing])
  })
})

describe('chfTotalsLabel', () => {
  it('is plain when every currency converted', () => {
    expect(chfTotalsLabel([balance({})])).toBe('Total (CHF)')
  })

  it('says FX failures are excluded when a currency could not be converted', () => {
    expect(chfTotalsLabel([balance({}), balance({ currency: 'EUR', fxError: 'down' })])).toBe(
      'Total (CHF, excl. FX failures)'
    )
  })
})
