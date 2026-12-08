import { useState } from 'react'
import { useMetodos } from '../hooks/useMetodos.js'
import MetodoForm from '../components/MetodoForm.jsx'
import { stripAccents } from '../utils.js'

export default function MetodosView() {
  const { metodos, loading, addMetodo, editMetodo, removeMetodo } = useMetodos()
  const [query, setQuery] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [expanded, setExpanded] = useState(null)

  const q = stripAccents(query).toLowerCase()
  const visibles = metodos.filter(m => !q || stripAccents(m.nombre).toLowerCase().includes(q))

  async function handleSave(data) {
    if (editing) await editMetodo(editing.id, data)
    else await addMetodo(data)
    setShowForm(false)
    setEditing(null)
  }

  return (
    <div className="p-4 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-gray-900">📖 Métodos</h1>
        <button onClick={() => { setEditing(null); setShowForm(true) }}
          className="px-3 py-2 rounded-lg bg-green-700 hover:bg-green-800 text-white text-sm font-semibold">
          + Nuevo método
        </button>
      </div>

      <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar método…"
        className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm mb-4" />

      {showForm && (
        <div className="mb-4 bg-white rounded-xl border border-gray-100 p-4">
          <MetodoForm metodo={editing} onSave={handleSave} onCancel={() => { setShowForm(false); setEditing(null) }} />
        </div>
      )}

      {loading && <p className="text-sm text-gray-400">Cargando…</p>}
      {!loading && !visibles.length && <p className="text-sm text-gray-400 text-center py-10">No hay métodos todavía.</p>}

      <div className="space-y-2">
        {visibles.map(m => {
          const isOpen = expanded === m.id
          return (
            <div key={m.id} className="bg-white rounded-xl border border-gray-100 p-4">
              <button onClick={() => setExpanded(isOpen ? null : m.id)} className="w-full flex items-center justify-between text-left">
                <div>
                  <h3 className="font-bold text-gray-900">{m.nombre}</h3>
                  {m.cultivo_tipo && <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-green-50 text-green-700">{m.cultivo_tipo}</span>}
                </div>
                <span className="text-gray-400">{isOpen ? '▲' : '▼'}</span>
              </button>
              {isOpen && (
                <div className="mt-3 space-y-2">
                  {m.descripcion && <p className="text-sm text-gray-600">{m.descripcion}</p>}
                  {!!m.pasos?.length && (
                    <ol className="list-decimal list-inside text-sm text-gray-700 space-y-1">
                      {m.pasos.map((p, i) => <li key={i}>{p.texto}</li>)}
                    </ol>
                  )}
                  <div className="flex gap-3 pt-1">
                    <button onClick={() => { setEditing(m); setShowForm(true) }} className="text-xs font-semibold text-green-700">Editar</button>
                    <button onClick={() => confirm('¿Eliminar este método?') && removeMetodo(m.id)} className="text-xs font-semibold text-red-500">Eliminar</button>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
