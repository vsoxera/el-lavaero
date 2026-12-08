import { supabase } from './supabase'

// Lee geometría vía las vistas *_geojson (ST_AsGeoJSON) y escribe vía las
// funciones RPC upsert_* (ST_GeomFromGeoJSON) — ver supabase/migration_v1_mapa.sql.
// Los borrados sí pueden ir contra la tabla base directamente.

export async function fetchZonasGeo() {
  const { data, error } = await supabase.from('zonas_geojson').select('*')
  if (error) throw error
  return data || []
}

export async function upsertZona({ id = null, nombre, tipo, cultivo_id = null, geojson }) {
  const { data, error } = await supabase.rpc('upsert_zona', {
    p_id: id, p_nombre: nombre, p_tipo: tipo, p_cultivo_id: cultivo_id, p_geojson: geojson,
  })
  if (error) throw error
  return data
}

export async function deleteZonaGeo(id) {
  const { error } = await supabase.from('zonas').delete().eq('id', id)
  if (error) throw error
}

export async function fetchArbolesGeo() {
  const { data, error } = await supabase.from('arboles_geojson').select('*')
  if (error) throw error
  return data || []
}

export async function upsertArbol({ id = null, zona_id = null, especie, variedad = null, fecha_plantacion = null, notas = null, geojson }) {
  const { data, error } = await supabase.rpc('upsert_arbol', {
    p_id: id, p_zona_id: zona_id, p_especie: especie, p_variedad: variedad,
    p_fecha_plantacion: fecha_plantacion, p_notas: notas, p_geojson: geojson,
  })
  if (error) throw error
  return data
}

export async function deleteArbolGeo(id) {
  const { error } = await supabase.from('arboles').delete().eq('id', id)
  if (error) throw error
}

export async function fetchLimiteFincaGeo() {
  const { data, error } = await supabase.from('limite_finca_geojson').select('*').limit(1).maybeSingle()
  if (error) throw error
  return data || null
}

export async function upsertLimiteFinca({ id = null, fuente, referencia_catastral = null, fecha_establecido = null, geojson }) {
  const { data, error } = await supabase.rpc('upsert_limite_finca', {
    p_id: id, p_fuente: fuente, p_referencia_catastral: referencia_catastral,
    p_fecha_establecido: fecha_establecido, p_geojson: geojson,
  })
  if (error) throw error
  return data
}
