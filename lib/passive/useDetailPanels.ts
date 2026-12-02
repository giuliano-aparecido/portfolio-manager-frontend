import { useFlag } from '@/lib/useFlag'
import { useAddOrEdit } from '@/lib/useAddOrEdit'
import type { PassiveTransactionRow } from './types'

export function useDetailPanels(reload: () => void) {
  const editInvestment = useFlag()
  const recurringDepositForm = useFlag()
  const transactions = useAddOrEdit<PassiveTransactionRow>()

  function handleFormSaved() {
    editInvestment.close()
    recurringDepositForm.close()
    transactions.addForm.close()
    transactions.closeEditing()
    reload()
  }

  return { editInvestment, recurringDepositForm, transactions, handleFormSaved }
}

export type DetailPanels = ReturnType<typeof useDetailPanels>
