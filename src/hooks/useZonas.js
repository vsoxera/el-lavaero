import { useState, useEffect, useCallback } from 'react'
import { fetchZonas, createZona, updateZona, deleteZona } from '../services/zonasService'

export function useZonas() {
  const [zonas, setZonas] = useState([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try { setZonas(await fetchZonas()) }
    catch (e) { console.error('useZonas:', e) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const addZona = useCallback(async (zona) => {
    const nueva = await createZona(zona)
    setZonas(prev => [...prev, nueva])
    return nueva
  }, [])

  const editZona = useCallback(async (id, changes) => {
    const actualizada = await updateZona(id, changes)
    setZonas(prev => prev.map(z => (z.id === id ? actualizada : z)))
    return actualizada
  }, [])

  const removeZona = useCallback(async (id) => {
    await deleteZona(id)
    setZonas(prev => prev.filter(z => z.id !== id))
  }, [])

  return { zonas, loading, addZona, editZona, removeZona, reload: load }
}
