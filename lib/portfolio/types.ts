export interface OpenTickerRollup {
  ticker: string
  category: string
  nativeCurrency: string
  currentShares: number
  costBasisNative: number
  costBasisCHF: number
  currentPriceNative: number
  currentFxRateToCHF: number
  marketValueNative: number
  marketValueCHF: number
  unrealizedGainNative: number
  unrealizedGainCHF: number
  dividendsCHF: number
  priceTimestamp: string
  priceSource: string
  dailyChangePercent: number
  dailyChange: number
}

export interface ClosedTickerRollup {
  ticker: string
  dividendsCHF: number
  realizedGainCHF: number
}

export interface TickerPriceError {
  ticker: string
  error: string
}

export interface PortfolioRollup {
  openTickers: OpenTickerRollup[]
  closedTickers: ClosedTickerRollup[]
  priceErrors: TickerPriceError[]
  totalCostBasisCHF: number
  totalMarketValueCHF: number
  totalUnrealizedGainCHF: number
  totalDividendsCHF: number
  totalRealizedGainCHF: number
  // Annualized money-weighted return (XIRR); null when not meaningful.
  xirrPct: number | null
  // Days of history the XIRR rests on (to caveat a short one).
  xirrSpanDays: number | null
}

// A null amount or yield means no dividend data; 0 means a non-payer.
export interface TickerDividend {
  ticker: string
  nativeCurrency: string
  annualDividendPerShareNative: number | null
  annualDividendNative: number | null
  annualDividendCHF: number | null
  dividendYieldPct: number | null
}

export interface PortfolioDividends {
  tickers: TickerDividend[]
  totalAnnualDividendCHF: number
  portfolioDividendYieldPct: number | null
  coveredPercent: number
  uncoveredTickers: string[]
  priceErrors: TickerPriceError[]
}
