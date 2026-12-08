import { useState } from 'react'
import { TIPOS_CULTIVO, ESTADOS_CULTIVO } from '../constants.js'

export default function CultivoForm({ cultivo, zonas, onSave, onCancel }) {
  const [form, setForm] = useState({
    nombre: cultivo?.nombre || '',
    tipo: cultivo?.tipo || TIPOS_CULTIVO[0],
    variedad: cultivo?.variedad || '',
    zona_id: cultivo?.zona_id || '',
    superficie: cultivo?.superficie || '',
    fecha_siembra: cultivo?.fecha_siembra || '',
    estado: cultivo?.estado || 'activo',
    notas: cultivo?.notas || '',
  })
  const [saving, setSaving] = useState(false)

  function set(field, value) { setForm(prev => ({ ...prev, [field]: value })) }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    try {
      await onSave({
        ...form,
        zona_id: form.zona_id || null,
        superficie: form.superficie === '' ? null : Number(form.superficie),
        fecha_siembra: form.fecha_siembra || null,
      })
    } finally { setSaving(false) }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label className="block text-xs font-semibold text-gray-500 mb-1">Nombre</label>
        <input required value={form.nombre} onChange={e => set('nombre', e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-gray-500 mb-1">Tipo</label>
          <select value={form.tipo} onChange={e => set('tipo', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm">
            {TIPOS_CULTIVO.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-500 mb-1">Variedad</label>
          <input value={form.variedad} onChange={e => set('variedad', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm" />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-500 mb-1">Zona</label>
        <select value={form.zona_id} onChange={e => set('zona_id', e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm">
          <option value="">Sin asignar</option>
          {zonas.map(z => <option key={z.id} value={z.id}>{z.nombre}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-gray-500 mb-1">Superficie (m²)</label>
          <input type="number" step="0.01" value={form.superficie} onChange={e => set('superficie', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-500 mb-1">Fecha de siembra</label>
          <input type="date" value={form.fecha_siembra} onChange={e => set('fecha_siembra', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm" />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-500 mb-1">Estado</label>
        <div className="flex gap-2">
          {ESTADOS_CULTIVO.map(e => (
            <button key={e} type="button" onClick={() => set('estado', e)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${
                form.estado === e ? 'bg-green-700 text-white border-green-700' : 'border-gray-200 text-gray-600'
              }`}>
              {e}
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
        <button type="button" onClick={onCancel}
          className="px-4 py-2.5 rounded-lg border border-gray-200 text-gray-600 text-sm font-medium">
          Cancelar
        </button>
      </div>
    </form>
  )
}
