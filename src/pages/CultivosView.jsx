import { useState } from 'react'
import { useCultivos } from '../hooks/useCultivos.js'
import { useZonas } from '../hooks/useZonas.js'
import CultivoForm from '../components/CultivoForm.jsx'
import CultivoDetail from '../components/CultivoDetail.jsx'

export default function CultivosView() {
  const { cultivos, loading, addCultivo, editCultivo, removeCultivo } = useCultivos()
  const { zonas } = useZonas()
  const [showForm, setShowForm] = useState(false)
  const [selected, setSelected] = useState(null)
  const [filtroEstado, setFiltroEstado] = useState('todos')

  const visibles = cultivos.filter(c => filtroEstado === 'todos' || c.estado === filtroEstado)

  async function handleCreate(data) {
    await addCultivo(data)
    setShowForm(false)
  }

  return (
    <div className="p-4 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-gray-900">🌱 Cultivos</h1>
        <button onClick={() => setShowForm(true)}
          className="px-3 py-2 rounded-lg bg-green-700 hover:bg-green-800 text-white text-sm font-semibold">
          + Nuevo cultivo
        </button>
      </div>

      <div className="flex gap-2 mb-4">
        {['todos', 'activo', 'finalizado'].map(f => (
          <button key={f} onClick={() => setFiltroEstado(f)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${
              filtroEstado === f ? 'bg-green-700 text-white border-green-700' : 'border-gray-200 text-gray-600'
            }`}>
            {f}
          </button>
        ))}
      </div>

      {showForm && (
        <div className="mb-4 bg-white rounded-xl border border-gray-100 p-4">
          <CultivoForm zonas={zonas} onSave={handleCreate} onCancel={() => setShowForm(false)} />
        </div>
      )}

      {loading && <p className="text-sm text-gray-400">Cargando…</p>}
      {!loading && !visibles.length && (
        <p className="text-sm text-gray-400 text-center py-10">No hay cultivos todavía.</p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {visibles.map(c => {
          const zona = zonas.find(z => z.id === c.zona_id)
          return (
            <button key={c.id} onClick={() => setSelected(c)}
              className="text-left bg-white rounded-xl border border-gray-100 p-4 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-gray-900">{c.nombre}</h3>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                  c.estado === 'activo' ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'
                }`}>{c.estado}</span>
              </div>
              <p className="text-xs text-gray-500 mt-1">{c.tipo}{c.variedad ? ` · ${c.variedad}` : ''}</p>
              {zona && <p className="text-xs text-blue-600 mt-1">📍 {zona.nombre}</p>}
            </button>
          )
        })}
      </div>

      {selected && (
        <CultivoDetail
          cultivo={selected}
          zonas={zonas}
          onClose={() => setSelected(null)}
          onSave={editCultivo}
          onDelete={removeCultivo}
        />
      )}
    </div>
  )
}
