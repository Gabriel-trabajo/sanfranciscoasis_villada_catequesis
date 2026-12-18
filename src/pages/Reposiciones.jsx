import { useMemo, useRef, useState } from 'react'
import {
  ListChecks, Search, Upload, Save, ChevronDown, ChevronRight, Check,
  RotateCcw, X, AlertTriangle, Info,
} from 'lucide-react'
import { useData } from '../store/DataContext.jsx'
import { SeccionTitulo } from '../components/ui.jsx'
import { norm, clsx, formatoFechaLarga, hoyISO } from '../lib/utils'
import {
  buildOverlay, resumenAlumno, COLOR_ESTADO, ETIQUETA_TIPO,
  COLOR_CLAVE, SIGUIENTE_CLAVE, NA_HASTA,
} from '../lib/reposicion.js'
import { parseReposicionExcel } from '../lib/parseReposicion.js'
import { exportarReposicionesXlsx } from '../lib/exportar.js'

export default function Reposiciones() {
  const { state, marcarRepuesta, quitarRepuesta, actualizarSnapshotRep, setCeldaRep } = useData()
  const snap = state.rep_snapshot
  const overlay = useMemo(() => buildOverlay(state.reposiciones), [state.reposiciones])

  const [tab, setTab] = useState('tabla')
  const [incluirJ, setIncluirJ] = useState(false)
  const [reponer, setReponer] = useState(null) // {alumno, item}
  const fileRef = useRef(null)
  const [msg, setMsg] = useState(null)

  const importar = async (file) => {
    if (!file) return
    try {
      const parsed = await parseReposicionExcel(await file.arrayBuffer(), snap.corte)
      actualizarSnapshotRep({
        corte: snap.corte,
        generado_en: parsed.meta.generado_en,
        fuente: parsed.meta.fuente,
        catalogo: parsed.catalogo,
        grupos: parsed.grupos,
        alumnos: parsed.alumnos,
      })
      setMsg({ ok: true, t: `Excel importado: ${parsed.alumnos.length} alumnos, ${parsed.grupos.length} grupos. Tus reposiciones registradas se conservan.` })
    } catch (e) {
      setMsg({ ok: false, t: 'No se pudo leer el archivo: ' + e.message })
    } finally {
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  return (
    <div className="space-y-5">
      <SeccionTitulo
        icon={ListChecks}
        acciones={
          <>
            <input ref={fileRef} type="file" accept=".xlsx" className="hidden" onChange={(e) => importar(e.target.files?.[0])} />
            <button className="btn-secondary" onClick={() => fileRef.current?.click()}>
              <Upload size={16} /> Importar Excel
            </button>
            <button className="btn-primary" onClick={() => exportarReposicionesXlsx(snap, overlay, incluirJ)}>
              <Save size={16} /> Guardar cambios
            </button>
          </>
        }
      >
        Reposición de Clases y Temas
      </SeccionTitulo>

      {msg && (
        <div className={clsx('card p-3 text-sm', msg.ok ? 'text-oliva border-oliva/30' : 'text-terracota border-terracota/30')}>
          {msg.t}
        </div>
      )}

      {/* Tabs + toggle */}
      <div className="flex items-center gap-2 flex-wrap no-print">
        {[['catequista', 'Por Catequista'], ['global', 'Búsqueda por Niño'], ['tabla', 'Tabla (Excel)']].map(([k, label]) => (
          <button key={k} onClick={() => setTab(k)}
            className={clsx('btn', tab === k ? 'bg-cafe text-pergamino' : 'bg-crema text-cafe border border-arena')}>
            {label}
          </button>
        ))}
        {tab !== 'tabla' && (
          <label className="ml-auto inline-flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={incluirJ} onChange={(e) => setIncluirJ(e.target.checked)} />
            Contar Justificadas (J) como pendientes
          </label>
        )}
      </div>

      <LeyendaCorte corte={snap.corte} />

      {tab === 'catequista' && <VistaCatequista snap={snap} overlay={overlay} incluirJ={incluirJ} onReponer={setReponer} onQuitar={quitarRepuesta} />}
      {tab === 'global' && <VistaGlobal snap={snap} overlay={overlay} incluirJ={incluirJ} onReponer={setReponer} onQuitar={quitarRepuesta} />}
      {tab === 'tabla' && <VistaTabla snap={snap} setCelda={setCeldaRep} />}

      {reponer && (
        <ModalReponer
          alumno={reponer.alumno}
          item={reponer.item}
          onClose={() => setReponer(null)}
          onGuardar={({ fecha, nota }) => {
            marcarRepuesta(reponer.alumno.id, reponer.item.codigo, { fecha_reposicion: fecha, nota })
            setReponer(null)
          }}
        />
      )}
    </div>
  )
}

function LeyendaCorte({ corte }) {
  return (
    <p className="text-xs text-cafe-madera flex items-start gap-1.5 no-print">
      <Info size={13} className="mt-0.5 shrink-0" />
      <span>
        Pendientes = <b>Falta (F)</b> + <b>Por revisar (PR)</b> (sesiones sin registro de alumnos ya iniciados).
        Las sesiones introductorias anteriores al <b>6-jun-2026</b> son <b>NA (No Aplica)</b> y no cuentan;
        las futuras quedan como <b>Por definir</b>.
      </span>
    </p>
  )
}

/* ---------------- Vista por Catequista ---------------- */
function VistaCatequista({ snap, overlay, incluirJ, onReponer, onQuitar }) {
  const [grupoKey, setGrupoKey] = useState(snap.grupos[0]?.grupo_key || '')
  const [soloPendientes, setSoloPendientes] = useState(true)
  const [abierto, setAbierto] = useState(null)

  const alumnos = useMemo(() => {
    return snap.alumnos
      .filter((a) => a.grupo_key === grupoKey)
      .map((a) => ({ a, r: resumenAlumno(a, snap.catalogo, snap.corte, overlay, incluirJ) }))
      .sort((x, y) => y.r.totalReponer - x.r.totalReponer || x.a.nombre_completo.localeCompare(y.a.nombre_completo))
  }, [snap, grupoKey, overlay, incluirJ])

  const visibles = soloPendientes ? alumnos.filter((x) => x.r.totalReponer > 0) : alumnos
  const totPend = alumnos.reduce((s, x) => s + x.r.totalReponer, 0)
  const totRep = alumnos.reduce((s, x) => s + x.r.totalRepuestas, 0)
  const conPend = alumnos.filter((x) => x.r.totalReponer > 0).length

  return (
    <div className="space-y-4">
      <div className="card p-4 grid sm:grid-cols-2 gap-3 items-end no-print">
        <div>
          <label className="label">Catequista / Grupo</label>
          <select className="input" value={grupoKey} onChange={(e) => { setGrupoKey(e.target.value); setAbierto(null) }}>
            {snap.grupos.map((g) => (
              <option key={g.grupo_key} value={g.grupo_key}>{g.sacramento} · {g.catequista}</option>
            ))}
          </select>
        </div>
        <label className="inline-flex items-center gap-2 text-sm cursor-pointer pb-2">
          <input type="checkbox" checked={soloPendientes} onChange={(e) => setSoloPendientes(e.target.checked)} />
          Mostrar solo alumnos con pendientes
        </label>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <MiniKpi tono="bg-terracota/10 text-terracota" val={totPend} label="Temas por reponer" />
        <MiniKpi tono="bg-ocre/10 text-ocre" val={conPend} label="Alumnos con pendientes" />
        <MiniKpi tono="bg-oliva/10 text-oliva" val={totRep} label="Reposiciones registradas" />
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-crema text-left text-cafe-madera">
                <th className="px-4 py-3 font-semibold">Alumno</th>
                <th className="px-4 py-3 font-semibold text-center">Por reponer</th>
                <th className="px-4 py-3 font-semibold hidden md:table-cell">Temas pendientes</th>
                <th className="px-4 py-3 font-semibold text-center">Repuestas</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-arena">
              {visibles.map(({ a, r }) => (
                <FilaAlumno key={a.id} a={a} r={r} abierto={abierto === a.id}
                  onToggle={() => setAbierto(abierto === a.id ? null : a.id)}
                  onReponer={onReponer} onQuitar={onQuitar} />
              ))}
              {visibles.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-10 text-center text-cafe-madera">
                  Sin alumnos con pendientes en este grupo. 🎉
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function FilaAlumno({ a, r, abierto, onToggle, onReponer, onQuitar }) {
  return (
    <>
      <tr className="hover:bg-crema/40 cursor-pointer" onClick={onToggle}>
        <td className="px-4 py-3 font-medium text-carbon flex items-center gap-2">
          {abierto ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          {a.nombre_completo}
        </td>
        <td className="px-4 py-3 text-center">
          <span className={clsx('badge', r.totalReponer > 0 ? 'bg-terracota/15 text-terracota' : 'bg-oliva/15 text-oliva')}>
            {r.totalReponer}
          </span>
        </td>
        <td className="px-4 py-3 hidden md:table-cell">
          <div className="flex flex-wrap gap-1">
            {r.porReponer.slice(0, 6).map((p) => (
              <span key={p.codigo} className={clsx('badge', COLOR_ESTADO[p.tipo])}>{p.codigo}</span>
            ))}
            {r.porReponer.length > 6 && <span className="badge bg-crema text-cafe-madera">+{r.porReponer.length - 6}</span>}
          </div>
        </td>
        <td className="px-4 py-3 text-center text-oliva font-semibold">{r.totalRepuestas || '—'}</td>
        <td className="px-4 py-3 text-right text-cafe-madera text-xs">{abierto ? 'Cerrar' : 'Ver'}</td>
      </tr>
      {abierto && (
        <tr>
          <td colSpan={5} className="px-4 py-3 bg-crema/30">
            <DetalleAlumno a={a} r={r} onReponer={onReponer} onQuitar={onQuitar} />
          </td>
        </tr>
      )}
    </>
  )
}

/* ---------------- Búsqueda Global ---------------- */
function VistaGlobal({ snap, overlay, incluirJ, onReponer, onQuitar }) {
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(null)

  const resultados = useMemo(() => {
    const term = norm(q)
    if (!term) return []
    return snap.alumnos
      .filter((a) => norm(a.nombre_completo).includes(term))
      .map((a) => ({ a, r: resumenAlumno(a, snap.catalogo, snap.corte, overlay, incluirJ) }))
      .sort((x, y) => y.r.totalReponer - x.r.totalReponer)
      .slice(0, 30)
  }, [q, snap, overlay, incluirJ])

  const selData = sel ? resultados.find((x) => x.a.id === sel) || null : null

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-cafe-madera" size={18} />
          <input autoFocus className="input pl-10" placeholder="Buscar niño por nombre o apellido…"
            value={q} onChange={(e) => { setQ(e.target.value); setSel(null) }} />
        </div>
      </div>

      {q && resultados.length === 0 && (
        <div className="card p-8 text-center text-cafe-madera">Sin coincidencias para “{q}”.</div>
      )}

      <div className="space-y-2">
        {resultados.map(({ a, r }) => (
          <div key={a.id} className="card overflow-hidden">
            <button className="w-full flex items-center justify-between gap-3 p-4 text-left hover:bg-crema/40"
              onClick={() => setSel(sel === a.id ? null : a.id)}>
              <div className="min-w-0">
                <p className="font-semibold text-carbon">{a.nombre_completo}</p>
                <p className="text-xs text-cafe-madera">{a.catequista} · {a.sacramento}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className={clsx('badge', r.totalReponer > 0 ? 'bg-terracota/15 text-terracota' : 'bg-oliva/15 text-oliva')}>
                  {r.totalReponer} pend.
                </span>
                {r.totalRepuestas > 0 && <span className="badge bg-oliva/15 text-oliva">{r.totalRepuestas} ✓</span>}
                {sel === a.id ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
              </div>
            </button>
            {sel === a.id && selData && (
              <div className="p-4 border-t border-arena bg-crema/20">
                <DetalleAlumno a={a} r={r} onReponer={onReponer} onQuitar={onQuitar} mostrarHistorial />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

/* ---------------- Detalle compartido ---------------- */
function DetalleAlumno({ a, r, onReponer, onQuitar, mostrarHistorial = false }) {
  return (
    <div className="space-y-4">
      {/* Pendientes */}
      <div>
        <h4 className="text-xs font-semibold uppercase tracking-wide text-cafe-madera mb-2">
          Por reponer ({r.totalReponer})
        </h4>
        {r.porReponer.length === 0 ? (
          <p className="text-sm text-oliva">Sin temas pendientes. 🎉</p>
        ) : (
          <ul className="space-y-1.5">
            {r.porReponer.map((p) => (
              <li key={p.codigo} className="flex items-center justify-between gap-2 bg-white rounded-lg border border-arena px-3 py-2">
                <div className="min-w-0">
                  <span className={clsx('badge mr-2', COLOR_ESTADO[p.tipo])}>{p.codigo}</span>
                  <span className="text-sm text-carbon">{p.titulo}</span>
                  <span className="block text-xs text-cafe-madera">{p.fecha ? formatoFechaLarga(p.fecha) : ''} · {ETIQUETA_TIPO[p.tipo] || p.tipo}</span>
                </div>
                <button className="btn-primary py-1.5 shrink-0" onClick={() => onReponer({ alumno: a, item: p })}>
                  <Check size={15} /> Reponer
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Repuestas */}
      {r.repuestas.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wide text-cafe-madera mb-2">
            Repuestas ({r.totalRepuestas})
          </h4>
          <ul className="space-y-1.5">
            {r.repuestas.map((p) => (
              <li key={p.codigo} className="flex items-center justify-between gap-2 bg-oliva/5 rounded-lg border border-oliva/30 px-3 py-2">
                <div className="min-w-0">
                  <span className="badge bg-oliva/20 text-oliva mr-2"><Check size={12} /> {p.codigo}</span>
                  <span className="text-sm text-carbon">{p.titulo}</span>
                  <span className="block text-xs text-cafe-madera">
                    Repuesta: {p.fecha_reposicion || '—'}{p.nota ? ` · ${p.nota}` : ''}
                  </span>
                </div>
                <button className="btn-ghost py-1.5 shrink-0" title="Deshacer reposición" onClick={() => onQuitar(a.id, p.codigo)}>
                  <RotateCcw size={15} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Historial completo (solo en búsqueda global) */}
      {mostrarHistorial && (
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wide text-cafe-madera mb-2">
            Historial completo · {r.tomados} tomados · {r.pd} por definir
          </h4>
          <div className="flex flex-wrap gap-1">
            {r.historial.map((h) => (
              <span key={h.codigo} title={`${h.titulo} — ${h.fecha || ''} (${h.estado})`}
                className={clsx('badge', COLOR_ESTADO[h.estado] || 'bg-crema text-cafe-madera')}>
                {h.codigo}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

/* ---------------- Modal registrar reposición ---------------- */
function ModalReponer({ alumno, item, onClose, onGuardar }) {
  const [fecha, setFecha] = useState(hoyISO())
  const [nota, setNota] = useState('')
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print">
      <div className="absolute inset-0 bg-carbon/60" onClick={onClose} />
      <div className="relative bg-pergamino w-full max-w-md rounded-xl shadow-xl">
        <div className="bg-cafe text-pergamino px-5 py-3 flex items-center justify-between rounded-t-xl">
          <h3 className="font-bold">Registrar reposición</h3>
          <button onClick={onClose}><X size={20} /></button>
        </div>
        <div className="p-5 space-y-3">
          <p className="text-sm text-cafe-madera">
            <b className="text-carbon">{alumno.nombre_completo}</b><br />
            {item.codigo} — {item.titulo}
          </p>
          <div>
            <label className="label">Fecha de reposición</label>
            <input type="date" className="input" value={fecha} onChange={(e) => setFecha(e.target.value)} />
          </div>
          <div>
            <label className="label">Nota / Observación (opcional)</label>
            <input className="input" value={nota} placeholder="Ej. repuso en clase del sábado"
              onChange={(e) => setNota(e.target.value)} />
          </div>
        </div>
        <div className="border-t border-arena px-5 py-3 flex justify-end gap-2">
          <button className="btn-secondary" onClick={onClose}>Cancelar</button>
          <button className="btn-primary" onClick={() => onGuardar({ fecha, nota })}><Check size={16} /> Marcar repuesta</button>
        </div>
      </div>
    </div>
  )
}

function MiniKpi({ tono, val, label }) {
  return (
    <div className={clsx('rounded-lg p-3', tono)}>
      <p className="text-2xl font-bold leading-none">{val}</p>
      <p className="text-xs font-medium mt-1 opacity-90">{label}</p>
    </div>
  )
}

/* ---------------- Vista Tabla (tipo Excel, edición rápida) ---------------- */
function VistaTabla({ snap, setCelda }) {
  const [grupoKey, setGrupoKey] = useState(snap.grupos[0]?.grupo_key || '')
  const alumnos = useMemo(
    () => snap.alumnos.filter((a) => a.grupo_key === grupoKey),
    [snap, grupoKey],
  )
  const diaMes = (f) => {
    if (!f) return ''
    const [, m, d] = f.split('-')
    return `${d}/${m}`
  }
  // Agrupa columnas consecutivas por mes para la fila superior (MES AÑO).
  const meses = useMemo(() => {
    const out = []
    for (const s of snap.catalogo) {
      const last = out[out.length - 1]
      if (last && last.mes === (s.mes || '')) last.count++
      else out.push({ mes: s.mes || '', count: 1 })
    }
    return out
  }, [snap.catalogo])

  return (
    <div className="space-y-3">
      <div className="card p-4 flex flex-wrap items-end gap-4 no-print">
        <div className="min-w-[240px]">
          <label className="label">Catequista / Grupo</label>
          <select className="input" value={grupoKey} onChange={(e) => setGrupoKey(e.target.value)}>
            {snap.grupos.map((g) => (
              <option key={g.grupo_key} value={g.grupo_key}>{g.sacramento} · {g.catequista}</option>
            ))}
          </select>
        </div>
        <div className="text-xs text-cafe-madera">
          <p className="font-semibold mb-1">Toca una celda para cambiar: A → F → J → R → vacío</p>
          <div className="flex flex-wrap gap-1">
            {['A', 'F', 'J', 'R'].map((k) => (
              <span key={k} className={clsx('badge', COLOR_CLAVE[k])}>{k}</span>
            ))}
            <span className="badge bg-arena/40 text-cafe-madera/60">NA = no cuenta</span>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-auto max-h-[70vh]">
          <table className="text-xs border-separate border-spacing-0">
            <thead>
              <tr>
                <th rowSpan={2} className="sticky left-0 top-0 z-40 bg-cafe text-pergamino px-3 text-left align-middle min-w-[200px] border-b border-espresso">
                  Alumno
                </th>
                {meses.map((ms, i) => (
                  <th key={i} colSpan={ms.count}
                    className="sticky top-0 z-20 h-6 bg-cafe text-pergamino px-1 text-center text-[11px] font-semibold whitespace-nowrap border-l border-espresso">
                    {ms.mes}
                  </th>
                ))}
              </tr>
              <tr>
                {snap.catalogo.map((s) => {
                  const na = s.fecha && s.fecha < NA_HASTA
                  return (
                    <th key={s.codigo}
                      title={`${s.titulo} — ${s.fecha || ''}`}
                      className={clsx('sticky top-6 z-20 px-1 py-1 font-semibold whitespace-nowrap text-center border-l border-t border-arena/60',
                        na ? 'bg-arena/40 text-cafe-madera/60' : 'bg-crema text-cafe')}>
                      <div>{s.codigo}</div>
                      <div className="font-normal opacity-70">{diaMes(s.fecha)}</div>
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody>
              {alumnos.map((a, ri) => (
                <tr key={a.id} className={ri % 2 ? 'bg-crema/30' : ''}>
                  <td className={clsx('sticky left-0 z-10 px-3 py-1.5 font-medium text-carbon border-t border-arena/60 min-w-[200px]',
                    ri % 2 ? 'bg-[#f1e9da]' : 'bg-pergamino')}>
                    {a.nombre_completo}
                  </td>
                  {snap.catalogo.map((s) => {
                    const na = s.fecha && s.fecha < NA_HASTA
                    const clave = a.celdas?.[s.codigo] || ''
                    return (
                      <td key={s.codigo} className="border-t border-l border-arena/60 p-0.5 text-center">
                        <button
                          onClick={() => setCelda(a.id, s.codigo, SIGUIENTE_CLAVE[clave] ?? 'A')}
                          className={clsx(
                            'h-7 w-8 rounded font-bold transition-colors',
                            COLOR_CLAVE[clave] || COLOR_CLAVE[''],
                            na && 'opacity-50',
                          )}
                          title={na ? 'Introductoria (no cuenta)' : s.titulo}
                        >
                          {clave || '·'}
                        </button>
                      </td>
                    )
                  })}
                </tr>
              ))}
              {alumnos.length === 0 && (
                <tr><td className="px-4 py-8 text-center text-cafe-madera">Sin alumnos en este grupo.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <p className="text-xs text-cafe-madera no-print">
        Los cambios se guardan automáticamente en este dispositivo. Para respaldarlos usa «Guardar cambios» (exporta .xlsx) o el módulo de Respaldo.
      </p>
    </div>
  )
}
