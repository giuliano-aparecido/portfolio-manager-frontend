import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchPortfolioDividendsOrNull } from './fetchPortfolioDividends'

const apiFetchMock = vi.fn()
vi.mock('@/lib/apiFetch', () => ({
  apiFetch: (...args: unknown[]) => apiFetchMock(...args),
}))

function jsonResponse(body: unknown, ok = true, status = 200) {
  return { ok, status, json: async () => body }
}

const DIVIDENDS = {
  tickers: [],
  totalAnnualDividendCHF: 12.5,
  portfolioDividendYieldPct: 1.2,
  coveredPercent: 100,
  uncoveredTickers: [],
  priceErrors: [],
}

beforeEach(() => {
  apiFetchMock.mockReset()
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

describe('fetchPortfolioDividendsOrNull', () => {
  it('returns the dividends, fetched without forcing a price refresh', async () => {
    apiFetchMock.mockResolvedValue(jsonResponse(DIVIDENDS))

    expect(await fetchPortfolioDividendsOrNull()).toEqual(DIVIDENDS)
    expect(apiFetchMock).toHaveBeenCalledWith('/portfolio-dividends')
  })

  it('returns null on an error status', async () => {
    apiFetchMock.mockResolvedValue(jsonResponse({ error: 'boom' }, false, 500))

    expect(await fetchPortfolioDividendsOrNull()).toBeNull()
  })

  it('returns null when the request rejects', async () => {
    apiFetchMock.mockRejectedValue(new Error('network down'))

    expect(await fetchPortfolioDividendsOrNull()).toBeNull()
  })

  it('returns null when the body is not JSON', async () => {
    apiFetchMock.mockResolvedValue({ ok: true, status: 200, json: async () => Promise.reject(new SyntaxError('bad json')) })

    expect(await fetchPortfolioDividendsOrNull()).toBeNull()
  })

  it('returns null for a successful response without a numeric total', async () => {
    apiFetchMock.mockResolvedValue(jsonResponse({ ...DIVIDENDS, totalAnnualDividendCHF: '12.5' }))

    expect(await fetchPortfolioDividendsOrNull()).toBeNull()
  })

  it('returns null for a successful response without a tickers list', async () => {
    apiFetchMock.mockResolvedValue(jsonResponse({ ...DIVIDENDS, tickers: null }))

    expect(await fetchPortfolioDividendsOrNull()).toBeNull()
  })
})
