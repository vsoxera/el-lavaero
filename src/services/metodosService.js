import { supabase } from './supabase'

const TABLE = 'metodos'

export async function fetchMetodos() {
  const { data, error } = await supabase.from(TABLE).select('*').order('nombre')
  if (error) throw error
  return data || []
}

export async function createMetodo(metodo) {
  const { data, error } = await supabase.from(TABLE).insert([metodo]).select().single()
  if (error) throw error
  return data
}

export async function updateMetodo(id, changes) {
  const { data, error } = await supabase.from(TABLE).update(changes).eq('id', id).select().single()
  if (error) throw error
  return data
}

export async function deleteMetodo(id) {
  const { error } = await supabase.from(TABLE).delete().eq('id', id)
  if (error) throw error
}
