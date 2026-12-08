import { useState, useEffect, useCallback } from 'react'
import { fetchTareas, createTarea, updateTarea, deleteTarea } from '../services/tareasService'
import { todayYMD } from '../utils.js'

export function useTareas() {
  const [tareas, setTareas] = useState([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try { setTareas(await fetchTareas()) }
    catch (e) { console.error('useTareas:', e) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const addTarea = useCallback(async (tarea) => {
    const nueva = await createTarea(tarea)
    setTareas(prev => [...prev, nueva])
    return nueva
  }, [])

  const editTarea = useCallback(async (id, changes) => {
    const actualizada = await updateTarea(id, changes)
    setTareas(prev => prev.map(t => (t.id === id ? actualizada : t)))
    return actualizada
  }, [])

  const removeTarea = useCallback(async (id) => {
    await deleteTarea(id)
    setTareas(prev => prev.filter(t => t.id !== id))
  }, [])

  // Para tareas sin recurrencia, "hecho" la cierra del todo. Para una
  // recurrente, marcarla hecha hoy equivale a descartar esta ocurrencia:
  // queda pendiente de nuevo para la siguiente.
  const toggleHecho = useCallback(async (tarea) => {
    if (!tarea.recurrencia || tarea.recurrencia === 'ninguna') {
      return editTarea(tarea.id, { estado: tarea.estado === 'hecho' ? 'pendiente' : 'hecho' })
    }
    return editTarea(tarea.id, { descartado_hasta: todayYMD() })
  }, [editTarea])

  const dismissTarea = useCallback(async (tarea) => {
    return editTarea(tarea.id, { descartado_hasta: todayYMD() })
  }, [editTarea])

  return { tareas, loading, addTarea, editTarea, removeTarea, toggleHecho, dismissTarea, reload: load }
}
