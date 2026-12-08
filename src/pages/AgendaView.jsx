import { useState } from 'react'
import { useTareas } from '../hooks/useTareas.js'
import { useCultivos } from '../hooks/useCultivos.js'
import { useZonas } from '../hooks/useZonas.js'
import CalendarioAgenda from '../components/CalendarioAgenda.jsx'
import AlertasAgenda from '../components/AlertasAgenda.jsx'
import TareaModal from '../components/TareaModal.jsx'
import TareaBadge from '../components/TareaBadge.jsx'
import { nextOccurrence, formatFechaCorta } from '../utils.js'

export default function AgendaView() {
  const { tareas, loading, addTarea, editTarea, removeTarea, toggleHecho, dismissTarea } = useTareas()
  const { cultivos } = useCultivos()
  const { zonas } = useZonas()
  const [modalTarea, setModalTarea] = useState(null)
  const [daySheet, setDaySheet] = useState(null)

  const pendientesOrdenadas = tareas
    .filter(t => t.estado === 'pendiente')
    .map(t => ({ tarea: t, fecha: nextOccurrence(t) }))
    .filter(x => x.fecha)
    .sort((a, b) => a.fecha.localeCompare(b.fecha))

  async function handleSave(data) {
    if (modalTarea?.id) await editTarea(modalTarea.id, data)
    else await addTarea(data)
  }

  return (
    <div className="p-4 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-gray-900">📅 Agenda de procesos</h1>
        <button onClick={() => setModalTarea({})}
          className="px-3 py-2 rounded-lg bg-green-700 hover:bg-green-800 text-white text-sm font-semibold">
          + Nueva tarea
        </button>
      </div>

      <AlertasAgenda tareas={tareas} onTareaClick={setModalTarea} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <CalendarioAgenda
          tareas={tareas}
          onDayClick={(ymd, items) => setDaySheet({ ymd, items })}
          onTareaClick={setModalTarea}
        />

        <div className="bg-white rounded-xl border border-gray-100 p-3">
          <h2 className="font-bold text-gray-800 mb-2 text-sm">Próximas tareas</h2>
          {loading && <p className="text-sm text-gray-400">Cargando…</p>}
          {!loading && !pendientesOrdenadas.length && <p className="text-sm text-gray-400">Sin tareas pendientes.</p>}
          <div className="space-y-2">
            {pendientesOrdenadas.map(({ tarea, fecha }) => (
              <button key={tarea.id} onClick={() => setModalTarea(tarea)}
                className="w-full flex items-center justify-between gap-2 text-left px-2 py-2 rounded-lg hover:bg-gray-50">
                <div>
                  <p className="text-sm font-semibold text-gray-800">{tarea.titulo}</p>
                  <p className="text-xs text-gray-400">{formatFechaCorta(fecha)}</p>
                </div>
                <TareaBadge fecha={fecha} compact />
              </button>
            ))}
          </div>
        </div>
      </div>

      {daySheet && (
        <div className="fixed inset-0 z-[55] flex items-end justify-center bg-black/30" onClick={() => setDaySheet(null)}>
          <div className="w-full sm:max-w-md bg-white rounded-t-2xl p-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-bold text-gray-800">{formatFechaCorta(daySheet.ymd)}</h3>
              <button onClick={() => setDaySheet(null)} className="text-gray-400 text-xl leading-none">×</button>
            </div>
            {!daySheet.items.length && <p className="text-sm text-gray-400">Sin tareas este día.</p>}
            {daySheet.items.map(t => (
              <button key={t.id} onClick={() => { setDaySheet(null); setModalTarea(t) }}
                className="w-full text-left px-2 py-2 rounded-lg hover:bg-gray-50 text-sm font-medium text-gray-700">
                {t.titulo}
              </button>
            ))}
          </div>
        </div>
      )}

      {modalTarea && (
        <TareaModal
          tarea={modalTarea}
          cultivos={cultivos}
          zonas={zonas}
          onSave={handleSave}
          onDelete={removeTarea}
          onToggleHecho={toggleHecho}
          onDismiss={dismissTarea}
          onClose={() => setModalTarea(null)}
        />
      )}
    </div>
  )
}
