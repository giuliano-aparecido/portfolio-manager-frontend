import type { PassiveInvestmentDetail } from '@/lib/passive/types'
import type { DetailPanels } from '@/lib/passive/useDetailPanels'
import PassiveInvestmentForm from '@/components/PassiveInvestmentForm'
import PassiveTransactionForm from '@/components/PassiveTransactionForm'

function TransactionFormPanels({
  investmentId,
  panels,
}: {
  investmentId: number
  panels: DetailPanels
}) {
  const { transactions } = panels
  return (
    <>
      {transactions.addForm.isOn && (
        <PassiveTransactionForm key="add" investmentId={investmentId} onSaved={panels.handleFormSaved} onCancel={transactions.addForm.close} />
      )}
      {transactions.editing && (
        <PassiveTransactionForm
          key={transactions.editing.id}
          investmentId={investmentId}
          existing={transactions.editing}
          onSaved={panels.handleFormSaved}
          onCancel={transactions.closeEditing}
        />
      )}
    </>
  )
}

export default function DetailFormPanels({
  investment,
  panels,
  onInvestmentDeleted,
}: {
  investment: PassiveInvestmentDetail
  panels: DetailPanels
  onInvestmentDeleted: () => void
}) {
  return (
    <>
      {panels.editInvestment.isOn && (
        <PassiveInvestmentForm
          key={investment.id}
          existing={investment}
          balances={investment.balances}
          onSaved={panels.handleFormSaved}
          onCancel={panels.editInvestment.close}
          onDeleted={onInvestmentDeleted}
        />
      )}
      <TransactionFormPanels investmentId={investment.id} panels={panels} />
    </>
  )
}
