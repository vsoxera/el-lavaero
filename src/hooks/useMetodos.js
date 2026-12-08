import { useState, useEffect, useCallback } from 'react'
import { fetchMetodos, createMetodo, updateMetodo, deleteMetodo } from '../services/metodosService'

export function useMetodos() {
  const [metodos, setMetodos] = useState([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try { setMetodos(await fetchMetodos()) }
    catch (e) { console.error('useMetodos:', e) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const addMetodo = useCallback(async (metodo) => {
    const nuevo = await createMetodo(metodo)
    setMetodos(prev => [...prev, nuevo])
    return nuevo
  }, [])

  const editMetodo = useCallback(async (id, changes) => {
    const actualizado = await updateMetodo(id, changes)
    setMetodos(prev => prev.map(m => (m.id === id ? actualizado : m)))
    return actualizado
  }, [])

  const removeMetodo = useCallback(async (id) => {
    await deleteMetodo(id)
    setMetodos(prev => prev.filter(m => m.id !== id))
  }, [])

  return { metodos, loading, addMetodo, editMetodo, removeMetodo, reload: load }
}
