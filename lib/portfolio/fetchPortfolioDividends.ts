import { apiFetch } from '@/lib/apiFetch'
import type { PortfolioDividends } from './types'

/** Dividends are secondary, display-only data: any failure resolves to null
 * so the page that asked for them still renders. Never forces a refresh: the
 * backend flag only re-fetches prices, which the rollup loaded just before. */
export async function fetchPortfolioDividendsOrNull(): Promise<PortfolioDividends | null> {
  try {
    const res = await apiFetch('/portfolio-dividends')
    const body: unknown = res.ok ? await res.json() : null
    return isPortfolioDividends(body) ? body : null
  } catch (e) {
    console.error('Portfolio dividends load error:', e)
    return null
  }
}

function isPortfolioDividends(body: unknown): body is PortfolioDividends {
  const candidate = body as Partial<PortfolioDividends> | null
  return typeof candidate?.totalAnnualDividendCHF === 'number' && Array.isArray(candidate.tickers)
}
