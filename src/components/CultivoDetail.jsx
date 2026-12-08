import { useState } from 'react'
import CultivoForm from './CultivoForm.jsx'
import CuidadosTab from './CuidadosTab.jsx'

export default function CultivoDetail({ cultivo, zonas, onClose, onSave, onDelete }) {
  const [editing, setEditing] = useState(false)
  const zona = zonas.find(z => z.id === cultivo.zona_id)

  async function handleSave(data) {
    await onSave(cultivo.id, data)
    setEditing(false)
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-4">
      <div className="w-full sm:max-w-lg bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between">
          <h2 className="font-bold text-gray-900">{cultivo.nombre}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-xl leading-none">×</button>
        </div>

        <div className="p-4 space-y-4">
          {editing ? (
            <CultivoForm cultivo={cultivo} zonas={zonas} onSave={handleSave} onCancel={() => setEditing(false)} />
          ) : (
            <>
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="px-2 py-1 rounded-full bg-green-50 text-green-800 font-semibold">{cultivo.tipo}</span>
                {cultivo.variedad && <span className="px-2 py-1 rounded-full bg-gray-50 text-gray-600">{cultivo.variedad}</span>}
                <span className="px-2 py-1 rounded-full bg-gray-50 text-gray-600">{cultivo.estado}</span>
                {zona && <span className="px-2 py-1 rounded-full bg-blue-50 text-blue-700">📍 {zona.nombre}</span>}
                {cultivo.superficie && <span className="px-2 py-1 rounded-full bg-gray-50 text-gray-600">{cultivo.superficie} m²</span>}
              </div>
              {cultivo.notas && <p className="text-sm text-gray-600">{cultivo.notas}</p>}
              <div className="flex gap-2">
                <button onClick={() => setEditing(true)} className="text-sm font-semibold text-green-700">Editar</button>
                <button
                  onClick={() => { if (confirm('¿Eliminar este cultivo y su bitácora?')) { onDelete(cultivo.id); onClose() } }}
                  className="text-sm font-semibold text-red-500">
                  Eliminar
                </button>
              </div>

              <hr className="border-gray-100" />
              <h3 className="text-sm font-bold text-gray-700">Bitácora de cuidados</h3>
              <CuidadosTab cultivo={cultivo} />
            </>
          )}
        </div>
      </div>
    </div>
  )
}
