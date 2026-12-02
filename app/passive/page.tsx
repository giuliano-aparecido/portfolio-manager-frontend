'use client'

import { usePassiveRollup, useRollupForms } from '@/lib/passive/usePassiveRollup'
import FxErrorsPanel from '@/components/passive/FxErrorsPanel'
import RollupFormPanels from '@/components/passive/RollupFormPanels'
import RollupHeader from '@/components/passive/RollupHeader'
import RollupTable from '@/components/passive/RollupTable'
import RollupTotals from '@/components/passive/RollupTotals'

export default function PassiveInvestmentPage() {
  const rollup = usePassiveRollup()
  const forms = useRollupForms(() => rollup.load(false))
  return (
    <div className="max-w-6xl mx-auto p-6">
      <RollupHeader isLoading={rollup.isLoading} onAddInvestment={forms.startAdding} onRefresh={() => rollup.load(true)} />
      <RollupFormPanels forms={forms} />
      {rollup.error && <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md text-red-800 text-sm">{rollup.error}</div>}
      {rollup.isLoading && !rollup.data && <p className="text-gray-500">Loading…</p>}
      {rollup.data && (
        <>
          <RollupTotals rollup={rollup.data} />
          <RollupTable rows={rollup.data.rows} onEdit={forms.startEditing} onDelete={rollup.deleteRow} />
          <FxErrorsPanel fxErrors={rollup.data.fxErrors} />
        </>
      )}
    </div>
  )
}
