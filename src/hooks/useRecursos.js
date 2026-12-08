import { useState, useEffect, useCallback } from 'react'
import { fetchRecursos, createRecurso, updateRecurso, deleteRecurso } from '../services/recursosService'

export function useRecursos() {
  const [recursos, setRecursos] = useState([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try { setRecursos(await fetchRecursos()) }
    catch (e) { console.error('useRecursos:', e) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const addRecurso = useCallback(async (recurso) => {
    const nuevo = await createRecurso(recurso)
    setRecursos(prev => [...prev, nuevo])
    return nuevo
  }, [])

  const editRecurso = useCallback(async (id, changes) => {
    const actualizado = await updateRecurso(id, changes)
    setRecursos(prev => prev.map(r => (r.id === id ? actualizado : r)))
    return actualizado
  }, [])

  const removeRecurso = useCallback(async (id) => {
    await deleteRecurso(id)
    setRecursos(prev => prev.filter(r => r.id !== id))
  }, [])

  return { recursos, loading, addRecurso, editRecurso, removeRecurso, reload: load }
}
