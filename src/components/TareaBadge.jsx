import { daysDiff } from '../utils.js'

export default function TareaBadge({ fecha, compact = false }) {
  if (!fecha) return null
  const days = daysDiff(fecha)

  let cls, label
  if (days < 0) {
    cls = 'bg-red-100 text-red-700 border border-red-300'
    label = compact ? `${Math.abs(days)}d venc.` : `Vencida hace ${Math.abs(days)} día${Math.abs(days) !== 1 ? 's' : ''}`
  } else if (days === 0) {
    cls = 'bg-red-100 text-red-700 border border-red-300'
    label = 'Hoy'
  } else if (days <= 2) {
    cls = 'bg-yellow-100 text-yellow-700 border border-yellow-300'
    label = compact ? `${days}d` : `En ${days} día${days !== 1 ? 's' : ''}`
  } else if (days <= 7) {
    cls = 'bg-blue-50 text-blue-600 border border-blue-200'
    label = compact ? `${days}d` : `En ${days} días`
  } else {
    cls = 'bg-gray-100 text-gray-500 border border-gray-200'
    label = compact ? `${days}d` : `En ${days} días`
  }

  return (
    <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${cls}`}>
      {days <= 2 && <span>⚠️</span>}
      {label}
    </span>
  )
}
