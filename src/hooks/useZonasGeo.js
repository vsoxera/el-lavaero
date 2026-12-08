import { useState, useEffect, useCallback } from 'react'
import { fetchZonasGeo, upsertZona, deleteZonaGeo } from '../services/mapaService'

export function useZonasGeo() {
  const [zonas, setZonas] = useState([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try { setZonas(await fetchZonasGeo()) }
    catch (e) { console.error('useZonasGeo:', e) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const saveZona = useCallback(async (zona) => {
    const guardada = await upsertZona(zona)
    setZonas(prev => {
      const existe = prev.some(z => z.id === guardada.id)
      return existe ? prev.map(z => (z.id === guardada.id ? { ...z, ...guardada } : z)) : [...prev, guardada]
    })
    return guardada
  }, [])

  const removeZona = useCallback(async (id) => {
    await deleteZonaGeo(id)
    setZonas(prev => prev.filter(z => z.id !== id))
  }, [])

  return { zonas, loading, saveZona, removeZona, reload: load }
}
