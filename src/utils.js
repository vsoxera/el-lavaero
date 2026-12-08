// Utilidades de fecha compartidas por los distintos módulos.

export function toYMD(date) {
  if (!date) return ''
  const d = date instanceof Date ? date : new Date(date)
  if (Number.isNaN(d.getTime())) return ''
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function parseYMD(ymd) {
  if (!ymd) return null
  const [y, m, d] = ymd.split('-').map(Number)
  if (!y || !m || !d) return null
  return new Date(y, m - 1, d)
}

export function todayYMD() {
  return toYMD(new Date())
}

// Diferencia en días entre `fecha` (YYYY-MM-DD) y hoy. Negativo = ya pasó.
export function daysDiff(fechaYMD) {
  const fecha = parseYMD(fechaYMD)
  if (!fecha) return null
  const hoy = new Date()
  const a = new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate())
  const b = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())
  return Math.round((a - b) / 86400000)
}

export function formatFechaCorta(ymd) {
  const d = parseYMD(ymd)
  if (!d) return ''
  return d.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })
}

export function stripAccents(str) {
  return String(str || '').normalize('NFD').replace(/[̀-ͯ]/g, '')
}

// ── Recurrencia simple (tareas de la agenda) ──────────────────────
// No es RRULE: solo "cada N periodos" a partir de una fecha de inicio,
// suficiente para riego/abonado/poda periódicos de una finca.

export function addPeriod(ymd, recurrencia, n = 1) {
  const d = parseYMD(ymd)
  if (!d) return ymd
  if (recurrencia === 'semanal') d.setDate(d.getDate() + 7 * n)
  else if (recurrencia === 'mensual') d.setMonth(d.getMonth() + n)
  else if (recurrencia === 'anual') d.setFullYear(d.getFullYear() + n)
  return toYMD(d)
}

// Próxima ocurrencia pendiente de una tarea: la primera fecha de su
// recurrencia que no haya sido descartada (descartado_hasta). Puede caer en
// el pasado (vencida) o en el futuro (próxima) — quien la use decide qué
// hacer según la compare con hoy.
export function nextOccurrence(tarea) {
  if (tarea.estado === 'hecho') return null
  if (!tarea.recurrencia || tarea.recurrencia === 'ninguna') {
    return tarea.fecha_inicio
  }
  let fecha = tarea.fecha_inicio
  let guard = 0
  while (tarea.descartado_hasta && fecha <= tarea.descartado_hasta && guard++ < 1000) {
    fecha = addPeriod(fecha, tarea.recurrencia, 1)
  }
  return fecha
}

// Todas las fechas en que cae una tarea (simple o recurrente) dentro de
// [startYMD, endYMD], sin contar las ya descartadas.
export function occurrencesInRange(tarea, startYMD, endYMD) {
  if (!tarea.recurrencia || tarea.recurrencia === 'ninguna') {
    return tarea.fecha_inicio >= startYMD && tarea.fecha_inicio <= endYMD ? [tarea.fecha_inicio] : []
  }
  const out = []
  let fecha = tarea.fecha_inicio
  let guard = 0
  while (fecha <= endYMD && guard++ < 2000) {
    const descartada = tarea.descartado_hasta && fecha <= tarea.descartado_hasta
    if (fecha >= startYMD && !descartada) out.push(fecha)
    fecha = addPeriod(fecha, tarea.recurrencia, 1)
  }
  return out
}
