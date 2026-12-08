import { useState } from 'react'

export default function ArbolPanel({ arbol, zonas, onSave, onDelete, onClose }) {
  const [especie, setEspecie] = useState(arbol.especie || '')
  const [variedad, setVariedad] = useState(arbol.variedad || '')
  const [zonaId, setZonaId] = useState(arbol.zona_id || '')
  const [fechaPlantacion, setFechaPlantacion] = useState(arbol.fecha_plantacion || '')
  const [notas, setNotas] = useState(arbol.notas || '')
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    setSaving(true)
    try {
      await onSave({
        id: arbol.id, especie, variedad: variedad || null, zona_id: zonaId || null,
        fecha_plantacion: fechaPlantacion || null, notas: notas || null,
        geojson: arbol.geom_geojson,
      })
      onClose()
    } finally { setSaving(false) }
  }

  return (
    <div className="absolute bottom-3 left-3 z-[500] bg-white rounded-xl shadow-lg border border-gray-100 p-3 w-64 text-sm space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-gray-800">🌳 Árbol</h3>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-lg leading-none">×</button>
      </div>

      <input value={especie} onChange={e => setEspecie(e.target.value)} placeholder="Especie (p.ej. Olivo)"
        className="w-full px-2 py-1.5 rounded-lg border border-gray-200 text-sm" />
      <input value={variedad} onChange={e => setVariedad(e.target.value)} placeholder="Variedad (opcional)"
        className="w-full px-2 py-1.5 rounded-lg border border-gray-200 text-sm" />

      <select value={zonaId} onChange={e => setZonaId(e.target.value)}
        className="w-full px-2 py-1.5 rounded-lg border border-gray-200 text-sm">
        <option value="">Sin zona asignada</option>
        {zonas.map(z => <option key={z.id} value={z.id}>{z.nombre}</option>)}
      </select>

      <input type="date" value={fechaPlantacion} onChange={e => setFechaPlantacion(e.target.value)}
        className="w-full px-2 py-1.5 rounded-lg border border-gray-200 text-sm" />

      <textarea value={notas} onChange={e => setNotas(e.target.value)} rows={2} placeholder="Notas"
        className="w-full px-2 py-1.5 rounded-lg border border-gray-200 text-sm" />

      <div className="flex gap-2 pt-1">
        <button onClick={handleSave} disabled={saving}
          className="flex-1 py-1.5 rounded-lg bg-green-700 hover:bg-green-800 text-white text-xs font-semibold disabled:opacity-50">
          {saving ? 'Guardando…' : 'Guardar'}
        </button>
        <button onClick={() => { if (confirm('¿Eliminar este árbol?')) { onDelete(arbol.id); onClose() } }}
          className="px-3 py-1.5 rounded-lg border border-gray-200 text-red-500 text-xs font-medium">
          Eliminar
        </button>
      </div>
    </div>
  )
}
