import { diasDesde, hoyISO, parseFecha } from './utils'

// Deriva el estatus real de una fila del Divino Niño, marcando "Retrasado"
// si pasaron más de 7 días desde la entrega sin registrar devolución.
export function estatusDivino(fila) {
  if (fila.estatus === 'Devuelto') return 'Devuelto'
  if (fila.fecha_entrega && !fila.fecha_devolucion) {
    const d = diasDesde(fila.fecha_entrega)
    if (d != null && d > 7) return 'Retrasado'
    return 'Entregado'
  }
  return fila.estatus || 'Pendiente'
}

export function resumenDivino(filas) {
  let enCasa = 0, retrasados = 0, pendientes = 0, devueltos = 0
  for (const f of filas) {
    const s = estatusDivino(f)
    if (s === 'Retrasado') retrasados++
    else if (s === 'Entregado') enCasa++
    else if (s === 'Devuelto') devueltos++
    else pendientes++
  }
  return { enCasa, retrasados, pendientes, devueltos, total: filas.length }
}

export function proximosEventos(calendario, limite = 6) {
  const hoy = hoyISO()
  return calendario
    .filter((e) => e.fecha >= hoy && e.estatus !== 'Realizado' && e.estatus !== 'Cancelado')
    .sort((a, b) => a.fecha.localeCompare(b.fecha))
    .slice(0, limite)
}

export function contarActivos(alumnos, sacramentoGrupos, sacramento) {
  const ids = new Set(sacramentoGrupos.filter((g) => g.sacramento === sacramento).map((g) => g.id))
  return alumnos.filter((a) => ids.has(a.grupo_id) && a.estatus === 'Activo').length
}

// Sugiere la siguiente ronda de rotación para un grupo, alternando Grande/Chica
// y evitando repetir a un alumno hasta que todos los activos hayan participado.
export function sugerirSiguienteRonda(grupo, alumnos, divinoGrupo) {
  const activos = alumnos.filter((a) => a.grupo_id === grupo.id && a.estatus === 'Activo')
  if (activos.length === 0) return []

  const vecesPorAlumno = {}
  const ultimaImagenPorAlumno = {}
  let maxSemana = 0
  for (const f of divinoGrupo) {
    maxSemana = Math.max(maxSemana, f.semana_num || 0)
    if (f.alumno_id) {
      vecesPorAlumno[f.alumno_id] = (vecesPorAlumno[f.alumno_id] || 0) + 1
      ultimaImagenPorAlumno[f.alumno_id] = f.tipo_imagen
    }
  }
  const minVeces = Math.min(...activos.map((a) => vecesPorAlumno[a.id] || 0))
  const candidatos = activos
    .filter((a) => (vecesPorAlumno[a.id] || 0) === minVeces)
    .slice(0, 2)
  if (candidatos.length === 0) return []

  const semana = maxSemana + 1
  // Alterna imagen respecto a la última que tuvo cada alumno.
  return candidatos.map((a, i) => {
    let imagen = ultimaImagenPorAlumno[a.id] === 'Grande' ? 'Chica' : 'Grande'
    if (candidatos.length === 2 && i === 1) imagen = candidatos[0]._imgTmp === 'Grande' ? 'Chica' : 'Grande'
    candidatos[i]._imgTmp = imagen
    return {
      grupo_id: grupo.id,
      alumno_id: a.id,
      alumno_nombre: a.nombre_completo,
      semana_num: semana,
      semana_label: `Semana ${semana}`,
      tipo_imagen: imagen,
      fecha_entrega: '',
      fecha_devolucion: '',
      estatus: 'Pendiente',
      observaciones: '',
    }
  })
}
