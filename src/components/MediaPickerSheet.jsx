import { useRef } from 'react'

// Selector de fotos: cámara trasera o galería (multi-selección). Sin vídeo
// ni edición — eso queda fuera del alcance de v1.
export default function MediaPickerSheet({ onFiles, onCancel }) {
  const cameraRef = useRef()
  const galleryRef = useRef()

  function handleFiles(e) {
    const files = Array.from(e.target.files || [])
    if (files.length) onFiles(files)
    e.target.value = ''
  }

  return (
    <div
      className="fixed inset-0 z-[80] flex flex-col justify-end bg-black/40 backdrop-blur-[2px]"
      onClick={onCancel}
    >
      <div
        className="bg-white rounded-t-2xl shadow-2xl px-4 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-center mb-4">
          <div className="w-10 h-1 rounded-full bg-gray-300" />
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <PickerOption emoji="📷" label="Cámara" sub="Hacer foto" color="from-green-500 to-emerald-600" onClick={() => cameraRef.current?.click()} />
          <PickerOption emoji="🖼" label="Galería" sub="Elegir fotos" color="from-teal-500 to-cyan-600" onClick={() => galleryRef.current?.click()} />
        </div>

        <button
          onClick={onCancel}
          className="w-full py-3 rounded-xl text-gray-500 text-sm font-semibold hover:bg-gray-50 active:bg-gray-100 transition-colors"
        >
          Cancelar
        </button>
      </div>

      <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFiles} />
      <input ref={galleryRef} type="file" accept="image/*" multiple className="hidden" onChange={handleFiles} />
    </div>
  )
}

function PickerOption({ emoji, label, sub, color, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-2 py-4 rounded-2xl bg-gradient-to-br ${color} text-white active:scale-95 transition-transform shadow-sm`}
    >
      <span className="text-3xl leading-none">{emoji}</span>
      <span className="text-[13px] font-bold leading-none">{label}</span>
      <span className="text-[10px] opacity-80 leading-none">{sub}</span>
    </button>
  )
}
