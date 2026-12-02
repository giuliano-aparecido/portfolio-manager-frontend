import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { apiFetch } from '@/lib/apiFetch'
import type { PassiveBalance } from '@/lib/passive/types'
import PassiveInvestmentForm from './PassiveInvestmentForm'
import { fillField, respondWithOk, sentBody } from './formTestSupport'

vi.mock('@/lib/apiFetch', () => ({ apiFetch: vi.fn() }))

const apiFetchMock = vi.mocked(apiFetch)

const existing = { id: 3, name: 'Pillar 3a', type: 'PENSION_FUND', currency: 'CHF', notes: null }

const usdBalance: PassiveBalance = {
  currency: 'USD',
  costBasisNative: 100,
  marketValueNative: 105,
  unrealizedGainNative: 5,
  gainLossPct: 5,
  gainLossUpdatedAt: null,
  fxRateToCHF: 0.9,
  costBasisCHF: 90,
  marketValueCHF: 94.5,
  unrealizedGainCHF: 4.5,
  fxError: null,
}

function renderForm(props: Partial<React.ComponentProps<typeof PassiveInvestmentForm>> = {}) {
  render(<PassiveInvestmentForm onSaved={vi.fn()} onCancel={vi.fn()} {...props} />)
}

async function saveAndReadBody(buttonName: string) {
  fireEvent.click(screen.getByRole('button', { name: buttonName }))
  await waitFor(() => expect(apiFetchMock).toHaveBeenCalled())
  return sentBody(apiFetchMock)
}

describe('PassiveInvestmentForm currency', () => {
  beforeEach(() => respondWithOk(apiFetchMock))

  it('defaults a new investment to CHF', () => {
    renderForm()

    expect(screen.getByLabelText('Currency')).toHaveValue('CHF')
  })

  it('creates the investment in CHF unless another currency is picked', async () => {
    renderForm()
    fillField('Name', 'Emergency bucket')

    expect(await saveAndReadBody('Add investment')).toMatchObject({ name: 'Emergency bucket', currency: 'CHF' })
  })

  it('keeps the stored currency of an existing investment even when it is not a listed one', () => {
    renderForm({ existing: { ...existing, currency: 'JPY' } })

    expect(screen.getByLabelText('Currency')).toHaveValue('JPY')
  })
})

describe('PassiveInvestmentForm gain/loss payload', () => {
  beforeEach(() => respondWithOk(apiFetchMock))

  it('sends gainLossByCurrency when editing an investment that has balances', async () => {
    renderForm({ existing, balances: [usdBalance] })
    fillField('Gain/Loss % (USD)', '7.5')

    const body = await saveAndReadBody('Save changes')

    expect(body.gainLossByCurrency).toEqual([{ currency: 'USD', gainLossPct: 7.5 }])
  })

  it('omits gainLossByCurrency when editing an investment without balances', async () => {
    renderForm({ existing, balances: [] })

    expect(await saveAndReadBody('Save changes')).not.toHaveProperty('gainLossByCurrency')
  })

  it('omits gainLossByCurrency when creating, even if balances are passed', async () => {
    renderForm({ balances: [usdBalance] })
    fillField('Name', 'New one')

    expect(await saveAndReadBody('Add investment')).not.toHaveProperty('gainLossByCurrency')
  })
})
