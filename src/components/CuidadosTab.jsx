import { useState } from 'react'
import { useCuidados } from '../hooks/useCuidados.js'
import { fetchFotos, uploadFotoYRegistrar, deleteFoto } from '../services/fotosService.js'
import CuidadoForm from './CuidadoForm.jsx'
import PhotoUpload from './PhotoUpload.jsx'
import PhotoGallery from './PhotoGallery.jsx'
import { TIPOS_CUIDADO } from '../constants.js'
import { formatFechaCorta } from '../utils.js'
import { useEffect } from 'react'

const LABEL_TIPO = Object.fromEntries(TIPOS_CUIDADO.map(t => [t.value, t.label]))

export default function CuidadosTab({ cultivo }) {
  const { cuidados, loading, addCuidado, removeCuidado } = useCuidados(cultivo.id)
  const [showForm, setShowForm] = useState(false)
  const [fotosPorCuidado, setFotosPorCuidado] = useState({})
  const [uploadingId, setUploadingId] = useState(null)

  useEffect(() => {
    cuidados.forEach(c => {
      if (!fotosPorCuidado[c.id]) {
        fetchFotos('cuidado', c.id).then(fs => setFotosPorCuidado(prev => ({ ...prev, [c.id]: fs })))
      }
    })
  }, [cuidados])

  async function handleAdd(data) {
    await addCuidado(data)
    setShowForm(false)
  }

  async function handleUpload(cuidadoId, files) {
    setUploadingId(cuidadoId)
    try {
      for (const file of files) {
        await uploadFotoYRegistrar('cuidado', cuidadoId, file, {
          modulo: 'cultivos', entidad_nombre: cultivo.nombre,
        })
      }
      const fs = await fetchFotos('cuidado', cuidadoId)
      setFotosPorCuidado(prev => ({ ...prev, [cuidadoId]: fs }))
    } finally { setUploadingId(null) }
  }

  async function handleDeleteFoto(cuidadoId, foto) {
    await deleteFoto(foto.id, foto.storage_path)
    setFotosPorCuidado(prev => ({ ...prev, [cuidadoId]: prev[cuidadoId].filter(f => f.id !== foto.id) }))
  }

  return (
    <div className="space-y-3">
      {!showForm && (
        <button onClick={() => setShowForm(true)}
          className="w-full py-2 rounded-lg border border-dashed border-green-300 text-green-700 text-sm font-semibold hover:bg-green-50">
          + Añadir cuidado
        </button>
      )}
      {showForm && <CuidadoForm onSave={handleAdd} onCancel={() => setShowForm(false)} />}

      {loading && <p className="text-sm text-gray-400">Cargando…</p>}
      {!loading && !cuidados.length && !showForm && (
        <p className="text-sm text-gray-400 text-center py-4">Sin cuidados registrados todavía.</p>
      )}

      <div className="space-y-2">
        {cuidados.map(c => (
          <div key={c.id} className="rounded-lg border border-gray-100 p-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-xs font-bold text-green-800">{LABEL_TIPO[c.tipo] || c.tipo}</span>
                <span className="text-xs text-gray-400 ml-2">{formatFechaCorta(c.fecha)}</span>
                {c.producto_usado && <p className="text-sm text-gray-700 mt-1">{c.producto_usado} {c.cantidad && `· ${c.cantidad}`}</p>}
                {c.notas && <p className="text-sm text-gray-500 mt-1">{c.notas}</p>}
              </div>
              <button onClick={() => removeCuidado(c.id)} className="text-gray-300 hover:text-red-500 text-sm">×</button>
            </div>

            <PhotoGallery fotos={fotosPorCuidado[c.id] || []} onDelete={(foto) => handleDeleteFoto(c.id, foto)} />
            <div className="mt-2">
              <PhotoUpload uploading={uploadingId === c.id} onFilesSelected={(files) => handleUpload(c.id, files)} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
