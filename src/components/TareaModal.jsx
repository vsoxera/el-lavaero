import { useState } from 'react'
import { RECURRENCIA_OPTIONS } from '../constants.js'

export default function TareaModal({ tarea, cultivos, zonas, onSave, onDelete, onToggleHecho, onDismiss, onClose }) {
  const isNew = !tarea?.id
  const [form, setForm] = useState({
    titulo: tarea?.titulo || '',
    tipo: tarea?.tipo || '',
    cultivo_id: tarea?.cultivo_id || '',
    zona_id: tarea?.zona_id || '',
    fecha_inicio: tarea?.fecha_inicio || '',
    fecha_fin: tarea?.fecha_fin || '',
    recurrencia: tarea?.recurrencia || 'ninguna',
    notas: tarea?.notas || '',
  })
  const [saving, setSaving] = useState(false)

  function set(field, value) { setForm(prev => ({ ...prev, [field]: value })) }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    try {
      await onSave({
        ...form,
        cultivo_id: form.cultivo_id || null,
        zona_id: form.zona_id || null,
        fecha_fin: form.fecha_fin || null,
      })
      onClose()
    } finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-4">
      <div className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between">
          <h2 className="font-bold text-gray-900">{isNew ? 'Nueva tarea' : tarea.titulo}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-xl leading-none">×</button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-3">
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Título</label>
            <input required value={form.titulo} onChange={e => set('titulo', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Cultivo</label>
              <select value={form.cultivo_id} onChange={e => set('cultivo_id', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm">
                <option value="">—</option>
                {cultivos.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Zona</label>
              <select value={form.zona_id} onChange={e => set('zona_id', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm">
                <option value="">—</option>
                {zonas.map(z => <option key={z.id} value={z.id}>{z.nombre}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Fecha</label>
              <input required type="date" value={form.fecha_inicio} onChange={e => set('fecha_inicio', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Fecha fin (opcional)</label>
              <input type="date" value={form.fecha_fin} onChange={e => set('fecha_fin', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Recurrencia</label>
            <div className="flex flex-wrap gap-2">
              {RECURRENCIA_OPTIONS.map(r => (
                <button key={r.value} type="button" onClick={() => set('recurrencia', r.value)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${
                    form.recurrencia === r.value ? 'bg-green-700 text-white border-green-700' : 'border-gray-200 text-gray-600'
                  }`}>
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Notas</label>
            <textarea value={form.notas} onChange={e => set('notas', e.target.value)} rows={3}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm" />
          </div>

          <div className="flex gap-2 pt-2">
            <button type="submit" disabled={saving}
              className="flex-1 py-2.5 rounded-lg bg-green-700 hover:bg-green-800 text-white text-sm font-semibold disabled:opacity-50">
              {saving ? 'Guardando…' : 'Guardar'}
            </button>
            {!isNew && (
              <button type="button" onClick={() => { onDelete(tarea.id); onClose() }}
                className="px-4 py-2.5 rounded-lg border border-gray-200 text-red-500 text-sm font-medium">
                Eliminar
              </button>
            )}
          </div>

          {!isNew && (
            <div className="flex gap-2 pt-1">
              <button type="button" onClick={() => { onToggleHecho(tarea); onClose() }}
                className="flex-1 py-2 rounded-lg border border-green-200 text-green-700 text-xs font-semibold">
                {tarea.estado === 'hecho' ? 'Marcar pendiente' : 'Marcar hecho'}
              </button>
              {tarea.recurrencia !== 'ninguna' && (
                <button type="button" onClick={() => { onDismiss(tarea); onClose() }}
                  className="flex-1 py-2 rounded-lg border border-gray-200 text-gray-500 text-xs font-semibold">
                  Descartar esta vez
                </button>
              )}
            </div>
          )}
        </form>
      </div>
    </div>
  )
}
