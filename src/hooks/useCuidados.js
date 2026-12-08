import { useState, useEffect, useCallback } from 'react'
import { fetchCuidados, createCuidado, updateCuidado, deleteCuidado } from '../services/cuidadosService'

export function useCuidados(cultivoId) {
  const [cuidados, setCuidados] = useState([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    if (!cultivoId) { setCuidados([]); setLoading(false); return }
    setLoading(true)
    try { setCuidados(await fetchCuidados(cultivoId)) }
    catch (e) { console.error('useCuidados:', e) }
    finally { setLoading(false) }
  }, [cultivoId])

  useEffect(() => { load() }, [load])

  const addCuidado = useCallback(async (cuidado) => {
    const nuevo = await createCuidado({ ...cuidado, cultivo_id: cultivoId })
    setCuidados(prev => [nuevo, ...prev])
    return nuevo
  }, [cultivoId])

  const editCuidado = useCallback(async (id, changes) => {
    const actualizado = await updateCuidado(id, changes)
    setCuidados(prev => prev.map(c => (c.id === id ? actualizado : c)))
    return actualizado
  }, [])

  const removeCuidado = useCallback(async (id) => {
    await deleteCuidado(id)
    setCuidados(prev => prev.filter(c => c.id !== id))
  }, [])

  return { cuidados, loading, addCuidado, editCuidado, removeCuidado, reload: load }
}
