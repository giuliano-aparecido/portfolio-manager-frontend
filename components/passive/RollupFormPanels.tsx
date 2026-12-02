import type { RollupForms } from '@/lib/passive/usePassiveRollup'
import PassiveInvestmentForm from '@/components/PassiveInvestmentForm'

export default function RollupFormPanels({ forms }: { forms: RollupForms }) {
  return (
    <>
      {forms.addForm.isOn && <PassiveInvestmentForm key="add" onSaved={forms.handleSaved} onCancel={forms.addForm.close} />}
      {forms.editing && (
        <PassiveInvestmentForm
          key={forms.editing.id}
          existing={forms.editing}
          onSaved={forms.handleSaved}
          onCancel={forms.closeEditing}
          onDeleted={forms.handleSaved}
        />
      )}
    </>
  )
}
