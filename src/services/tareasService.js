import { supabase } from './supabase'

const TABLE = 'tareas'

export async function fetchTareas() {
  const { data, error } = await supabase.from(TABLE).select('*').order('fecha_inicio')
  if (error) throw error
  return data || []
}

export async function createTarea(tarea) {
  const { data, error } = await supabase.from(TABLE).insert([tarea]).select().single()
  if (error) throw error
  return data
}

export async function updateTarea(id, changes) {
  const { data, error } = await supabase.from(TABLE).update(changes).eq('id', id).select().single()
  if (error) throw error
  return data
}

export async function deleteTarea(id) {
  const { error } = await supabase.from(TABLE).delete().eq('id', id)
  if (error) throw error
}
