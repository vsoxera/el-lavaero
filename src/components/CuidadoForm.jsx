import { useState } from 'react'
import { TIPOS_CUIDADO } from '../constants.js'
import { todayYMD } from '../utils.js'

export default function CuidadoForm({ onSave, onCancel }) {
  const [form, setForm] = useState({
    tipo: TIPOS_CUIDADO[0].value,
    fecha: todayYMD(),
    producto_usado: '',
    cantidad: '',
    notas: '',
  })
  const [saving, setSaving] = useState(false)

  function set(field, value) { setForm(prev => ({ ...prev, [field]: value })) }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    try { await onSave(form) }
    finally { setSaving(false) }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label className="block text-xs font-semibold text-gray-500 mb-1">Tipo de cuidado</label>
        <div className="flex flex-wrap gap-2">
          {TIPOS_CUIDADO.map(t => (
            <button key={t.value} type="button" onClick={() => set('tipo', t.value)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${
                form.tipo === t.value ? 'bg-green-700 text-white border-green-700' : 'border-gray-200 text-gray-600'
              }`}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-500 mb-1">Fecha</label>
        <input type="date" value={form.fecha} onChange={e => set('fecha', e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-gray-500 mb-1">Producto usado</label>
          <input value={form.producto_usado} onChange={e => set('producto_usado', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-500 mb-1">Cantidad</label>
          <input value={form.cantidad} onChange={e => set('cantidad', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm" />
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
          {saving ? 'Guardando…' : 'Añadir'}
        </button>
        <button type="button" onClick={onCancel}
          className="px-4 py-2.5 rounded-lg border border-gray-200 text-gray-600 text-sm font-medium">
          Cancelar
        </button>
      </div>
    </form>
  )
}
