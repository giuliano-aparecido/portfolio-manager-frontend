export interface PassiveTransactionRow {
  id: number
  date: string
  type: string
  currency: string
  amountNative: number
  notes: string | null
}

export interface PassiveRecurringDepositInfo {
  id: number
  currency: string
  amountNative: number
  startDate: string
  frequency: string
  endDate: string | null
  notes: string | null
}

export interface PassiveBalance {
  currency: string
  costBasisNative: number
  marketValueNative: number
  unrealizedGainNative: number
  gainLossPct: number | null
  gainLossUpdatedAt: string | null
  fxRateToCHF: number | null
  costBasisCHF: number | null
  marketValueCHF: number | null
  unrealizedGainCHF: number | null
  fxError: string | null
}

export interface GainLossForCurrency {
  currency: string
  gainLossPct: number | null
}

export interface PassiveInvestmentDetail {
  id: number
  name: string
  type: string
  currency: string
  costBasisCHF: number
  marketValueCHF: number
  unrealizedGainCHF: number
  balances: PassiveBalance[]
  notes: string | null
  transactions: PassiveTransactionRow[]
  recurringDeposit: PassiveRecurringDepositInfo | null
}

export interface PassiveInvestmentRollupRow {
  id: number
  name: string
  type: string
  currency: string
  currencies: string[]
  costBasisCHF: number
  marketValueCHF: number
  unrealizedGainCHF: number
  notes: string | null
}

export interface PassiveFxError {
  currency: string
  error: string
  affectedInvestments: string[]
}

export interface PassiveRollup {
  rows: PassiveInvestmentRollupRow[]
  fxErrors: PassiveFxError[]
  totalCostBasisCHF: number
  totalMarketValueCHF: number
  totalUnrealizedGainCHF: number
}
