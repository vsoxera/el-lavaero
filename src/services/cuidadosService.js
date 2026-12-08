import { supabase } from './supabase'

const TABLE = 'cuidados'

export async function fetchCuidados(cultivoId) {
  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .eq('cultivo_id', cultivoId)
    .order('fecha', { ascending: false })
  if (error) throw error
  return data || []
}

export async function createCuidado(cuidado) {
  const { data, error } = await supabase.from(TABLE).insert([cuidado]).select().single()
  if (error) throw error
  return data
}

export async function updateCuidado(id, changes) {
  const { data, error } = await supabase.from(TABLE).update(changes).eq('id', id).select().single()
  if (error) throw error
  return data
}

export async function deleteCuidado(id) {
  const { error } = await supabase.from(TABLE).delete().eq('id', id)
  if (error) throw error
}
