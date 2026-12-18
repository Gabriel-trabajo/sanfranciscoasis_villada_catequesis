// Lógica pura del módulo de Reposición de Clases y Temas Pendientes.
// Sin dependencias externas. La fecha de corte (PR vs PD) viene del snapshot.
import { norm } from './utils'

// Las sesiones anteriores a esta fecha son introductorias → NA (No Aplica), no cuentan.
export const NA_HASTA = '2026-06-06'

export function slug(s = '') {
  return norm(s).replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '')
}

export function overlayKey(alumnoId, codigo) {
  return `${alumnoId}::${codigo}`
}

export function buildOverlay(reposiciones = []) {
  const m = {}
  for (const r of reposiciones) m[r.key] = r
  return m
}

// Estado de una sesión para un alumno.
// Claves del Excel: A/R = Tomó · F = Falta · J = Justificada · '' = vacío.
export function estadoSesion(clave, fecha, corte, repuesta) {
  // Sesiones introductorias (antes del 6-jun): No Aplica, no se contabilizan.
  if (fecha && fecha < NA_HASTA) return 'NA'
  if (repuesta) return 'Repuesta'
  const c = (clave || '').toUpperCase()
  if (c === 'A' || c === 'R') return 'Tomado'
  if (c === 'F') return 'Falta'
  if (c === 'J') return 'Justificada'
  // vacío
  return fecha && fecha < corte ? 'PR' : 'PD'
}

// Resumen de reposición de un alumno respecto al catálogo.
// incluirJ: si true, las Justificadas también se consideran "por reponer".
export function resumenAlumno(alumno, catalogo, corte, overlay, incluirJ = false) {
  const porReponer = []
  const repuestas = []
  const historial = []
  let tomados = 0
  let pd = 0
  let na = 0

  // ¿El alumno ya tiene asistencia registrada? Si no, sus vacíos del pasado NO
  // se consideran "por revisar" (aún no ha iniciado su captura), solo "por definir".
  const celdas = alumno.celdas || {}
  const tieneRegistros = Object.values(celdas).some((v) =>
    ['A', 'F', 'J', 'R'].includes((v || '').toUpperCase()))

  for (const s of catalogo) {
    const clave = celdas[s.codigo] || ''
    const key = overlayKey(alumno.id, s.codigo)
    const ov = overlay[key]
    const repuesta = ov?.estatus === 'Repuesta'
    let estado = estadoSesion(clave, s.fecha, corte, repuesta)
    if (estado === 'PR' && !tieneRegistros) estado = 'PD' // alumno sin iniciar

    historial.push({ ...s, clave, estado, overlay: ov || null })

    if (estado === 'NA') na++
    else if (estado === 'Tomado') tomados++
    else if (estado === 'PD') pd++
    else if (estado === 'Repuesta') {
      repuestas.push({ ...s, estado, claveOriginal: clave, ...ov })
    } else if (estado === 'Falta' || estado === 'PR' || (estado === 'Justificada' && incluirJ)) {
      porReponer.push({ ...s, tipo: estado, clave })
    }
  }

  return {
    porReponer,
    repuestas,
    historial,
    tomados,
    pd,
    na,
    totalReponer: porReponer.length,
    totalRepuestas: repuestas.length,
  }
}

export function catalogoMap(catalogo = []) {
  const m = {}
  for (const c of catalogo) m[c.codigo] = c
  return m
}

// Colores por estado (clases Tailwind ya definidas en el tema franciscano).
export const COLOR_ESTADO = {
  Tomado: 'bg-oliva/15 text-oliva',
  Falta: 'bg-terracota/15 text-terracota',
  PR: 'bg-ocre/15 text-ocre',
  PD: 'bg-crema text-cafe-madera',
  NA: 'bg-arena/40 text-cafe-madera/60',
  Justificada: 'bg-ocre/15 text-ocre',
  Repuesta: 'bg-oliva/20 text-oliva',
}

export const ETIQUETA_TIPO = {
  Falta: 'Falta (F)',
  PR: 'Por revisar',
  Justificada: 'Justificada',
}

// Color de una CLAVE cruda (A/F/J/R) para la vista tipo tabla de Excel.
export const COLOR_CLAVE = {
  A: 'bg-oliva/20 text-oliva',
  R: 'bg-cafe-claro/25 text-cafe-claro',
  F: 'bg-terracota/20 text-terracota',
  J: 'bg-ocre/20 text-ocre',
  '': 'bg-white text-cafe-madera/40',
}

// Ciclo de edición rápida al hacer clic en una celda.
export const SIGUIENTE_CLAVE = { '': 'A', A: 'F', F: 'J', J: 'R', R: '' }
