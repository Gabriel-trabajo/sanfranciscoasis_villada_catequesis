// Lee en el navegador el Excel "Calendario_Asistencia_por_Catequista" y produce
// el mismo snapshot que scripts/ingest_reposicion.py. ExcelJS se carga diferido.
import { norm } from './utils'
import { slug } from './reposicion'

const CLAVES = new Set(['A', 'F', 'J', 'R'])

function txt(v) {
  if (v == null) return ''
  if (typeof v === 'object') {
    if (v instanceof Date) return v.toISOString().slice(0, 10)
    if (v.text) return String(v.text).trim()
    if (v.result != null) return String(v.result).trim()
    if (v.richText) return v.richText.map((t) => t.text).join('').trim()
    return ''
  }
  return String(v).trim()
}

function fechaISO(v) {
  if (v == null || v === '') return null
  if (v instanceof Date) return v.toISOString().slice(0, 10)
  const t = txt(v)
  let m = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)
  if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`
  m = t.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (m) return t.slice(0, 10)
  return null
}

// row.values es 1-indexed (índice 0 vacío). Devuelve array 0-indexed de strings.
function fila(ws, n) {
  const vals = ws.getRow(n).values || []
  const out = []
  for (let i = 1; i < vals.length; i++) out[i - 1] = txt(vals[i])
  return out
}

function leerIndice(wb) {
  const ws = wb.getWorksheet('Índice de Catequistas')
  const grupos = {}
  if (!ws) return grupos
  ws.eachRow((row, i) => {
    if (i < 5) return
    const v = []
    const raw = row.values || []
    for (let k = 1; k < raw.length; k++) v[k - 1] = txt(raw[k])
    if (!v[1] || (v[0] || '').toUpperCase().startsWith('TOTAL')) return
    const hoja = v[3]
    if (hoja) grupos[hoja] = { catequista: v[1], sacramento: v[2] }
  })
  return grupos
}

function leerCatalogo(wb) {
  const ws = wb.getWorksheet('Catálogo de Temas')
  const cat = []
  if (!ws) return cat
  let hdr = null
  ws.eachRow((row, i) => {
    const v = (row.values || []).map((x) => norm(txt(x)))
    if (hdr == null && v.includes('codigo')) hdr = i
  })
  if (hdr == null) hdr = 3
  let orden = 0
  ws.eachRow((row, i) => {
    if (i <= hdr) return
    const raw = row.values || []
    const v = []
    for (let k = 1; k < raw.length; k++) v[k - 1] = raw[k]
    const codigo = txt(v[3])
    if (!codigo) return
    orden++
    cat.push({
      codigo,
      mes: txt(v[1]),
      fecha: fechaISO(v[2]),
      titulo: txt(v[4]),
      orden,
    })
  })
  return cat
}

function leerGrupo(ws) {
  const maxRow = ws.rowCount
  let hdrIdx = null
  for (let i = 1; i <= maxRow; i++) {
    const r = fila(ws, i)
    if ((r[0] || '').toLowerCase() === 'no.' && norm(r[1] || '').includes('nombre completo')) {
      hdrIdx = i
      break
    }
  }
  if (hdrIdx == null) return []
  const codRow = fila(ws, hdrIdx + 1)
  const colCodigo = {}
  for (let ci = 2; ci < codRow.length; ci++) {
    const c = codRow[ci]
    if (c && norm(c) !== 'codigo de tema (ver catalogo de temas)') colCodigo[ci] = c
  }
  const alumnos = []
  for (let i = hdrIdx + 2; i <= maxRow; i++) {
    const v = fila(ws, i)
    const nombre = v[1] || ''
    if (!nombre) continue
    if (norm(v[0] || '').startsWith('ninos que tomaron') || norm(nombre).startsWith('ninos que tomaron')) break
    const celdas = {}
    for (const ci of Object.keys(colCodigo)) {
      const clave = (v[ci] || '').toUpperCase()
      if (CLAVES.has(clave)) celdas[colCodigo[ci]] = clave
    }
    alumnos.push({ no: v[0], nombre_completo: nombre, celdas })
  }
  return alumnos
}

export async function parseReposicionExcel(arrayBuffer, corte = '2026-12-05') {
  const ExcelJS = (await import('exceljs')).default
  const wb = new ExcelJS.Workbook()
  await wb.xlsx.load(arrayBuffer)

  const indice = leerIndice(wb)
  const catalogo = leerCatalogo(wb)
  const grupos = []
  const alumnos = []

  wb.eachSheet((ws) => {
    const hoja = ws.name
    if (!indice[hoja]) return
    const meta = indice[hoja]
    const grupoKey = slug(hoja)
    grupos.push({ grupo_key: grupoKey, hoja, catequista: meta.catequista, sacramento: meta.sacramento })
    for (const a of leerGrupo(ws)) {
      alumnos.push({
        id: `rep::${grupoKey}::${slug(a.nombre_completo)}`,
        grupo_key: grupoKey,
        catequista: meta.catequista,
        sacramento: meta.sacramento,
        no: a.no,
        nombre_completo: a.nombre_completo,
        celdas: a.celdas,
      })
    }
  })

  if (grupos.length === 0 || catalogo.length === 0) {
    throw new Error('El archivo no tiene la estructura esperada (Índice de Catequistas / Catálogo de Temas).')
  }

  return {
    meta: { generado_en: new Date().toISOString(), corte, fuente: 'Importado en la app' },
    catalogo,
    grupos,
    alumnos,
  }
}
