import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import type { PortfolioDividends } from '@/lib/portfolio/types'
import OverviewPage from './page'

const apiFetchMock = vi.fn()
vi.mock('@/lib/apiFetch', () => ({
  apiFetch: (...args: unknown[]) => apiFetchMock(...args),
}))

vi.mock('next-auth/react', () => ({
  useSession: () => ({ status: 'authenticated' }),
}))

function jsonResponse(body: unknown, ok = true, status = 200) {
  return { ok, status, json: async () => body }
}

const SECURITIES_ROLLUP = {
  openTickers: [],
  closedTickers: [],
  priceErrors: [],
  totalCostBasisCHF: 100,
  totalMarketValueCHF: 110,
  totalUnrealizedGainCHF: 10,
  totalDividendsCHF: 0,
  totalRealizedGainCHF: 0,
  xirrPct: null,
  xirrSpanDays: null,
}

const PASSIVE_ROLLUP = {
  rows: [],
  fxErrors: [],
  totalCostBasisCHF: 0,
  totalMarketValueCHF: 0,
  totalUnrealizedGainCHF: 0,
}

const DIVIDENDS: PortfolioDividends = {
  tickers: [],
  totalAnnualDividendCHF: 123.45,
  portfolioDividendYieldPct: 2.5,
  coveredPercent: 100,
  uncoveredTickers: [],
  priceErrors: [],
}

function mockLoad(dividendsResponse: () => Promise<unknown>) {
  apiFetchMock.mockImplementation((path: string) => {
    if (path.startsWith('/portfolio-rollup')) return Promise.resolve(jsonResponse(SECURITIES_ROLLUP))
    if (path.startsWith('/passive-rollup')) return Promise.resolve(jsonResponse(PASSIVE_ROLLUP))
    if (path === '/combined-return') return Promise.resolve(jsonResponse({ xirrPct: null, xirrSpanDays: null }))
    if (path.startsWith('/portfolio-dividends')) return dividendsResponse()
    return Promise.resolve(jsonResponse({}, false, 404))
  })
}

function dividendsCard() {
  return screen.getByText('Dividends (last 12 months)').parentElement!
}

beforeEach(() => {
  apiFetchMock.mockReset()
})

describe('OverviewPage — trailing 12-month dividends card', () => {
  it('explains in the card tooltip that the total covers the last 12 months', async () => {
    mockLoad(() => Promise.resolve(jsonResponse(DIVIDENDS)))

    render(<OverviewPage />)

    await screen.findByText('123.45 CHF')
    expect(dividendsCard()).toHaveAttribute('title', expect.stringContaining('last 12 months'))
  })

  it('shows the securities dividend total and portfolio yield, reusing the cached dividends', async () => {
    mockLoad(() => Promise.resolve(jsonResponse(DIVIDENDS)))

    render(<OverviewPage />)

    await screen.findByText('123.45 CHF')
    expect(within(dividendsCard()).getByText('123.45 CHF')).toBeInTheDocument()
    expect(within(dividendsCard()).getByText('yield 2.50 %')).toBeInTheDocument()
    expect(apiFetchMock).toHaveBeenCalledWith('/portfolio-dividends')
  })

  it('keeps the page and shows a dash when /portfolio-dividends returns an error status', async () => {
    mockLoad(() => Promise.resolve(jsonResponse({}, false, 500)))

    render(<OverviewPage />)

    await waitFor(() => expect(apiFetchMock).toHaveBeenCalledWith('/portfolio-dividends'))
    await screen.findByText('Cost Basis')
    expect(within(dividendsCard()).getByText('—')).toBeInTheDocument()
    expect(within(dividendsCard()).queryByText(/yield/)).not.toBeInTheDocument()
  })

  it('keeps the page and shows a dash when the /portfolio-dividends request rejects at the network level', async () => {
    mockLoad(() => Promise.reject(new Error('dividends down')))

    render(<OverviewPage />)

    await waitFor(() => expect(apiFetchMock).toHaveBeenCalledWith('/portfolio-dividends'))
    await screen.findByText('Cost Basis')
    expect(screen.queryByText('dividends down')).not.toBeInTheDocument()
    expect(within(dividendsCard()).getByText('—')).toBeInTheDocument()
  })

  it('keeps the last loaded dividends when a refresh fails to load them', async () => {
    mockLoad(() => Promise.resolve(jsonResponse(DIVIDENDS)))
    render(<OverviewPage />)
    await screen.findByText('123.45 CHF')
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    mockLoad(() => Promise.reject(new Error('dividends down')))

    fireEvent.click(screen.getByRole('button', { name: 'Refresh' }))
    await waitFor(() => expect(consoleError).toHaveBeenCalledWith('Portfolio dividends load error:', expect.any(Error)))
    await act(async () => {})

    expect(within(dividendsCard()).getByText('123.45 CHF')).toBeInTheDocument()
  })

  it('re-enables Refresh once the rollups are in, without waiting for dividends', async () => {
    mockLoad(() => new Promise(() => {}))

    render(<OverviewPage />)

    await screen.findByText('Cost Basis')
    expect(screen.getByRole('button', { name: 'Refresh' })).toBeEnabled()
  })
})
