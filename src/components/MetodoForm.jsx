import { useState } from 'react'
import { TIPOS_CULTIVO } from '../constants.js'

export default function MetodoForm({ metodo, onSave, onCancel }) {
  const [nombre, setNombre] = useState(metodo?.nombre || '')
  const [descripcion, setDescripcion] = useState(metodo?.descripcion || '')
  const [cultivoTipo, setCultivoTipo] = useState(metodo?.cultivo_tipo || '')
  const [pasos, setPasos] = useState(metodo?.pasos?.length ? metodo.pasos : [{ texto: '' }])
  const [saving, setSaving] = useState(false)

  function setPaso(i, texto) {
    setPasos(prev => prev.map((p, idx) => (idx === i ? { texto } : p)))
  }
  function addPaso() { setPasos(prev => [...prev, { texto: '' }]) }
  function removePaso(i) { setPasos(prev => prev.filter((_, idx) => idx !== i)) }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    try {
      await onSave({
        nombre,
        descripcion,
        cultivo_tipo: cultivoTipo || null,
        pasos: pasos.map((p, i) => ({ orden: i + 1, texto: p.texto })).filter(p => p.texto.trim()),
      })
    } finally { setSaving(false) }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label className="block text-xs font-semibold text-gray-500 mb-1">Nombre</label>
        <input required value={nombre} onChange={e => setNombre(e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm" />
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-500 mb-1">Aplica a</label>
        <select value={cultivoTipo} onChange={e => setCultivoTipo(e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm">
          <option value="">General</option>
          {TIPOS_CULTIVO.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-500 mb-1">Descripción</label>
        <textarea value={descripcion} onChange={e => setDescripcion(e.target.value)} rows={2}
          className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm" />
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-500 mb-1">Pasos</label>
        <div className="space-y-2">
          {pasos.map((p, i) => (
            <div key={i} className="flex gap-2 items-center">
              <span className="text-xs text-gray-400 w-5">{i + 1}.</span>
              <input value={p.texto} onChange={e => setPaso(i, e.target.value)}
                className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-sm" />
              <button type="button" onClick={() => removePaso(i)} className="text-gray-300 hover:text-red-500">×</button>
            </div>
          ))}
        </div>
        <button type="button" onClick={addPaso} className="text-xs font-semibold text-green-700 mt-2">+ Añadir paso</button>
      </div>

      <div className="flex gap-2 pt-2">
        <button type="submit" disabled={saving}
          className="flex-1 py-2.5 rounded-lg bg-green-700 hover:bg-green-800 text-white text-sm font-semibold disabled:opacity-50">
          {saving ? 'Guardando…' : 'Guardar'}
        </button>
        <button type="button" onClick={onCancel}
          className="px-4 py-2.5 rounded-lg border border-gray-200 text-gray-600 text-sm font-medium">
          Cancelar
        </button>
      </div>
    </form>
  )
}
