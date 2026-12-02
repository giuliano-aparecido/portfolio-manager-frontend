export default function StatCard({
  label,
  value,
  valueClass = 'text-gray-900',
  className = '',
}: {
  label: string
  value: string
  valueClass?: string
  className?: string
}) {
  return (
    <div className={`bg-white rounded-lg shadow p-4 ${className}`.trim()}>
      <div className="text-xs text-gray-500 uppercase">{label}</div>
      <div className={`text-lg font-mono font-semibold ${valueClass}`}>{value}</div>
    </div>
  )
}
