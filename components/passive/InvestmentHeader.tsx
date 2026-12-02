import type { PassiveInvestmentDetail } from '@/lib/passive/types'

export default function InvestmentHeader({
  investment,
  onEditInvestment,
  onAddTransaction,
}: {
  investment: PassiveInvestmentDetail
  onEditInvestment: () => void
  onAddTransaction: () => void
}) {
  const currencies = investment.balances.map((b) => b.currency).join(', ') || investment.currency
  return (
    <div className="flex items-center justify-between mt-4 mb-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{investment.name}</h1>
        <p className="text-sm text-gray-500">
          {investment.type} · {currencies}
        </p>
      </div>
      <div className="flex gap-2">
        <button onClick={onEditInvestment} className="px-4 py-2 border border-gray-300 rounded-md text-sm text-gray-700">
          Edit investment
        </button>
        <button onClick={onAddTransaction} className="px-4 py-2 bg-gray-900 text-white rounded-md text-sm">
          Add transaction
        </button>
      </div>
    </div>
  )
}
