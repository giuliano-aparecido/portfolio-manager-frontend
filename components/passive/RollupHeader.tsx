export default function RollupHeader({
  isLoading,
  onAddInvestment,
  onRefresh,
}: {
  isLoading: boolean
  onAddInvestment: () => void
  onRefresh: () => void
}) {
  return (
    <div className="flex items-center justify-between mb-6">
      <h1 className="text-2xl font-bold text-gray-900">Passive Investment</h1>
      <div className="flex gap-2">
        <button onClick={onAddInvestment} className="px-4 py-2 border border-gray-300 rounded-md text-sm text-gray-700">
          Add investment
        </button>
        <button
          onClick={onRefresh}
          disabled={isLoading}
          className="px-4 py-2 bg-gray-900 text-white rounded-md text-sm disabled:opacity-50"
        >
          {isLoading ? 'Refreshing…' : 'Refresh (FX rates)'}
        </button>
      </div>
    </div>
  )
}
