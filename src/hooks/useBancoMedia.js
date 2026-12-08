import { useState, useEffect, useCallback } from 'react'
import { fetchBancoMedia } from '../services/bancoMediaService'

export function useBancoMedia() {
  const [media, setMedia] = useState([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async (filters = {}) => {
    setLoading(true)
    try { setMedia(await fetchBancoMedia(filters)) }
    catch (e) { console.error('useBancoMedia:', e) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  return { media, loading, reload: load }
}
