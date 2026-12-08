// Definición de capas base y overlays de fuentes oficiales españolas.
//
// IMPORTANTE: estas URLs se obtuvieron por búsqueda web en diciembre de 2026
// y NO se han verificado en vivo contra un GetCapabilities real. Antes de
// confiar en ellas, comprobar:
//   - IGN:      https://www.ign.es/wms-inspire/pnoa-ma?SERVICE=WMS&REQUEST=GetCapabilities&VERSION=1.3.0
//   - Catastro: http://ovc.catastro.meh.es/cartografia/INSPIRE/spadgcwms.aspx?SERVICE=WMS&REQUEST=GetCapabilities&VERSION=1.3.0
//   - SIGPAC:   la URL de abajo + ?SERVICE=WMS&REQUEST=GetCapabilities&VERSION=1.3.0
// Si alguna ha cambiado, se puede arreglar sin tocar código (variable de
// entorno VITE_SIGPAC_WMS_URL para SIGPAC; las otras requieren editar aquí).

export const SIGPAC_WMS_URL = import.meta.env.VITE_SIGPAC_WMS_URL || 'https://wms.mapa.gob.es/sigpac/wms'

export const BASE_LAYERS = [
  {
    id: 'osm',
    label: 'OpenStreetMap',
    type: 'tile',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '© OpenStreetMap contributors',
  },
  {
    id: 'pnoa',
    label: 'Ortofoto (PNOA · IGN)',
    type: 'wms',
    url: 'https://www.ign.es/wms-inspire/pnoa-ma',
    layers: 'OI.OrthoimageCoverage',
    attribution: '© Instituto Geográfico Nacional (IGN)',
  },
]

export const OVERLAY_LAYERS = [
  {
    id: 'catastro',
    label: 'Parcelas de Catastro',
    type: 'wms',
    url: 'http://ovc.catastro.meh.es/cartografia/INSPIRE/spadgcwms.aspx',
    layers: 'CP.CadastralParcel',
    transparent: true,
    attribution: '© Dirección General del Catastro',
  },
  {
    id: 'sigpac',
    label: 'Recintos SIGPAC',
    type: 'wms',
    url: SIGPAC_WMS_URL,
    layers: 'sigpac:recinto',
    transparent: true,
    attribution: '© SIGPAC — Ministerio de Agricultura',
  },
]
