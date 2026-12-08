// Enums compartidos por los distintos módulos de la app, en español.

export const TIPOS_CULTIVO = [
  'hortaliza', 'frutal', 'cereal', 'leguminosa', 'olivar', 'vinedo', 'otro',
]

export const ESTADOS_CULTIVO = ['activo', 'finalizado']

export const TIPOS_CUIDADO = [
  { value: 'riego', label: 'Riego' },
  { value: 'abonado', label: 'Abonado' },
  { value: 'poda', label: 'Poda' },
  { value: 'tratamiento', label: 'Tratamiento' },
  { value: 'fertilizacion', label: 'Fertilización' },
  { value: 'fitosanitario', label: 'Fitosanitario' },
]

export const TIPOS_ZONA = [
  { value: 'cultivo', label: 'Cultivo' },
  { value: 'bosque', label: 'Bosque' },
  { value: 'acceso', label: 'Acceso' },
  { value: 'edificacion', label: 'Edificación' },
  { value: 'otro', label: 'Otro' },
]

export const TIPOS_RECURSO = [
  { value: 'insumo', label: 'Insumo' },
  { value: 'maquinaria', label: 'Maquinaria' },
  { value: 'proveedor', label: 'Proveedor' },
]

export const RECURRENCIA_OPTIONS = [
  { value: 'ninguna', label: 'No se repite' },
  { value: 'semanal', label: 'Semanal' },
  { value: 'mensual', label: 'Mensual' },
  { value: 'anual', label: 'Anual' },
]

export const ESTADOS_TAREA = ['pendiente', 'hecho']

export const FUENTES_LIMITE = [
  { value: 'catastro', label: 'Catastro' },
  { value: 'sigpac', label: 'SIGPAC' },
  { value: 'manual', label: 'Trazado a mano' },
]
