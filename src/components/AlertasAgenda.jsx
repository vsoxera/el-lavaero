import { useState } from 'react'
import { nextOccurrence, daysDiff } from '../utils.js'

const STORAGE_KEY = 'el_lavaero_alertas_dismissed'

function loadDismissed() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return new Set()
    const { date, keys } = JSON.parse(raw)
    if (date !== new Date().toISOString().slice(0, 10)) return new Set()
    return new Set(keys)
  } catch { return new Set() }
}

function saveDismissed(set) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ date: new Date().toISOString().slice(0, 10), keys: [...set] }))
}

export default function AlertasAgenda({ tareas, onTareaClick }) {
  const [dismissed, setDismissed] = useState(() => loadDismissed())

  function dismiss(key) {
    const next = new Set(dismissed)
    next.add(key)
    setDismissed(next)
    saveDismissed(next)
  }

  const pendientes = tareas
    .filter(t => t.estado === 'pendiente')
    .map(t => ({ tarea: t, fecha: nextOccurrence(t) }))
    .filter(x => x.fecha)

  const vencidas = pendientes.filter(x => daysDiff(x.fecha) < 0)
  const hoy = pendientes.filter(x => daysDiff(x.fecha) === 0)
  const proximas = pendientes.filter(x => { const d = daysDiff(x.fecha); return d > 0 && d <= 2 })

  const hasAlerts = vencidas.length || hoy.length || proximas.length
  if (!hasAlerts) return null

  return (
    <div className="flex flex-col gap-1 mb-3">
      {!dismissed.has('vencidas') && vencidas.length > 0 && (
        <Alert color="red" icon="🚨" title={`${vencidas.length} vencida${vencidas.length > 1 ? 's' : ''}`} onDismiss={() => dismiss('vencidas')}>
          {vencidas.map(({ tarea }) => (
            <button key={tarea.id} onClick={() => onTareaClick(tarea)} className="underline hover:no-underline mr-2">{tarea.titulo}</button>
          ))}
        </Alert>
      )}
      {!dismissed.has('hoy') && hoy.length > 0 && (
        <Alert color="orange" icon="🔔" title={`Hoy${hoy.length > 1 ? ` (${hoy.length})` : ''}`} onDismiss={() => dismiss('hoy')}>
          {hoy.map(({ tarea }) => (
            <button key={tarea.id} onClick={() => onTareaClick(tarea)} className="underline hover:no-underline mr-2">{tarea.titulo}</button>
          ))}
        </Alert>
      )}
      {!dismissed.has('proximas') && proximas.length > 0 && (
        <Alert color="yellow" icon="⏳" title="En 2 días" onDismiss={() => dismiss('proximas')}>
          {proximas.map(({ tarea }) => (
            <button key={tarea.id} onClick={() => onTareaClick(tarea)} className="underline hover:no-underline mr-2">{tarea.titulo}</button>
          ))}
        </Alert>
      )}
    </div>
  )
}

function Alert({ color, icon, title, children, onDismiss }) {
  const colors = {
    red: 'bg-red-50 border-red-200 text-red-700',
    orange: 'bg-orange-50 border-orange-200 text-orange-700',
    yellow: 'bg-yellow-50 border-yellow-200 text-yellow-700',
  }
  const dismissColors = {
    red: 'hover:bg-red-100 text-red-400 hover:text-red-600',
    orange: 'hover:bg-orange-100 text-orange-400 hover:text-orange-600',
    yellow: 'hover:bg-yellow-100 text-yellow-500 hover:text-yellow-700',
  }
  return (
    <div className={`flex items-start gap-2 px-3 py-1.5 rounded-lg border text-[11.5px] leading-snug ${colors[color]}`}>
      <span className="shrink-0 text-[13px] mt-0.5">{icon}</span>
      <span className="font-bold shrink-0 mt-0.5">{title}:</span>
      <span className="flex-1 min-w-0 flex flex-wrap gap-x-0.5 gap-y-0.5">{children}</span>
      <button onClick={onDismiss} title="Marcar como visto (hasta mañana)"
        className={`shrink-0 ml-1 mt-0.5 w-5 h-5 rounded-full flex items-center justify-center transition-colors ${dismissColors[color]}`}>
        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
        </svg>
      </button>
    </div>
  )
}
