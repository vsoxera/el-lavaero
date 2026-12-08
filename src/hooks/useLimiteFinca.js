import { useState, useEffect, useCallback } from 'react'
import { fetchLimiteFincaGeo, upsertLimiteFinca } from '../services/mapaService'

export function useLimiteFinca() {
  const [limite, setLimite] = useState(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try { setLimite(await fetchLimiteFincaGeo()) }
    catch (e) { console.error('useLimiteFinca:', e) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const saveLimite = useCallback(async (datos) => {
    const guardado = await upsertLimiteFinca({ id: limite?.id || null, ...datos })
    setLimite(guardado)
    return guardado
  }, [limite])

  return { limite, loading, saveLimite, reload: load }
}
