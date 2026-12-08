import { supabase } from './supabase'

const TABLE = 'zonas'

// CRUD de los atributos no geométricos de una zona (nombre, tipo, cultivo
// asociado). La geometría (geom/area_m2) se lee/escribe aparte desde
// mapaService.js, vía la vista zonas_geojson y la función upsert_zona.
export async function fetchZonas() {
  const { data, error } = await supabase.from(TABLE).select('*').order('nombre')
  if (error) throw error
  return data || []
}

export async function createZona(zona) {
  const { data, error } = await supabase.from(TABLE).insert([zona]).select().single()
  if (error) throw error
  return data
}

export async function updateZona(id, changes) {
  const { data, error } = await supabase.from(TABLE).update(changes).eq('id', id).select().single()
  if (error) throw error
  return data
}

export async function deleteZona(id) {
  const { error } = await supabase.from(TABLE).delete().eq('id', id)
  if (error) throw error
}
