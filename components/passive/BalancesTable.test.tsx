import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import type { PassiveBalance } from '@/lib/passive/types'
import { BalanceRow } from './BalancesTable'

function balance(overrides: Partial<PassiveBalance> = {}): PassiveBalance {
  return {
    currency: 'USD',
    costBasisNative: 100,
    marketValueNative: 110,
    unrealizedGainNative: 10,
    gainLossPct: 10,
    gainLossUpdatedAt: null,
    fxRateToCHF: 0.9,
    costBasisCHF: 90,
    marketValueCHF: 99,
    unrealizedGainCHF: 9,
    fxError: null,
    ...overrides,
  }
}

function renderRow(row: PassiveBalance) {
  render(
    <table>
      <tbody>
        <BalanceRow balance={row} />
      </tbody>
    </table>
  )
}

describe('BalanceRow', () => {
  it('shows the converted CHF value and the FX rate when the rate is known', () => {
    renderRow(balance())

    expect(screen.getByText('0.9000')).toBeInTheDocument()
    expect(screen.getByText('99.00')).toBeInTheDocument()
  })

  it('shows an FX error marker instead of a CHF value when the rate could not be fetched', () => {
    renderRow(balance({ fxError: 'rate unavailable', fxRateToCHF: null, marketValueCHF: null }))

    expect(screen.getByText('FX error')).toBeInTheDocument()
  })

  it('shows a dash for the CHF value and the rate when they are null without an FX error', () => {
    renderRow(balance({ fxRateToCHF: null, marketValueCHF: null }))

    expect(screen.getAllByText('—')).toHaveLength(2)
    expect(screen.queryByText('FX error')).not.toBeInTheDocument()
  })
})
