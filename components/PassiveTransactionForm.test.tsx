import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { apiFetch } from '@/lib/apiFetch'
import PassiveTransactionForm from './PassiveTransactionForm'
import { fillField, respondWithOk, sentBody } from './formTestSupport'

vi.mock('@/lib/apiFetch', () => ({ apiFetch: vi.fn() }))

const apiFetchMock = vi.mocked(apiFetch)

function submitNewTransaction(currency?: string) {
  render(<PassiveTransactionForm investmentId={7} onSaved={vi.fn()} onCancel={vi.fn()} />)
  if (currency) fillField('Currency', currency)
  fillField(/Amount/, '50')
  fireEvent.click(screen.getByRole('button', { name: 'Add transaction' }))
}

describe('PassiveTransactionForm currency', () => {
  beforeEach(() => respondWithOk(apiFetchMock))

  it('defaults the transaction currency to CHF', () => {
    render(<PassiveTransactionForm investmentId={7} onSaved={vi.fn()} onCancel={vi.fn()} />)

    expect(screen.getByLabelText('Currency')).toHaveValue('CHF')
  })

  it('sends the default CHF currency in the request body', async () => {
    submitNewTransaction()

    await waitFor(() => expect(apiFetchMock).toHaveBeenCalled())
    expect(apiFetchMock.mock.calls[0][0]).toBe('/passive-investments/7/transactions')
    expect(sentBody(apiFetchMock)).toMatchObject({ currency: 'CHF', amountNative: 50, type: 'DEPOSIT' })
  })

  it('sends the currency the user picked', async () => {
    submitNewTransaction('EUR')

    await waitFor(() => expect(apiFetchMock).toHaveBeenCalled())
    expect(sentBody(apiFetchMock).currency).toBe('EUR')
  })

})

describe('PassiveTransactionForm saving', () => {
  beforeEach(() => respondWithOk(apiFetchMock))

  it('shows the backend error and stays open when saving fails', async () => {
    apiFetchMock.mockResolvedValue({ ok: false, status: 400, json: async () => ({ error: 'Bad amount' }) } as Response)
    const onSaved = vi.fn()
    render(<PassiveTransactionForm investmentId={7} onSaved={onSaved} onCancel={vi.fn()} />)
    fillField(/Amount/, '50')
    fireEvent.click(screen.getByRole('button', { name: 'Add transaction' }))

    expect(await screen.findByText('Bad amount')).toBeInTheDocument()
    expect(onSaved).not.toHaveBeenCalled()
  })
})
