export default function AreaReadout({ zonas, limite }) {
  const totalZonas = zonas.reduce((sum, z) => sum + (z.area_m2 || 0), 0)

  return (
    <div className="absolute bottom-3 right-3 z-[500] bg-white/95 backdrop-blur rounded-xl shadow-lg border border-gray-100 p-3 text-xs space-y-1 w-48">
      <p className="font-bold text-gray-700">Superficie</p>
      {limite?.area_m2 && (
        <p className="text-gray-600">Límite finca: <strong>{(limite.area_m2 / 10000).toFixed(2)} ha</strong></p>
      )}
      <p className="text-gray-600">Suma de zonas: <strong>{(totalZonas / 10000).toFixed(2)} ha</strong></p>
      {!!zonas.length && (
        <ul className="max-h-24 overflow-y-auto scrollbar-none pt-1 border-t border-gray-100">
          {zonas.map(z => (
            <li key={z.id} className="flex justify-between text-gray-500">
              <span className="truncate">{z.nombre}</span>
              <span>{z.area_m2 ? (z.area_m2 / 10000).toFixed(2) : '–'} ha</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
