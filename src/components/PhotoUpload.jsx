import { useState } from 'react'
import MediaPickerSheet from './MediaPickerSheet.jsx'

// Botón + bottom-sheet para adjuntar fotos. Llama a onFilesSelected(files)
// con la lista de File elegidos; el llamador decide cómo subirlos
// (normalmente vía fotosService.uploadFotoYRegistrar).
export default function PhotoUpload({ onFilesSelected, label = 'Añadir foto', uploading = false }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        disabled={uploading}
        onClick={() => setOpen(true)}
        className="px-3 py-2 rounded-lg border border-dashed border-green-300 text-green-700 text-sm font-semibold hover:bg-green-50 disabled:opacity-50 transition-colors"
      >
        {uploading ? 'Subiendo…' : `📷 ${label}`}
      </button>

      {open && (
        <MediaPickerSheet
          onFiles={(files) => { setOpen(false); onFilesSelected(files) }}
          onCancel={() => setOpen(false)}
        />
      )}
    </>
  )
}
