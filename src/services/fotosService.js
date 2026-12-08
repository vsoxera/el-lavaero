import { supabase } from './supabase'
import { registrarEnBanco } from './bancoMediaService'

const BUCKET = 'media'
const TABLE = 'fotos'

function buildPath(entidadTipo, entidadId, file) {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
  return `${entidadTipo}/${entidadId}/${Date.now()}_${Math.random().toString(36).slice(2, 7)}_${safeName}`
}

export async function fetchFotos(entidadTipo, entidadId) {
  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .eq('entidad_tipo', entidadTipo)
    .eq('entidad_id', entidadId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data || []
}

export async function uploadFoto(entidadTipo, entidadId, file) {
  const path = buildPath(entidadTipo, entidadId, file)

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { cacheControl: '3600', upsert: false })
  if (uploadError) throw uploadError

  const { data: urlData } = supabase.storage.from(BUCKET).getPublicUrl(path)

  const { data, error } = await supabase
    .from(TABLE)
    .insert([{ entidad_tipo: entidadTipo, entidad_id: entidadId, storage_path: path, url: urlData.publicUrl }])
    .select()
    .single()
  if (error) throw error
  return data
}

// Sube la foto y la registra a la vez en el banco de medios global, pasando
// el contexto denormalizado (módulo, nombre de la entidad) para que sea
// buscable desde MediosView sin tener que repetir esta lógica en cada módulo.
export async function uploadFotoYRegistrar(entidadTipo, entidadId, file, denormContext = {}) {
  const foto = await uploadFoto(entidadTipo, entidadId, file)
  await registrarEnBanco({
    storage_path: foto.storage_path,
    url: foto.url,
    tipo: 'foto',
    entidad_tipo: entidadTipo,
    entidad_id: entidadId,
    archivo_nombre: file.name,
    ...denormContext,
  })
  return foto
}

export async function deleteFoto(id, storagePath) {
  if (storagePath) {
    await supabase.storage.from(BUCKET).remove([storagePath]).catch(() => {})
  }
  const { error } = await supabase.from(TABLE).delete().eq('id', id)
  if (error) throw error
}

// Borrado desde el banco de medios global, donde solo se conoce el
// storage_path (no el id de la fila en "fotos").
export async function deleteFotoByStoragePath(storagePath) {
  await supabase.storage.from(BUCKET).remove([storagePath]).catch(() => {})
  await supabase.from(TABLE).delete().eq('storage_path', storagePath)
}
