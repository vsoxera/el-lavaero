import { useState } from 'react'
import { TIPOS_ZONA } from '../constants.js'

export default function ZonaPanel({ zona, cultivos, onSave, onDelete, onClose }) {
  const [nombre, setNombre] = useState(zona.nombre || '')
  const [tipo, setTipo] = useState(zona.tipo || 'otro')
  const [cultivoId, setCultivoId] = useState(zona.cultivo_id || '')
  const [saving, setSaving] = useState(false)

  const areaHa = zona.area_m2 ? (zona.area_m2 / 10000).toFixed(3) : null

  async function handleSave() {
    setSaving(true)
    try {
      await onSave({
        id: zona.id, nombre, tipo, cultivo_id: cultivoId || null,
        geojson: zona.geom_geojson,
      })
      onClose()
    } finally { setSaving(false) }
  }

  return (
    <div className="absolute bottom-3 left-3 z-[500] bg-white rounded-xl shadow-lg border border-gray-100 p-3 w-64 text-sm space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-gray-800">Zona</h3>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-lg leading-none">×</button>
      </div>

      <input value={nombre} onChange={e => setNombre(e.target.value)} placeholder="Nombre de la zona"
        className="w-full px-2 py-1.5 rounded-lg border border-gray-200 text-sm" />

      <select value={tipo} onChange={e => setTipo(e.target.value)}
        className="w-full px-2 py-1.5 rounded-lg border border-gray-200 text-sm">
        {TIPOS_ZONA.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
      </select>

      <select value={cultivoId} onChange={e => setCultivoId(e.target.value)}
        className="w-full px-2 py-1.5 rounded-lg border border-gray-200 text-sm">
        <option value="">Sin cultivo asociado</option>
        {cultivos.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
      </select>

      {areaHa && <p className="text-xs text-gray-500">Área: {areaHa} ha ({Math.round(zona.area_m2)} m²)</p>}

      <div className="flex gap-2 pt-1">
        <button onClick={handleSave} disabled={saving}
          className="flex-1 py-1.5 rounded-lg bg-green-700 hover:bg-green-800 text-white text-xs font-semibold disabled:opacity-50">
          {saving ? 'Guardando…' : 'Guardar'}
        </button>
        <button onClick={() => { if (confirm('¿Eliminar esta zona?')) { onDelete(zona.id); onClose() } }}
          className="px-3 py-1.5 rounded-lg border border-gray-200 text-red-500 text-xs font-medium">
          Eliminar
        </button>
      </div>
    </div>
  )
}
