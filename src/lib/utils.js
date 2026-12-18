// Utilidades compartidas (sin dependencias externas)

export function stripAccents(s = '') {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '')
}

export function norm(s = '') {
  return stripAccents(String(s)).toLowerCase().trim()
}

export function hoyISO() {
  const d = new Date()
  const off = d.getTimezoneOffset()
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 10)
}

// Diferencia en días entre una fecha (varios formatos) y hoy.
export function diasDesde(fechaStr) {
  const d = parseFecha(fechaStr)
  if (!d) return null
  const ms = Date.now() - d.getTime()
  return Math.floor(ms / 86400000)
}

// Intenta parsear fechas dd/mm/yyyy, yyyy-mm-dd, dd-Mmm-yyyy, etc.
export function parseFecha(s) {
  if (!s) return null
  const t = String(s).trim()
  let m = t.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (m) return new Date(+m[1], +m[2] - 1, +m[3])
  m = t.match(/^(\d{1,2})[/](\d{1,2})[/](\d{4})$/)
  if (m) return new Date(+m[3], +m[2] - 1, +m[1])
  const meses = {
    ene: 0, feb: 1, mar: 2, abr: 3, may: 4, jun: 5, jul: 6,
    ago: 7, sep: 8, oct: 9, nov: 10, dic: 11,
  }
  m = t.match(/^(\d{1,2})[/\- ]([A-Za-záéíóú]{3,})[/\- ](\d{4})$/)
  if (m) {
    const mes = meses[norm(m[2]).slice(0, 3)]
    if (mes != null) return new Date(+m[3], mes, +m[1])
  }
  const d = new Date(t)
  return isNaN(d) ? null : d
}

export function formatoFechaLarga(fechaISO) {
  const d = parseFecha(fechaISO)
  if (!d) return fechaISO || ''
  return d.toLocaleDateString('es-MX', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
  })
}

export function clsx(...xs) {
  return xs.filter(Boolean).join(' ')
}

export function descargarArchivo(nombre, contenido, tipo = 'application/json') {
  const blob = contenido instanceof Blob ? contenido : new Blob([contenido], { type: tipo })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = nombre
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
