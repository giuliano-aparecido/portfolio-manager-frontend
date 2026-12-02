import { fmt, toDateInput } from '@/lib/format'
import type { PassiveTransactionRow } from '@/lib/passive/types'
import { sortRows, useSortState } from '@/lib/sortRows'
import SortHeader from '@/components/SortHeader'
import EmptyTableRow from './EmptyTableRow'

type SortKey = 'date' | 'type' | 'currency' | 'amount'

const ALIGN_CLASS = { left: 'text-left', right: 'text-right' }

const SORT_COLUMNS: { key: SortKey; label: string; align: 'left' | 'right' }[] = [
  { key: 'date', label: 'Date', align: 'left' },
  { key: 'type', label: 'Type', align: 'left' },
  { key: 'currency', label: 'Currency', align: 'left' },
  { key: 'amount', label: 'Amount', align: 'right' },
]

const SORT_ACCESSORS = {
  date: (t: PassiveTransactionRow) => t.date,
  type: (t: PassiveTransactionRow) => t.type,
  currency: (t: PassiveTransactionRow) => t.currency,
  amount: (t: PassiveTransactionRow) => t.amountNative,
}

function TransactionRow({
  transaction,
  onEdit,
  onDelete,
}: {
  transaction: PassiveTransactionRow
  onEdit: (transaction: PassiveTransactionRow) => void
  onDelete: (transaction: PassiveTransactionRow) => void
}) {
  return (
    <tr className="hover:bg-gray-50">
      <td className="px-4 py-3 text-gray-900">{toDateInput(transaction.date)}</td>
      <td className="px-4 py-3 text-gray-900">{transaction.type}</td>
      <td className="px-4 py-3 text-gray-900">{transaction.currency}</td>
      <td className="px-4 py-3 text-right font-mono text-gray-900">
        {fmt(transaction.amountNative)} {transaction.currency}
      </td>
      <td className="px-4 py-3 text-gray-600">{transaction.notes || ''}</td>
      <td className="px-4 py-3 text-right">
        <button onClick={() => onEdit(transaction)} className="text-blue-600 text-xs mr-3">
          Edit
        </button>
        <button onClick={() => onDelete(transaction)} className="text-red-600 text-xs">
          Delete
        </button>
      </td>
    </tr>
  )
}

function TransactionsHead({
  sortKey,
  sortDir,
  onSort,
}: {
  sortKey: SortKey
  sortDir: 'asc' | 'desc'
  onSort: (key: SortKey) => void
}) {
  return (
    <thead className="bg-gray-100 border-b-2 border-gray-200">
      <tr>
        {SORT_COLUMNS.map(({ key, label, align }) => (
          <th key={key} className={`px-4 py-3 ${ALIGN_CLASS[align]}`}>
            <SortHeader label={label} active={sortKey === key} dir={sortDir} onClick={() => onSort(key)} align={align} />
          </th>
        ))}
        <th className="px-4 py-3 text-left font-semibold text-gray-900">Note</th>
        <th className="px-4 py-3 text-right font-semibold text-gray-900">Actions</th>
      </tr>
    </thead>
  )
}

export default function TransactionsTable({
  transactions,
  onEdit,
  onDelete,
}: {
  transactions: PassiveTransactionRow[]
  onEdit: (transaction: PassiveTransactionRow) => void
  onDelete: (transaction: PassiveTransactionRow) => void
}) {
  const [sortKey, sortDir, toggleSort] = useSortState<SortKey>('date', 'desc')
  const sorted = sortRows(transactions, sortKey, sortDir, SORT_ACCESSORS)
  return (
    <div className="bg-white rounded-lg shadow overflow-x-auto mb-8">
      <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase border-b">Transactions</div>
      <table className="w-full text-sm">
        <TransactionsHead sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} />
        <tbody className="divide-y divide-gray-200">
          {sorted.map((t) => (
            <TransactionRow key={t.id} transaction={t} onEdit={onEdit} onDelete={onDelete} />
          ))}
          {transactions.length === 0 && <EmptyTableRow colSpan={6} message="No transactions yet." />}
        </tbody>
      </table>
    </div>
  )
}
