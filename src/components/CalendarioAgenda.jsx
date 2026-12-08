import { useMemo, useState } from 'react'
import { toYMD, occurrencesInRange, todayYMD } from '../utils.js'

const DIAS = ['L', 'M', 'X', 'J', 'V', 'S', 'D']
const MESES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
]

export default function CalendarioAgenda({ tareas, onDayClick, onTareaClick }) {
  const [cursor, setCursor] = useState(() => new Date())

  const { weeks, monthLabel, porDia } = useMemo(() => {
    const year = cursor.getFullYear()
    const month = cursor.getMonth()
    const first = new Date(year, month, 1)
    const last = new Date(year, month + 1, 0)

    const startOffset = (first.getDay() + 6) % 7 // lunes = 0
    const gridStart = new Date(year, month, 1 - startOffset)
    const totalCells = Math.ceil((startOffset + last.getDate()) / 7) * 7

    const days = []
    for (let i = 0; i < totalCells; i++) {
      days.push(new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i))
    }

    const rangeStart = toYMD(days[0])
    const rangeEnd = toYMD(days[days.length - 1])
    const porDia = {}
    tareas.forEach(t => {
      occurrencesInRange(t, rangeStart, rangeEnd).forEach(fecha => {
        if (!porDia[fecha]) porDia[fecha] = []
        porDia[fecha].push(t)
      })
    })

    const weeks = []
    for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7))

    return { weeks, monthLabel: `${MESES[month]} ${year}`, porDia }
  }, [cursor, tareas])

  const hoy = todayYMD()

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-3">
      <div className="flex items-center justify-between mb-2">
        <button onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
          className="w-8 h-8 rounded-full hover:bg-gray-100 text-gray-500">‹</button>
        <h2 className="font-bold text-gray-800 capitalize">{monthLabel}</h2>
        <button onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
          className="w-8 h-8 rounded-full hover:bg-gray-100 text-gray-500">›</button>
      </div>

      <div className="grid grid-cols-7 text-center text-[11px] font-semibold text-gray-400 mb-1">
        {DIAS.map(d => <div key={d}>{d}</div>)}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {weeks.flat().map((day, i) => {
          const ymd = toYMD(day)
          const inMonth = day.getMonth() === cursor.getMonth()
          const items = porDia[ymd] || []
          return (
            <button key={i} onClick={() => onDayClick?.(ymd, items)}
              className={`aspect-square rounded-lg p-1 text-left flex flex-col gap-0.5 border transition-colors ${
                ymd === hoy ? 'border-green-500 bg-green-50' : 'border-transparent hover:bg-gray-50'
              } ${inMonth ? '' : 'opacity-30'}`}>
              <span className="text-[11px] font-semibold text-gray-600">{day.getDate()}</span>
              <div className="flex flex-wrap gap-0.5">
                {items.slice(0, 3).map(t => (
                  <span key={t.id} onClick={(e) => { e.stopPropagation(); onTareaClick?.(t) }}
                    className={`w-1.5 h-1.5 rounded-full ${t.estado === 'hecho' ? 'bg-gray-300' : 'bg-green-600'}`} />
                ))}
                {items.length > 3 && <span className="text-[9px] text-gray-400">+{items.length - 3}</span>}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
