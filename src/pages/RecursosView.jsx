import { useState } from 'react'
import { useRecursos } from '../hooks/useRecursos.js'
import RecursoForm from '../components/RecursoForm.jsx'
import { TIPOS_RECURSO } from '../constants.js'

export default function RecursosView() {
  const { recursos, loading, addRecurso, editRecurso, removeRecurso } = useRecursos()
  const [filtro, setFiltro] = useState('todos')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)

  const proveedores = recursos.filter(r => r.tipo === 'proveedor')
  const visibles = recursos.filter(r => filtro === 'todos' || r.tipo === filtro)

  async function handleSave(data) {
    if (editing) await editRecurso(editing.id, data)
    else await addRecurso(data)
    setShowForm(false)
    setEditing(null)
  }

  return (
    <div className="p-4 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-gray-900">🧰 Recursos</h1>
        <button onClick={() => { setEditing(null); setShowForm(true) }}
          className="px-3 py-2 rounded-lg bg-green-700 hover:bg-green-800 text-white text-sm font-semibold">
          + Nuevo recurso
        </button>
      </div>

      <div className="flex gap-2 mb-4">
        {['todos', ...TIPOS_RECURSO.map(t => t.value)].map(f => (
          <button key={f} onClick={() => setFiltro(f)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${
              filtro === f ? 'bg-green-700 text-white border-green-700' : 'border-gray-200 text-gray-600'
            }`}>
            {f}
          </button>
        ))}
      </div>

      {showForm && (
        <div className="mb-4 bg-white rounded-xl border border-gray-100 p-4">
          <RecursoForm recurso={editing} proveedores={proveedores} onSave={handleSave} onCancel={() => { setShowForm(false); setEditing(null) }} />
        </div>
      )}

      {loading && <p className="text-sm text-gray-400">Cargando…</p>}
      {!loading && !visibles.length && <p className="text-sm text-gray-400 text-center py-10">No hay recursos todavía.</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {visibles.map(r => {
          const proveedor = proveedores.find(p => p.id === r.proveedor_id)
          return (
            <div key={r.id} className="bg-white rounded-xl border border-gray-100 p-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-gray-900">{r.nombre}</h3>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-green-50 text-green-700">{r.tipo}</span>
              </div>
              {r.descripcion && <p className="text-xs text-gray-500 mt-1">{r.descripcion}</p>}
              <div className="flex flex-wrap gap-2 mt-2 text-xs text-gray-500">
                {r.stock != null && <span>📦 {r.stock} {r.unidad}</span>}
                {r.coste != null && <span>💶 {r.coste} €</span>}
                {proveedor && <span>🏷️ {proveedor.nombre}</span>}
              </div>
              <div className="flex gap-3 mt-3">
                <button onClick={() => { setEditing(r); setShowForm(true) }} className="text-xs font-semibold text-green-700">Editar</button>
                <button onClick={() => confirm('¿Eliminar este recurso?') && removeRecurso(r.id)} className="text-xs font-semibold text-red-500">Eliminar</button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
