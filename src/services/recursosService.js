import { supabase } from './supabase'

const TABLE = 'recursos'

export async function fetchRecursos() {
  const { data, error } = await supabase.from(TABLE).select('*').order('nombre')
  if (error) throw error
  return data || []
}

export async function createRecurso(recurso) {
  const { data, error } = await supabase.from(TABLE).insert([recurso]).select().single()
  if (error) throw error
  return data
}

export async function updateRecurso(id, changes) {
  const { data, error } = await supabase.from(TABLE).update(changes).eq('id', id).select().single()
  if (error) throw error
  return data
}

export async function deleteRecurso(id) {
  const { error } = await supabase.from(TABLE).delete().eq('id', id)
  if (error) throw error
}
