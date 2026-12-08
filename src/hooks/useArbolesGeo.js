import { useState, useEffect, useCallback } from 'react'
import { fetchArbolesGeo, upsertArbol, deleteArbolGeo } from '../services/mapaService'

export function useArbolesGeo() {
  const [arboles, setArboles] = useState([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try { setArboles(await fetchArbolesGeo()) }
    catch (e) { console.error('useArbolesGeo:', e) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const saveArbol = useCallback(async (arbol) => {
    const guardado = await upsertArbol(arbol)
    setArboles(prev => {
      const existe = prev.some(a => a.id === guardado.id)
      return existe ? prev.map(a => (a.id === guardado.id ? { ...a, ...guardado } : a)) : [...prev, guardado]
    })
    return guardado
  }, [])

  const removeArbol = useCallback(async (id) => {
    await deleteArbolGeo(id)
    setArboles(prev => prev.filter(a => a.id !== id))
  }, [])

  return { arboles, loading, saveArbol, removeArbol, reload: load }
}
