import { useState } from 'react'
import { useBancoMedia } from '../hooks/useBancoMedia.js'
import { deleteBancoMedia } from '../services/bancoMediaService.js'
import { deleteFotoByStoragePath } from '../services/fotosService.js'

const MODULOS = ['cultivos', 'recursos', 'mapa']

export default function MediosView() {
  const { media, loading, reload } = useBancoMedia()
  const [modulo, setModulo] = useState('')
  const [lightbox, setLightbox] = useState(null)

  function aplicarFiltro(m) {
    setModulo(m)
    reload(m ? { modulo: m } : {})
  }

  async function handleDelete(item) {
    if (!confirm('¿Eliminar esta foto del banco de medios?')) return
    await deleteFotoByStoragePath(item.storage_path)
    await deleteBancoMedia(item.storage_path)
    reload(modulo ? { modulo } : {})
  }

  return (
    <div className="p-4 max-w-5xl mx-auto">
      <h1 className="text-xl font-bold text-gray-900 mb-4">🖼️ Banco de medios</h1>

      <div className="flex gap-2 mb-4">
        {['', ...MODULOS].map(m => (
          <button key={m || 'todos'} onClick={() => aplicarFiltro(m)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${
              modulo === m ? 'bg-green-700 text-white border-green-700' : 'border-gray-200 text-gray-600'
            }`}>
            {m || 'todos'}
          </button>
        ))}
      </div>

      {loading && <p className="text-sm text-gray-400">Cargando…</p>}
      {!loading && !media.length && <p className="text-sm text-gray-400 text-center py-10">No hay fotos todavía.</p>}

      <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2">
        {media.map(item => (
          <div key={item.id} className="relative group aspect-square">
            <img src={item.url} alt="" onClick={() => setLightbox(item)}
              className="w-full h-full object-cover rounded-lg border border-gray-200 cursor-pointer hover:opacity-90" />
            <button onClick={() => handleDelete(item)}
              className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full text-xs hidden group-hover:flex items-center justify-center">
              ×
            </button>
            {item.entidad_nombre && (
              <span className="absolute bottom-0 left-0 right-0 text-[9px] text-white bg-black/50 px-1 py-0.5 rounded-b-lg truncate">
                {item.entidad_nombre}
              </span>
            )}
          </div>
        ))}
      </div>

      {lightbox && (
        <div className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4" onClick={() => setLightbox(null)}>
          <img src={lightbox.url} alt="" className="max-w-full max-h-full rounded-xl shadow-2xl object-contain" onClick={e => e.stopPropagation()} />
          <button onClick={() => setLightbox(null)} className="absolute top-4 right-4 text-white text-3xl leading-none">×</button>
        </div>
      )}
    </div>
  )
}
