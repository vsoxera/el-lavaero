import { useState } from 'react'

export default function PhotoGallery({ fotos = [], onDelete }) {
  const [lightbox, setLightbox] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)

  if (!fotos.length) return null

  function handleDeleteClick(e, foto) {
    e.stopPropagation()
    setPendingDelete(foto)
  }

  function confirmDelete(e) {
    e.stopPropagation()
    onDelete(pendingDelete)
    setPendingDelete(null)
  }

  function cancelDelete(e) {
    e.stopPropagation()
    setPendingDelete(null)
  }

  return (
    <>
      <div className="flex flex-wrap gap-2 mt-2">
        {fotos.map((foto) => {
          const isPending = pendingDelete?.id === foto.id
          return (
            <div key={foto.id} className="relative group">
              <img
                src={foto.url}
                alt=""
                onClick={() => !isPending && setLightbox(foto)}
                className={`w-16 h-16 object-cover rounded-lg border transition-opacity cursor-pointer
                  ${isPending ? 'border-red-300 opacity-60' : 'border-gray-200 hover:opacity-90'}`}
              />
              {onDelete && !isPending && (
                <button
                  onClick={(e) => handleDeleteClick(e, foto)}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full text-xs hidden group-hover:flex group-active:flex items-center justify-center hover:bg-red-600 transition-colors"
                  title="Eliminar foto"
                >
                  ×
                </button>
              )}
              {isPending && (
                <div className="absolute inset-0 flex flex-col items-center justify-center rounded-lg bg-black/50 gap-1 p-1">
                  <button onClick={confirmDelete} className="w-full text-[10px] font-bold text-white bg-red-500 hover:bg-red-600 rounded py-0.5 transition-colors">¿Borrar?</button>
                  <button onClick={cancelDelete} className="w-full text-[10px] font-semibold text-gray-200 bg-white/20 hover:bg-white/30 rounded py-0.5 transition-colors">Cancelar</button>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {lightbox && (
        <div className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4" onClick={() => setLightbox(null)}>
          <img src={lightbox.url} alt="" className="max-w-full max-h-full rounded-xl shadow-2xl object-contain" onClick={(e) => e.stopPropagation()} />
          <button onClick={() => setLightbox(null)} className="absolute top-4 right-4 text-white text-3xl leading-none hover:text-gray-300">×</button>
        </div>
      )}
    </>
  )
}
