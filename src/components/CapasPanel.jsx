import { BASE_LAYERS, OVERLAY_LAYERS } from '../config/capasMapa.js'

const MODOS_DIBUJO = [
  { value: 'zona', label: '▦ Zona', hint: 'Polígono' },
  { value: 'limite', label: '⬠ Límite finca', hint: 'Polígono' },
  { value: 'arbol', label: '🌳 Árbol', hint: 'Punto' },
]

export default function CapasPanel({ baseId, onBaseChange, overlayIds, onToggleOverlay, drawMode, onDrawModeChange }) {
  return (
    <div className="absolute top-3 right-3 z-[500] bg-white/95 backdrop-blur rounded-xl shadow-lg border border-gray-100 p-3 w-56 text-sm space-y-3">
      <div>
        <p className="text-xs font-bold text-gray-500 mb-1">Modo de dibujo</p>
        <div className="flex flex-col gap-1">
          {MODOS_DIBUJO.map(m => (
            <button key={m.value} onClick={() => onDrawModeChange(m.value)}
              className={`text-left px-2 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-between ${
                drawMode === m.value ? 'bg-green-700 text-white' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
              }`}>
              <span>{m.label}</span>
              <span className="opacity-70">{m.hint}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-xs font-bold text-gray-500 mb-1">Capa base</p>
        {BASE_LAYERS.map(l => (
          <label key={l.id} className="flex items-center gap-2 text-xs py-0.5 cursor-pointer">
            <input type="radio" name="base" checked={baseId === l.id} onChange={() => onBaseChange(l.id)} />
            {l.label}
          </label>
        ))}
      </div>

      <div>
        <p className="text-xs font-bold text-gray-500 mb-1">Capas oficiales</p>
        {OVERLAY_LAYERS.map(l => (
          <label key={l.id} className="flex items-center gap-2 text-xs py-0.5 cursor-pointer">
            <input type="checkbox" checked={overlayIds.includes(l.id)} onChange={() => onToggleOverlay(l.id)} />
            {l.label}
          </label>
        ))}
      </div>
    </div>
  )
}
