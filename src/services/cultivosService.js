import { supabase } from './supabase'

const TABLE = 'cultivos'

export async function fetchCultivos() {
  const { data, error } = await supabase.from(TABLE).select('*').order('created_at', { ascending: false })
  if (error) throw error
  return data || []
}

export async function createCultivo(cultivo) {
  const { data, error } = await supabase.from(TABLE).insert([cultivo]).select().single()
  if (error) throw error
  return data
}

export async function updateCultivo(id, changes) {
  const { data, error } = await supabase.from(TABLE).update(changes).eq('id', id).select().single()
  if (error) throw error
  return data
}

export async function deleteCultivo(id) {
  const { error } = await supabase.from(TABLE).delete().eq('id', id)
  if (error) throw error
}
