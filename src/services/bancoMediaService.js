import { supabase } from './supabase'

const TABLE = 'banco_media'

export async function fetchBancoMedia({ modulo, entidad_tipo, tipo, limit = 200 } = {}) {
  let q = supabase.from(TABLE).select('*').order('created_at', { ascending: false }).limit(limit)
  if (modulo) q = q.eq('modulo', modulo)
  if (entidad_tipo) q = q.eq('entidad_tipo', entidad_tipo)
  if (tipo) q = q.eq('tipo', tipo)
  const { data, error } = await q
  if (error) throw error
  return data || []
}

export async function registrarEnBanco(payload) {
  const { error } = await supabase.from(TABLE).insert([payload])
  if (error) console.error('banco_media insert error:', error)
}

export async function deleteBancoMedia(storage_path) {
  await supabase.from(TABLE).delete().eq('storage_path', storage_path)
}
