import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { balancesWithFxError } from '@/lib/passive/balances'
import type { PassiveInvestmentDetail, PassiveTransactionRow } from '@/lib/passive/types'
import type { DetailPanels } from '@/lib/passive/useDetailPanels'
import BalancesTable from './BalancesTable'
import DetailFormPanels from './DetailFormPanels'
import InvestmentHeader from './InvestmentHeader'
import RecurringDepositPanel from './RecurringDepositPanel'
import TotalsCards from './TotalsCards'
import TransactionsTable from './TransactionsTable'

export interface DetailActions {
  deleteTransaction: (transaction: PassiveTransactionRow) => void
  deleteRecurringDeposit: () => void
}

function InvestmentSections({
  investment,
  panels,
  actions,
}: {
  investment: PassiveInvestmentDetail
  panels: DetailPanels
  actions: DetailActions
}) {
  const fxFailures = balancesWithFxError(investment.balances)
  return (
    <>
      <TotalsCards investment={investment} hasFxFailures={fxFailures.length > 0} />
      <BalancesTable investment={investment} fxFailures={fxFailures} />
      <RecurringDepositPanel
        investmentId={investment.id}
        deposit={investment.recurringDeposit}
        form={panels.recurringDepositForm}
        onSaved={panels.handleFormSaved}
        onDelete={actions.deleteRecurringDeposit}
      />
      {investment.notes && <div className="mb-6 p-4 bg-white rounded-lg shadow text-sm text-gray-700">{investment.notes}</div>}
      <TransactionsTable
        transactions={investment.transactions}
        onEdit={panels.transactions.startEditing}
        onDelete={actions.deleteTransaction}
      />
    </>
  )
}

export default function InvestmentDetailView({
  investment,
  error,
  panels,
  actions,
}: {
  investment: PassiveInvestmentDetail
  error: string
  panels: DetailPanels
  actions: DetailActions
}) {
  const router = useRouter()
  return (
    <div className="max-w-6xl mx-auto p-6">
      <Link href="/passive" className="text-sm text-blue-600">
        ← Back to passive investments
      </Link>
      <InvestmentHeader
        investment={investment}
        onEditInvestment={panels.editInvestment.toggle}
        onAddTransaction={panels.transactions.startAdding}
      />
      <DetailFormPanels investment={investment} panels={panels} onInvestmentDeleted={() => router.push('/passive')} />
      {error && <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md text-red-800 text-sm">{error}</div>}
      <InvestmentSections investment={investment} panels={panels} actions={actions} />
    </div>
  )
}
