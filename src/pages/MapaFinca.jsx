import { useEffect, useRef, useState, useCallback } from 'react'
import { MapContainer, TileLayer, WMSTileLayer, Polygon, Marker, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import '@geoman-io/leaflet-geoman-free/dist/leaflet-geoman.css'
import '@geoman-io/leaflet-geoman-free'

import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'

import { useZonasGeo } from '../hooks/useZonasGeo.js'
import { useArbolesGeo } from '../hooks/useArbolesGeo.js'
import { useLimiteFinca } from '../hooks/useLimiteFinca.js'
import { useCultivos } from '../hooks/useCultivos.js'
import CapasPanel from '../components/CapasPanel.jsx'
import ZonaPanel from '../components/ZonaPanel.jsx'
import ArbolPanel from '../components/ArbolPanel.jsx'
import AreaReadout from '../components/AreaReadout.jsx'
import { BASE_LAYERS, OVERLAY_LAYERS } from '../config/capasMapa.js'
import { FUENTES_LIMITE } from '../constants.js'

// Vite rompe las rutas por defecto de los iconos de Leaflet al empaquetar;
// se reapuntan explícitamente a los assets importados.
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({ iconRetinaUrl: markerIcon2x, iconUrl: markerIcon, shadowUrl: markerShadow })

// Centro aproximado de Andalucía — se podrá ajustar manualmente navegando
// el mapa; cuando exista un límite de finca guardado, sería mejor centrar
// la vista en él (mejora futura, no crítica para v1).
const DEFAULT_CENTER = [37.3, -4.5]
const DEFAULT_ZOOM = 14

// ST_AsGeoJSON (y toGeoJSON de Leaflet) usan [lng, lat]; react-leaflet
// necesita [lat, lng] en sus props `positions`/`position`.
function geojsonGeomToLatLngs(geomGeojson) {
  if (!geomGeojson) return null
  if (geomGeojson.type === 'Polygon') {
    return geomGeojson.coordinates[0].map(([lng, lat]) => [lat, lng])
  }
  if (geomGeojson.type === 'Point') {
    const [lng, lat] = geomGeojson.coordinates
    return [lat, lng]
  }
  return null
}

function layerToGeometry(layer) {
  return layer.toGeoJSON().geometry
}

// Activa los controles de dibujo/edición de Leaflet-Geoman sobre el mapa y
// despacha las formas nuevas según el modo de dibujo activo (zona / límite
// de finca / árbol). No usa el modo de borrado de Geoman: eliminar se hace
// siempre desde los paneles laterales, para no desincronizar el estado de
// React (que repinta zonas/árboles a partir de los datos de Supabase).
function DrawingLayer({ drawMode, onPolygonDrawn, onMarkerDrawn }) {
  const map = useMap()
  const drawModeRef = useRef(drawMode)
  drawModeRef.current = drawMode

  useEffect(() => {
    map.pm.addControls({
      position: 'topleft',
      drawMarker: true,
      drawPolygon: true,
      drawPolyline: false,
      drawCircle: false,
      drawCircleMarker: false,
      drawRectangle: false,
      drawText: false,
      editMode: true,
      dragMode: true,
      cutPolygon: false,
      removalMode: false,
      rotateMode: false,
    })

    function handleCreate(e) {
      if (e.shape === 'Polygon') onPolygonDrawn(drawModeRef.current, e.layer)
      else if (e.shape === 'Marker') onMarkerDrawn(e.layer)
    }

    map.on('pm:create', handleCreate)
    return () => { map.off('pm:create', handleCreate); map.pm.removeControls() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map])

  return null
}

export default function MapaFinca() {
  const { zonas, loading: loadingZonas, saveZona, removeZona } = useZonasGeo()
  const { arboles, loading: loadingArboles, saveArbol, removeArbol } = useArbolesGeo()
  const { limite, saveLimite } = useLimiteFinca()
  const { cultivos } = useCultivos()

  const [baseId, setBaseId] = useState(BASE_LAYERS[0].id)
  const [overlayIds, setOverlayIds] = useState([])
  const [drawMode, setDrawMode] = useState('zona')
  const [selectedZona, setSelectedZona] = useState(null)
  const [selectedArbol, setSelectedArbol] = useState(null)

  function toggleOverlay(id) {
    setOverlayIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]))
  }

  const handlePolygonDrawn = useCallback(async (modo, layer) => {
    const geometry = layerToGeometry(layer)
    layer.remove() // se vuelve a pintar como componente React una vez guardado

    if (modo === 'limite') {
      const fuente = window.prompt('¿Fuente de este límite? (catastro / sigpac / manual)', 'manual')
      await saveLimite({
        fuente: FUENTES_LIMITE.some(f => f.value === fuente) ? fuente : 'manual',
        geojson: geometry,
      })
    } else {
      const nombre = window.prompt('Nombre de la nueva zona', 'Nueva zona') || 'Nueva zona'
      const guardada = await saveZona({ nombre, tipo: 'otro', cultivo_id: null, geojson: geometry })
      setSelectedZona({ ...guardada, geom_geojson: geometry })
    }
  }, [saveZona, saveLimite])

  const handleMarkerDrawn = useCallback(async (layer) => {
    const geometry = layerToGeometry(layer)
    layer.remove()
    const especie = window.prompt('Especie del árbol', 'Olivo') || 'Sin especificar'
    const guardado = await saveArbol({ especie, geojson: geometry })
    setSelectedArbol({ ...guardado, geom_geojson: geometry })
  }, [saveArbol])

  const baseLayer = BASE_LAYERS.find(l => l.id === baseId)

  return (
    <div className="relative" style={{ height: 'calc(100vh - 56px)' }}>
      <MapContainer center={DEFAULT_CENTER} zoom={DEFAULT_ZOOM} className="w-full h-full">
        {baseLayer.type === 'tile' ? (
          <TileLayer url={baseLayer.url} attribution={baseLayer.attribution} />
        ) : (
          <WMSTileLayer url={baseLayer.url} layers={baseLayer.layers} format="image/png" transparent attribution={baseLayer.attribution} />
        )}

        {OVERLAY_LAYERS.filter(l => overlayIds.includes(l.id)).map(l => (
          <WMSTileLayer key={l.id} url={l.url} layers={l.layers} format="image/png" transparent={l.transparent} attribution={l.attribution} />
        ))}

        {limite?.geom_geojson && (
          <Polygon
            positions={geojsonGeomToLatLngs(limite.geom_geojson)}
            pathOptions={{ color: '#b45309', weight: 2, fillOpacity: 0.03, dashArray: '6 4' }}
            eventHandlers={{
              'pm:edit': async (e) => {
                await saveLimite({ fuente: limite.fuente, referencia_catastral: limite.referencia_catastral, geojson: layerToGeometry(e.target) })
              },
            }}
          />
        )}

        {zonas.filter(z => z.geom_geojson).map(z => (
          <Polygon
            key={z.id}
            positions={geojsonGeomToLatLngs(z.geom_geojson)}
            pathOptions={{ color: '#15803d', weight: 2, fillOpacity: 0.15 }}
            eventHandlers={{
              click: () => { setSelectedArbol(null); setSelectedZona(z) },
              'pm:edit': async (e) => {
                await saveZona({ id: z.id, nombre: z.nombre, tipo: z.tipo, cultivo_id: z.cultivo_id, geojson: layerToGeometry(e.target) })
              },
            }}
          />
        ))}

        {arboles.filter(a => a.geom_geojson).map(a => (
          <Marker
            key={a.id}
            position={geojsonGeomToLatLngs(a.geom_geojson)}
            eventHandlers={{
              click: () => { setSelectedZona(null); setSelectedArbol(a) },
              'pm:dragend': async (e) => {
                await saveArbol({
                  id: a.id, zona_id: a.zona_id, especie: a.especie, variedad: a.variedad,
                  fecha_plantacion: a.fecha_plantacion, notas: a.notas, geojson: layerToGeometry(e.target),
                })
              },
            }}
          />
        ))}

        <DrawingLayer drawMode={drawMode} onPolygonDrawn={handlePolygonDrawn} onMarkerDrawn={handleMarkerDrawn} />
      </MapContainer>

      <CapasPanel
        baseId={baseId} onBaseChange={setBaseId}
        overlayIds={overlayIds} onToggleOverlay={toggleOverlay}
        drawMode={drawMode} onDrawModeChange={setDrawMode}
      />

      <AreaReadout zonas={zonas} limite={limite} />

      {selectedZona && (
        <ZonaPanel zona={selectedZona} cultivos={cultivos} onSave={saveZona} onDelete={removeZona} onClose={() => setSelectedZona(null)} />
      )}
      {selectedArbol && (
        <ArbolPanel arbol={selectedArbol} zonas={zonas} onSave={saveArbol} onDelete={removeArbol} onClose={() => setSelectedArbol(null)} />
      )}

      {(loadingZonas || loadingArboles) && (
        <div className="absolute top-3 left-3 z-[500] bg-white/90 rounded-lg px-3 py-1.5 text-xs text-gray-500 shadow">
          Cargando mapa…
        </div>
      )}
    </div>
  )
}
