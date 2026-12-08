import { useState, useEffect, useCallback } from 'react'
import { fetchCultivos, createCultivo, updateCultivo, deleteCultivo } from '../services/cultivosService'

export function useCultivos() {
  const [cultivos, setCultivos] = useState([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try { setCultivos(await fetchCultivos()) }
    catch (e) { console.error('useCultivos:', e) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const addCultivo = useCallback(async (cultivo) => {
    const nuevo = await createCultivo(cultivo)
    setCultivos(prev => [nuevo, ...prev])
    return nuevo
  }, [])

  const editCultivo = useCallback(async (id, changes) => {
    const actualizado = await updateCultivo(id, changes)
    setCultivos(prev => prev.map(c => (c.id === id ? actualizado : c)))
    return actualizado
  }, [])

  const removeCultivo = useCallback(async (id) => {
    await deleteCultivo(id)
    setCultivos(prev => prev.filter(c => c.id !== id))
  }, [])

  return { cultivos, loading, addCultivo, editCultivo, removeCultivo, reload: load }
}
