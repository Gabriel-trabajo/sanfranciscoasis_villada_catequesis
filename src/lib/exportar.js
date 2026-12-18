// Exportación a .xlsx (ExcelJS, licencia MIT) y .csv, 100% en el navegador.
// ExcelJS se carga de forma diferida (import dinámico) para no pesar en el arranque.
import { descargarArchivo } from './utils'
import { resumenAlumno } from './reposicion'

async function getExcelJS() {
  return (await import('exceljs')).default
}

const BORDE = { style: 'thin', color: { argb: 'FFDFD3C3' } }

function estilizaEncabezado(row) {
  row.eachCell((c) => {
    c.font = { bold: true, color: { argb: 'FFF7F3EB' } }
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4A3525' } }
    c.alignment = { vertical: 'middle', horizontal: 'left' }
    c.border = { top: BORDE, left: BORDE, bottom: BORDE, right: BORDE }
  })
}

function autoAncho(ws) {
  ws.columns.forEach((col) => {
    let max = 10
    col.eachCell({ includeEmpty: false }, (c) => {
      const l = c.value ? String(c.value).length : 0
      if (l > max) max = l
    })
    col.width = Math.min(max + 2, 48)
  })
}

async function descargarLibro(wb, nombre) {
  const buf = await wb.xlsx.writeBuffer()
  descargarArchivo(
    nombre,
    new Blob([buf], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    }),
  )
}

export async function exportarDirectorioXlsx(alumnos, grupos) {
  const ExcelJS = await getExcelJS()
  const wb = new ExcelJS.Workbook()
  const ws = wb.addWorksheet('Directorio')
  const mapGrupo = Object.fromEntries(grupos.map((g) => [g.id, g]))
  ws.addRow([
    'Sacramento', 'Grupo', 'Catequista', 'No.', 'Nombre Completo', 'Estatus',
    'Fecha Nacimiento', 'Domicilio', 'Teléfono', 'Madre/Padre',
    'Autorizado Recoger', 'Notas Médicas / Observaciones', 'Curso',
    'Alerta Médica', 'Expediente PDF',
  ])
  estilizaEncabezado(ws.getRow(1))
  alumnos.forEach((a, i) => {
    const g = mapGrupo[a.grupo_id] || {}
    ws.addRow([
      g.sacramento || '', g.apodo || g.catequistas || '', g.catequistas || '',
      i + 1, a.nombre_completo, a.estatus, a.fecha_nacimiento, a.domicilio,
      a.telefono, a.madre_padre, a.autorizado_recoger, a.notas_medicas,
      a.ciclo_origen || '', a.tiene_alerta_medica ? 'Sí' : 'No',
      a.tiene_pdf_inscripcion ? 'Sí' : 'Falta',
    ])
  })
  autoAncho(ws)
  await descargarLibro(wb, 'Directorio_Catequesis.xlsx')
}

export async function exportarDivinoXlsx(filas, grupos) {
  const ExcelJS = await getExcelJS()
  const wb = new ExcelJS.Workbook()
  const ws = wb.addWorksheet('Divino Niño')
  const mapGrupo = Object.fromEntries(grupos.map((g) => [g.id, g]))
  ws.addRow([
    'Grupo', 'Semana', 'Alumno', 'Imagen', 'Fecha Entrega',
    'Fecha Devolución', 'Estatus', 'Firma / Observaciones',
  ])
  estilizaEncabezado(ws.getRow(1))
  filas.forEach((f) => {
    const g = mapGrupo[f.grupo_id] || {}
    ws.addRow([
      g.apodo || g.catequistas || '', f.semana_label || `Semana ${f.semana_num || ''}`,
      f.alumno_nombre, f.tipo_imagen, f.fecha_entrega, f.fecha_devolucion,
      f.estatus, f.observaciones,
    ])
  })
  autoAncho(ws)
  await descargarLibro(wb, 'Control_Divino_Nino.xlsx')
}

export async function exportarAsistenciaXlsx(grupo, alumnos, fechas, asistenciasMap) {
  const ExcelJS = await getExcelJS()
  const wb = new ExcelJS.Workbook()
  const ws = wb.addWorksheet('Asistencia')
  ws.addRow([`Grupo: ${grupo.apodo} — ${grupo.catequistas} (${grupo.sacramento})`])
  ws.getRow(1).font = { bold: true, size: 13 }
  const enc = ['No.', 'Alumno', ...fechas, '% Asist.']
  ws.addRow(enc)
  estilizaEncabezado(ws.getRow(2))
  alumnos.forEach((a, i) => {
    const claves = fechas.map((f) => asistenciasMap[`${a.id}|${f}`] || '')
    const presentes = claves.filter((c) => c === 'A' || c === 'R').length
    const registradas = claves.filter((c) => c).length
    const pct = registradas ? Math.round((presentes / registradas) * 100) + '%' : '—'
    ws.addRow([i + 1, a.nombre_completo, ...claves, pct])
  })
  autoAncho(ws)
  await descargarLibro(wb, `Asistencia_${grupo.apodo.replace(/\W+/g, '_')}.xlsx`)
}

// Reporte de reposiciones: una fila por (alumno, tema pendiente o repuesto).
// Nombre de archivo con fecha y hora para identificar el más reciente.
export async function exportarReposicionesXlsx(snapshot, overlay, incluirJ = false) {
  const ExcelJS = await getExcelJS()
  const wb = new ExcelJS.Workbook()
  const ws = wb.addWorksheet('Reposiciones')
  ws.addRow([
    'Catequista', 'Sacramento', 'Alumno', 'Código', 'Tema / Actividad',
    'Fecha sesión', 'Estatus', 'Fecha reposición', 'Nota',
  ])
  estilizaEncabezado(ws.getRow(1))
  const { catalogo, corte } = snapshot
  for (const al of snapshot.alumnos) {
    const r = resumenAlumno(al, catalogo, corte, overlay, incluirJ)
    for (const p of r.porReponer) {
      ws.addRow([
        al.catequista, al.sacramento, al.nombre_completo, p.codigo, p.titulo,
        p.fecha || '', p.tipo === 'PR' ? 'Por revisar' : 'Pendiente', '', '',
      ])
    }
    for (const p of r.repuestas) {
      ws.addRow([
        al.catequista, al.sacramento, al.nombre_completo, p.codigo, p.titulo,
        p.fecha || '', 'Repuesta', p.fecha_reposicion || '', p.nota || '',
      ])
    }
  }
  autoAncho(ws)
  const ahora = new Date()
  const p = (n) => String(n).padStart(2, '0')
  const sello = `${ahora.getFullYear()}-${p(ahora.getMonth() + 1)}-${p(ahora.getDate())}_${p(ahora.getHours())}-${p(ahora.getMinutes())}`
  await descargarLibro(wb, `Reposiciones_${sello}.xlsx`)
}

export function exportarCSV(nombre, encabezados, filas) {
  const esc = (v) => {
    const s = v == null ? '' : String(v)
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s
  }
  const lineas = [encabezados, ...filas].map((r) => r.map(esc).join(','))
  descargarArchivo(nombre, '﻿' + lineas.join('\r\n'), 'text/csv;charset=utf-8')
}
