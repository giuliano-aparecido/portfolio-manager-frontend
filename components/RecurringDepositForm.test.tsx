import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { apiFetch } from '@/lib/apiFetch'
import RecurringDepositForm from './RecurringDepositForm'
import { fillField, respondWithOk, sentBody } from './formTestSupport'

vi.mock('@/lib/apiFetch', () => ({ apiFetch: vi.fn() }))

const apiFetchMock = vi.mocked(apiFetch)

function submitNewRecurringDeposit(currency?: string) {
  render(<RecurringDepositForm investmentId={7} onSaved={vi.fn()} onCancel={vi.fn()} />)
  if (currency) fillField('Currency', currency)
  fillField(/Amount/, '100')
  fireEvent.click(screen.getByRole('button', { name: 'Set up recurring deposit' }))
}

describe('RecurringDepositForm currency', () => {
  beforeEach(() => respondWithOk(apiFetchMock))

  it('defaults the deposit currency to CHF', () => {
    render(<RecurringDepositForm investmentId={7} onSaved={vi.fn()} onCancel={vi.fn()} />)

    expect(screen.getByLabelText('Currency')).toHaveValue('CHF')
  })

  it('sends the default CHF currency in the request body', async () => {
    submitNewRecurringDeposit()

    await waitFor(() => expect(apiFetchMock).toHaveBeenCalled())
    expect(apiFetchMock.mock.calls[0][0]).toBe('/passive-investments/7/recurring-deposit')
    expect(sentBody(apiFetchMock)).toMatchObject({ currency: 'CHF', amountNative: 100, frequency: 'WEEKLY' })
  })

  it('sends the currency the user picked', async () => {
    submitNewRecurringDeposit('GBP')

    await waitFor(() => expect(apiFetchMock).toHaveBeenCalled())
    expect(sentBody(apiFetchMock).currency).toBe('GBP')
  })

})

describe('RecurringDepositForm editing', () => {
  it('keeps the stored currency of an existing rule even when it is not a listed one', () => {
    const existing = { id: 1, currency: 'JPY', amountNative: 5, startDate: '2026-01-01T00:00:00Z', frequency: 'MONTHLY', endDate: null, notes: null }
    render(<RecurringDepositForm investmentId={7} existing={existing} onSaved={vi.fn()} onCancel={vi.fn()} />)

    expect(screen.getByLabelText('Currency')).toHaveValue('JPY')
  })
})
