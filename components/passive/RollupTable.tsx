import Link from 'next/link'
import { fmt, gainClass } from '@/lib/format'
import type { PassiveInvestmentRollupRow } from '@/lib/passive/types'
import EmptyTableRow from './EmptyTableRow'

const ROLLUP_COLUMNS = [
  { label: 'Name', alignClass: 'text-left' },
  { label: 'Type', alignClass: 'text-left' },
  { label: 'Currencies', alignClass: 'text-left' },
  { label: 'Market Value (CHF)', alignClass: 'text-right' },
  { label: 'Unrealized G/L (CHF)', alignClass: 'text-right' },
  { label: 'Notes', alignClass: 'text-left' },
  { label: 'Actions', alignClass: 'text-right' },
]

type RowHandler = (row: PassiveInvestmentRollupRow) => void

function RowActions({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) {
  return (
    <>
      <button onClick={onEdit} className="text-blue-600 text-xs mr-3">
        Edit
      </button>
      <button onClick={onDelete} className="text-red-600 text-xs">
        Delete
      </button>
    </>
  )
}

function RollupRow({ row, onEdit, onDelete }: { row: PassiveInvestmentRollupRow; onEdit: RowHandler; onDelete: RowHandler }) {
  return (
    <tr className="hover:bg-gray-50">
      <td className="px-4 py-3 font-semibold text-blue-600">
        <Link href={`/passive/${row.id}`} className="hover:underline">
          {row.name}
        </Link>
      </td>
      <td className="px-4 py-3 text-gray-600">{row.type}</td>
      <td className="px-4 py-3 text-gray-600">{row.currencies.join(', ')}</td>
      <td className="px-4 py-3 text-right font-mono text-gray-900">{fmt(row.marketValueCHF)}</td>
      <td className={`px-4 py-3 text-right font-mono ${gainClass(row.unrealizedGainCHF)}`}>{fmt(row.unrealizedGainCHF)}</td>
      <td className="px-4 py-3 text-gray-600">{row.notes || ''}</td>
      <td className="px-4 py-3 text-right">
        <RowActions onEdit={() => onEdit(row)} onDelete={() => onDelete(row)} />
      </td>
    </tr>
  )
}

function RollupHead() {
  return (
    <thead className="bg-gray-100 border-b-2 border-gray-200">
      <tr>
        {ROLLUP_COLUMNS.map(({ label, alignClass }) => (
          <th key={label} className={`px-4 py-3 ${alignClass} font-semibold text-gray-900`}>
            {label}
          </th>
        ))}
      </tr>
    </thead>
  )
}

export default function RollupTable({
  rows,
  onEdit,
  onDelete,
}: {
  rows: PassiveInvestmentRollupRow[]
  onEdit: RowHandler
  onDelete: RowHandler
}) {
  return (
    <div className="bg-white rounded-lg shadow overflow-x-auto mb-8">
      <table className="w-full text-sm">
        <RollupHead />
        <tbody className="divide-y divide-gray-200">
          {rows.map((row) => (
            <RollupRow key={row.id} row={row} onEdit={onEdit} onDelete={onDelete} />
          ))}
          {rows.length === 0 && <EmptyTableRow colSpan={7} message="No passive investments yet." />}
        </tbody>
      </table>
    </div>
  )
}
