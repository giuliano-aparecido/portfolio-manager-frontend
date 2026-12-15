import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen, fireEvent, waitFor, within } from '@testing-library/react'
import type { PortfolioDividends, TickerDividend } from '@/lib/portfolio/types'
import SecuritiesPage from './page'

// recharts-heavy child, loaded via next/dynamic — irrelevant to these tests.
vi.mock('@/components/CategoryBreakdown', () => ({ default: () => null }))

const apiFetchMock = vi.fn()
vi.mock('@/lib/apiFetch', () => ({
  apiFetch: (...args: unknown[]) => apiFetchMock(...args),
}))

vi.mock('next-auth/react', () => ({
  useSession: () => ({ status: 'authenticated' }),
}))

const pushMock = vi.fn()
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: pushMock }),
}))

function jsonResponse(body: unknown, ok = true, status = 200) {
  return { ok, status, json: async () => body }
}

function openPosition(ticker: string) {
  return {
    ticker,
    category: 'Stock',
    nativeCurrency: 'USD',
    currentShares: 1,
    costBasisNative: 100,
    costBasisCHF: 90,
    currentPriceNative: 110,
    marketValueNative: 110,
    marketValueCHF: 99,
    unrealizedGainNative: 10,
    unrealizedGainCHF: 9,
    dividendsCHF: 0,
    priceTimestamp: '2026-01-01T00:00:00Z',
    priceSource: 'yahoo',
    dailyChangePercent: 0,
    dailyChange: 0,
  }
}

const EMPTY_ROLLUP: {
  openTickers: ReturnType<typeof openPosition>[]
  closedTickers: { ticker: string; dividendsCHF: number; realizedGainCHF: number }[]
  priceErrors: { ticker: string; error: string }[]
  totalCostBasisCHF: number
  totalMarketValueCHF: number
  totalUnrealizedGainCHF: number
  totalDividendsCHF: number
  totalRealizedGainCHF: number
} = {
  openTickers: [],
  closedTickers: [],
  priceErrors: [],
  totalCostBasisCHF: 0,
  totalMarketValueCHF: 0,
  totalUnrealizedGainCHF: 0,
  totalDividendsCHF: 0,
  totalRealizedGainCHF: 0,
}

function tickerDividend(ticker: string, overrides: Partial<TickerDividend> = {}): TickerDividend {
  return {
    ticker,
    nativeCurrency: 'USD',
    annualDividendPerShareNative: 1.5,
    annualDividendNative: 1.5,
    annualDividendCHF: 1.35,
    dividendYieldPct: 1.36,
    ...overrides,
  }
}

function portfolioDividends(tickers: TickerDividend[], overrides: Partial<PortfolioDividends> = {}): PortfolioDividends {
  return {
    tickers,
    totalAnnualDividendCHF: 123.45,
    portfolioDividendYieldPct: 2.5,
    coveredPercent: 100,
    uncoveredTickers: [],
    priceErrors: [],
    ...overrides,
  }
}

function mockLoad({ rollup = EMPTY_ROLLUP, tickers = [] as unknown[], dividends = null as PortfolioDividends | null } = {}) {
  apiFetchMock.mockImplementation((path: string, init?: RequestInit) => {
    if (path.startsWith('/portfolio-rollup')) return Promise.resolve(jsonResponse(rollup))
    if (path === '/portfolio/tickers' && !init?.method) return Promise.resolve(jsonResponse(tickers))
    if (path.startsWith('/portfolio-dividends') && dividends) return Promise.resolve(jsonResponse(dividends))
    return Promise.resolve(jsonResponse({}, false, 404))
  })
}

beforeEach(() => {
  apiFetchMock.mockReset()
  pushMock.mockReset()
})

describe('SecuritiesPage — registered tickers without transactions', () => {
  it('lists a registered ticker that has no transactions, linking to its detail page in the same tab', async () => {
    mockLoad({ tickers: [{ ticker: 'MNDI', market: 'LON', category: 'Stock', nativeCurrency: 'GBP' }] })

    render(<SecuritiesPage />)

    await waitFor(() => expect(screen.getByText('Registered — no transactions yet')).toBeInTheDocument())
    const link = screen.getByRole('link', { name: 'MNDI' })
    expect(link).toHaveAttribute('href', '/ticker/MNDI')
    expect(link).not.toHaveAttribute('target')
  })

  it('omits a ticker that already has an open position from the "no transactions" table', async () => {
    mockLoad({
      rollup: { ...EMPTY_ROLLUP, openTickers: [openPosition('AMZN')], totalMarketValueCHF: 99 },
      tickers: [{ ticker: 'AMZN', market: 'NASDAQ', category: 'Stock', nativeCurrency: 'USD' }],
    })

    render(<SecuritiesPage />)

    await waitFor(() => expect(screen.getByRole('link', { name: 'AMZN' })).toBeInTheDocument())
    expect(screen.queryByText('Registered — no transactions yet')).not.toBeInTheDocument()
  })

  it('still renders the page when /portfolio/tickers returns an error status', async () => {
    apiFetchMock.mockImplementation((path: string) => {
      if (path.startsWith('/portfolio-rollup')) return Promise.resolve(jsonResponse(EMPTY_ROLLUP))
      return Promise.resolve(jsonResponse({}, false, 500))
    })

    render(<SecuritiesPage />)

    await waitFor(() => expect(screen.getByText('Cost Basis')).toBeInTheDocument())
    expect(screen.queryByText('Registered — no transactions yet')).not.toBeInTheDocument()
  })

  it('still renders the page when the /portfolio/tickers request rejects at the network level', async () => {
    apiFetchMock.mockImplementation((path: string) => {
      if (path.startsWith('/portfolio-rollup')) return Promise.resolve(jsonResponse(EMPTY_ROLLUP))
      return Promise.reject(new Error('network down'))
    })

    render(<SecuritiesPage />)

    await waitFor(() => expect(screen.getByText('Cost Basis')).toBeInTheDocument())
    // the rejection was swallowed — no error banner, page still populated
    expect(screen.queryByText('network down')).not.toBeInTheDocument()
    expect(screen.queryByText('Registered — no transactions yet')).not.toBeInTheDocument()
  })

  it('navigates to the new investment after it is created', async () => {
    apiFetchMock.mockImplementation((path: string, init?: RequestInit) => {
      if (path.startsWith('/portfolio-rollup')) return Promise.resolve(jsonResponse(EMPTY_ROLLUP))
      if (path === '/portfolio/tickers' && init?.method === 'POST') {
        return Promise.resolve(jsonResponse({ ticker: 'NVDA' }, true, 201))
      }
      if (path === '/portfolio/tickers') return Promise.resolve(jsonResponse([]))
      return Promise.resolve(jsonResponse({}, false, 404))
    })

    render(<SecuritiesPage />)

    fireEvent.click(await screen.findByRole('button', { name: 'Add investment' }))
    const tickerInput = await screen.findByPlaceholderText('e.g. AMZN')
    fireEvent.change(tickerInput, { target: { value: 'NVDA' } })
    fireEvent.submit(tickerInput.closest('form')!)

    await waitFor(() => expect(pushMock).toHaveBeenCalledWith('/ticker/NVDA'))
  })

  it('main holdings-table ticker links open in the same tab', async () => {
    mockLoad({
      rollup: { ...EMPTY_ROLLUP, openTickers: [openPosition('AMZN')], totalMarketValueCHF: 99 },
    })

    render(<SecuritiesPage />)

    const link = await screen.findByRole('link', { name: 'AMZN' })
    expect(link).not.toHaveAttribute('target', '_blank')
  })
})

const ONE_HOLDING = { ...EMPTY_ROLLUP, openTickers: [openPosition('AMZN')], totalMarketValueCHF: 99 }

function holdingsRow(ticker: string) {
  return screen.getByRole('link', { name: ticker }).closest('tr')!
}

function dividendsCard() {
  return screen.getByText('Dividends (last 12 months)').parentElement!
}

function mockLoadWithFailingDividends(dividendsResponse: () => Promise<unknown>) {
  apiFetchMock.mockImplementation((path: string) => {
    if (path.startsWith('/portfolio-rollup')) return Promise.resolve(jsonResponse(ONE_HOLDING))
    if (path === '/portfolio/tickers') return Promise.resolve(jsonResponse([]))
    return dividendsResponse()
  })
}

describe('SecuritiesPage — dividends', () => {
  it('shows each holding’s dividend per share, annual dividend in CHF and dividend yield', async () => {
    mockLoad({ rollup: ONE_HOLDING, dividends: portfolioDividends([tickerDividend('AMZN')]) })

    render(<SecuritiesPage />)

    await screen.findByText('1.50 USD')
    const row = holdingsRow('AMZN')
    expect(within(row).getByText('1.50 USD')).toBeInTheDocument()
    expect(within(row).getByText('1.35')).toBeInTheDocument()
    expect(within(row).getByText('1.36 %')).toBeInTheDocument()
  })

  it('shows zeros for a holding that pays no dividend', async () => {
    const nonPayer = tickerDividend('AMZN', {
      annualDividendPerShareNative: 0,
      annualDividendNative: 0,
      annualDividendCHF: 0,
      dividendYieldPct: 0,
    })
    mockLoad({ rollup: ONE_HOLDING, dividends: portfolioDividends([nonPayer]) })

    render(<SecuritiesPage />)

    await screen.findByText('0.00 USD')
    const row = holdingsRow('AMZN')
    expect(within(row).getByText('0.00')).toBeInTheDocument()
    expect(within(row).getByText('0.00 %')).toBeInTheDocument()
  })

  it('shows a dash in each dividend cell when the holding has no dividend data', async () => {
    const noData = tickerDividend('AMZN', {
      annualDividendPerShareNative: null,
      annualDividendNative: null,
      annualDividendCHF: null,
      dividendYieldPct: null,
    })
    mockLoad({ rollup: ONE_HOLDING, dividends: portfolioDividends([noData]) })

    render(<SecuritiesPage />)

    await screen.findByText('123.45 CHF')
    expect(within(holdingsRow('AMZN')).getAllByText('—')).toHaveLength(3)
  })

  it('explains in the summary card tooltip that the total covers the last 12 months', async () => {
    mockLoad({ rollup: ONE_HOLDING, dividends: portfolioDividends([tickerDividend('AMZN')]) })

    render(<SecuritiesPage />)

    await screen.findByText('123.45 CHF')
    expect(dividendsCard()).toHaveAttribute('title', expect.stringContaining('last 12 months'))
  })

  it('shows the trailing 12-month dividend total and portfolio yield in the summary card', async () => {
    mockLoad({ rollup: ONE_HOLDING, dividends: portfolioDividends([tickerDividend('AMZN')]) })

    render(<SecuritiesPage />)

    await screen.findByText('123.45 CHF')
    expect(within(dividendsCard()).getByText('123.45 CHF')).toBeInTheDocument()
    expect(within(dividendsCard()).getByText('yield 2.50 %')).toBeInTheDocument()
  })

  it('omits the yield caption when the portfolio yield is unknown', async () => {
    mockLoad({
      rollup: ONE_HOLDING,
      dividends: portfolioDividends([tickerDividend('AMZN')], { portfolioDividendYieldPct: null }),
    })

    render(<SecuritiesPage />)

    await screen.findByText('123.45 CHF')
    expect(within(dividendsCard()).queryByText(/yield/)).not.toBeInTheDocument()
  })

  it('keeps the page and shows dashes when /portfolio-dividends returns an error status', async () => {
    mockLoadWithFailingDividends(() => Promise.resolve(jsonResponse({}, false, 500)))

    render(<SecuritiesPage />)

    await waitFor(() => expect(apiFetchMock).toHaveBeenCalledWith('/portfolio-dividends'))
    await screen.findByRole('link', { name: 'AMZN' })
    expect(screen.getByText('Cost Basis')).toBeInTheDocument()
    expect(within(dividendsCard()).getByText('—')).toBeInTheDocument()
    expect(within(holdingsRow('AMZN')).getAllByText('—')).toHaveLength(3)
  })

  it('keeps the page and shows dashes when the /portfolio-dividends request rejects at the network level', async () => {
    mockLoadWithFailingDividends(() => Promise.reject(new Error('dividends down')))

    render(<SecuritiesPage />)

    await waitFor(() => expect(apiFetchMock).toHaveBeenCalledWith('/portfolio-dividends'))
    await screen.findByRole('link', { name: 'AMZN' })
    expect(screen.queryByText('dividends down')).not.toBeInTheDocument()
    expect(within(dividendsCard()).getByText('—')).toBeInTheDocument()
    expect(within(holdingsRow('AMZN')).getAllByText('—')).toHaveLength(3)
  })

  it('fetches dividends without forcing a price refresh when live prices are refreshed', async () => {
    mockLoad({ rollup: ONE_HOLDING, dividends: portfolioDividends([tickerDividend('AMZN')]) })

    render(<SecuritiesPage />)
    await screen.findByText('123.45 CHF')
    fireEvent.click(screen.getByRole('button', { name: 'Refresh (live prices)' }))

    await waitFor(() => expect(dividendsCallCount()).toBe(2))
    expect(apiFetchMock).toHaveBeenCalledWith('/portfolio-rollup?refresh=true')
    expect(apiFetchMock).not.toHaveBeenCalledWith('/portfolio-dividends?refresh=true')
  })

  it('keeps the last loaded dividends when a refresh fails to load them', async () => {
    mockLoad({ rollup: ONE_HOLDING, dividends: portfolioDividends([tickerDividend('AMZN')]) })
    render(<SecuritiesPage />)
    await screen.findByText('123.45 CHF')
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    mockLoadWithFailingDividends(() => Promise.reject(new Error('dividends down')))

    fireEvent.click(screen.getByRole('button', { name: 'Refresh (live prices)' }))
    await waitFor(() => expect(consoleError).toHaveBeenCalledWith('Portfolio dividends load error:', expect.any(Error)))
    await act(async () => {})

    expect(within(dividendsCard()).getByText('123.45 CHF')).toBeInTheDocument()
    expect(within(holdingsRow('AMZN')).getByText('1.50 USD')).toBeInTheDocument()
  })

  it('re-enables Refresh once the rollup is in, without waiting for dividends', async () => {
    mockLoadWithFailingDividends(() => new Promise(() => {}))

    render(<SecuritiesPage />)

    await screen.findByRole('link', { name: 'AMZN' })
    expect(screen.getByRole('button', { name: 'Refresh (live prices)' })).toBeEnabled()
  })

  it('shows how much of the portfolio the dividend total covers when coverage is partial', async () => {
    mockLoad({ rollup: ONE_HOLDING, dividends: portfolioDividends([tickerDividend('AMZN')], { coveredPercent: 87.6 }) })

    render(<SecuritiesPage />)

    await screen.findByText('123.45 CHF')
    expect(within(dividendsCard()).getByText('covers 87% of holdings')).toBeInTheDocument()
  })

  it('omits the coverage caption when every holding is covered', async () => {
    mockLoad({ rollup: ONE_HOLDING, dividends: portfolioDividends([tickerDividend('AMZN')]) })

    render(<SecuritiesPage />)

    await screen.findByText('123.45 CHF')
    expect(within(dividendsCard()).queryByText(/covers/)).not.toBeInTheDocument()
  })

  it('sorts holdings without dividend data last when sorting by annual dividend ascending', async () => {
    renderHoldingsWithSparseDividends()
    await screen.findByText('123.45 CHF')

    fireEvent.click(screen.getByRole('button', { name: 'Annual Div. (CHF)' }))

    expect(holdingsTickerOrder()).toEqual(['AAPL', 'AMZN', 'MSFT', 'NVDA'])
  })

  it('sorts holdings without dividend data last when sorting by annual dividend descending', async () => {
    renderHoldingsWithSparseDividends()
    await screen.findByText('123.45 CHF')

    fireEvent.click(screen.getByRole('button', { name: 'Annual Div. (CHF)' }))
    fireEvent.click(screen.getByRole('button', { name: 'Annual Div. (CHF) ↑' }))

    expect(holdingsTickerOrder()).toEqual(['AMZN', 'AAPL', 'MSFT', 'NVDA'])
  })
})

function dividendsCallCount() {
  return apiFetchMock.mock.calls.filter(([path]) => String(path).startsWith('/portfolio-dividends')).length
}

function renderHoldingsWithSparseDividends() {
  mockLoad({
    rollup: { ...EMPTY_ROLLUP, openTickers: ['AMZN', 'MSFT', 'AAPL', 'NVDA'].map(openPosition), totalMarketValueCHF: 396 },
    dividends: portfolioDividends([
      tickerDividend('AMZN', { annualDividendCHF: 1.35 }),
      tickerDividend('MSFT', { annualDividendCHF: null }),
      tickerDividend('AAPL', { annualDividendCHF: 0 }),
    ]),
  })
  render(<SecuritiesPage />)
}

function holdingsTickerOrder() {
  return screen.getAllByRole('link').map((link) => link.textContent)
}
