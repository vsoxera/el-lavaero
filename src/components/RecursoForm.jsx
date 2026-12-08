import { useState } from 'react'
import { TIPOS_RECURSO } from '../constants.js'

export default function RecursoForm({ recurso, proveedores, onSave, onCancel }) {
  const [form, setForm] = useState({
    tipo: recurso?.tipo || 'insumo',
    nombre: recurso?.nombre || '',
    descripcion: recurso?.descripcion || '',
    stock: recurso?.stock ?? '',
    unidad: recurso?.unidad || '',
    coste: recurso?.coste ?? '',
    proveedor_id: recurso?.proveedor_id || '',
  })
  const [saving, setSaving] = useState(false)

  function set(field, value) { setForm(prev => ({ ...prev, [field]: value })) }
  const mostrarStock = form.tipo !== 'proveedor'

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    try {
      await onSave({
        ...form,
        stock: form.stock === '' ? null : Number(form.stock),
        coste: form.coste === '' ? null : Number(form.coste),
        proveedor_id: form.proveedor_id || null,
      })
    } finally { setSaving(false) }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label className="block text-xs font-semibold text-gray-500 mb-1">Tipo</label>
        <div className="flex gap-2">
          {TIPOS_RECURSO.map(t => (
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
        <label className="block text-xs font-semibold text-gray-500 mb-1">Nombre</label>
        <input required value={form.nombre} onChange={e => set('nombre', e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm" />
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-500 mb-1">Descripción</label>
        <textarea value={form.descripcion} onChange={e => set('descripcion', e.target.value)} rows={2}
          className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm" />
      </div>

      {mostrarStock && (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Stock</label>
            <input type="number" step="0.01" value={form.stock} onChange={e => set('stock', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Unidad</label>
            <input value={form.unidad} onChange={e => set('unidad', e.target.value)} placeholder="kg, l, ud…"
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm" />
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-gray-500 mb-1">Coste (€)</label>
          <input type="number" step="0.01" value={form.coste} onChange={e => set('coste', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm" />
        </div>
        {form.tipo === 'insumo' && (
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Proveedor</label>
            <select value={form.proveedor_id} onChange={e => set('proveedor_id', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm">
              <option value="">—</option>
              {proveedores.map(p => <option key={p.id} value={p.id}>{p.nombre}</option>)}
            </select>
          </div>
        )}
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
