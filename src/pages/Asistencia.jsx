import { useMemo, useState } from 'react'
import { ClipboardCheck, Printer, Download, Plus } from 'lucide-react'
import { useData } from '../store/DataContext.jsx'
import { SeccionTitulo } from '../components/ui.jsx'
import { hoyISO, formatoFechaLarga, clsx } from '../lib/utils'
import { exportarAsistenciaXlsx } from '../lib/exportar.js'

const CLAVES = [
  { k: 'A', label: 'Asistencia', clase: 'bg-oliva text-white', suave: 'text-oliva' },
  { k: 'F', label: 'Falta', clase: 'bg-terracota text-white', suave: 'text-terracota' },
  { k: 'J', label: 'Justificada', clase: 'bg-ocre text-white', suave: 'text-ocre' },
  { k: 'R', label: 'Retardo', clase: 'bg-cafe-claro text-white', suave: 'text-cafe-claro' },
]

export default function Asistencia() {
  const { state, setAsistencia } = useData()
  const { grupos, alumnos, asistencias } = state
  const [grupoId, setGrupoId] = useState(grupos[0].id)
  const [fecha, setFecha] = useState(hoyISO())
  const [verBajas, setVerBajas] = useState(false)

  const grupo = grupos.find((g) => g.id === grupoId)
  const alumnosGrupo = useMemo(
    () => alumnos
      .filter((a) => a.grupo_id === grupoId && (verBajas || a.estatus === 'Activo'))
      .sort((a, b) => a.nombre_completo.localeCompare(b.nombre_completo)),
    [alumnos, grupoId, verBajas],
  )

  const asisGrupo = useMemo(() => asistencias.filter((x) => x.grupo_id === grupoId), [asistencias, grupoId])
  const sesiones = useMemo(() => {
    const set = new Set(asisGrupo.map((x) => x.fecha_sesion))
    set.add(fecha)
    return [...set].sort()
  }, [asisGrupo, fecha])

  const mapa = useMemo(() => {
    const m = {}
    for (const x of asisGrupo) m[`${x.alumno_id}|${x.fecha_sesion}`] = x.clave
    return m
  }, [asisGrupo])

  const claveDe = (alumnoId, f) => mapa[`${alumnoId}|${f}`]

  const marcar = (alumnoId, clave) => {
    const actual = claveDe(alumnoId, fecha)
    setAsistencia({
      grupo_id: grupoId,
      alumno_id: alumnoId,
      fecha_sesion: fecha,
      clave: actual === clave ? null : clave,
    })
  }

  const resumenAlumno = (alumnoId) => {
    let a = 0, f = 0, j = 0, r = 0
    for (const s of sesiones) {
      const c = claveDe(alumnoId, s)
      if (c === 'A') a++
      else if (c === 'F') f++
      else if (c === 'J') j++
      else if (c === 'R') r++
    }
    const registradas = a + f + j + r
    const pct = registradas ? Math.round(((a + r) / registradas) * 100) : null
    return { a, f, j, r, pct }
  }

  return (
    <div className="space-y-5">
      <SeccionTitulo
        icon={ClipboardCheck}
        acciones={
          <>
            <button
              className="btn-secondary"
              onClick={() => exportarAsistenciaXlsx(grupo, alumnosGrupo, sesiones, mapa)}
            >
              <Download size={16} /> Exportar
            </button>
            <button className="btn-secondary" onClick={() => window.print()}>
              <Printer size={16} /> Imprimir
            </button>
          </>
        }
      >
        Control de Asistencia
      </SeccionTitulo>

      <div className="card p-4 grid sm:grid-cols-2 lg:grid-cols-[2fr_1fr_auto] gap-3 items-end no-print">
        <div>
          <label className="label">Grupo</label>
          <select className="input" value={grupoId} onChange={(e) => setGrupoId(e.target.value)}>
            {grupos.map((g) => (
              <option key={g.id} value={g.id}>{g.sacramento} · {g.apodo} — {g.catequistas}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Sesión (fecha)</label>
          <input type="date" className="input" value={fecha} onChange={(e) => setFecha(e.target.value)} />
        </div>
        <label className="inline-flex items-center gap-2 cursor-pointer text-sm pb-2">
          <input type="checkbox" checked={verBajas} onChange={(e) => setVerBajas(e.target.checked)} />
          Ver bajas
        </label>
      </div>

      {/* Pase de lista de la sesión seleccionada */}
      <div className="card p-4 no-print">
        <h2 className="font-bold text-carbon mb-1">
          Pase de lista · {formatoFechaLarga(fecha)}
        </h2>
        <p className="text-xs text-cafe-madera mb-4">Toca una clave para registrar; toca de nuevo para borrar.</p>
        <ul className="space-y-2">
          {alumnosGrupo.map((a) => {
            const actual = claveDe(a.id, fecha)
            return (
              <li key={a.id} className="flex items-center justify-between gap-3 py-1.5 border-b border-arena/60 last:border-0">
                <span className="text-sm font-medium text-carbon truncate">
                  {a.nombre_completo}
                  {a.estatus === 'Baja' && <span className="text-xs text-terracota ml-2">(baja)</span>}
                </span>
                <div className="flex gap-1.5 shrink-0">
                  {CLAVES.map(({ k, clase, label }) => (
                    <button
                      key={k}
                      title={label}
                      onClick={() => marcar(a.id, k)}
                      className={clsx(
                        'h-9 w-9 rounded-lg text-sm font-bold transition-colors',
                        actual === k ? clase : 'bg-crema text-cafe-madera hover:bg-arena',
                      )}
                    >
                      {k}
                    </button>
                  ))}
                </div>
              </li>
            )
          })}
          {alumnosGrupo.length === 0 && <li className="text-sm text-cafe-madera py-4 text-center">Sin alumnos en este grupo.</li>}
        </ul>
      </div>

      {/* Concentrado imprimible */}
      <div className="card overflow-hidden print-area">
        <div className="px-4 py-3 border-b border-arena">
          <h2 className="font-bold text-carbon">Concentrado de asistencia — {grupo.apodo} ({grupo.sacramento})</h2>
          <p className="text-xs text-cafe-madera">{state.meta.parroquia} · {sesiones.length} sesión(es) · Claves: A/F/J/R</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-crema text-cafe-madera">
                <th className="px-3 py-2 text-left font-semibold">Alumno</th>
                {sesiones.map((s) => (
                  <th key={s} className="px-2 py-2 font-semibold text-center whitespace-nowrap">{s.slice(5)}</th>
                ))}
                <th className="px-3 py-2 font-semibold text-center">A/F/J/R</th>
                <th className="px-3 py-2 font-semibold text-center">% Asist.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-arena">
              {alumnosGrupo.map((a) => {
                const r = resumenAlumno(a.id)
                return (
                  <tr key={a.id}>
                    <td className="px-3 py-2 font-medium text-carbon">{a.nombre_completo}</td>
                    {sesiones.map((s) => {
                      const c = claveDe(a.id, s)
                      const meta = CLAVES.find((x) => x.k === c)
                      return (
                        <td key={s} className={clsx('px-2 py-2 text-center font-bold', meta?.suave)}>
                          {c || '·'}
                        </td>
                      )
                    })}
                    <td className="px-3 py-2 text-center text-xs text-cafe-madera whitespace-nowrap">
                      {r.a}/{r.f}/{r.j}/{r.r}
                    </td>
                    <td className="px-3 py-2 text-center font-semibold">
                      {r.pct == null ? '—' : `${r.pct}%`}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
