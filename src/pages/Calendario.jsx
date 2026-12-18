import { useMemo, useRef, useState } from 'react'
import {
  CalendarDays, List, Grid3x3, Plus, Upload, Trash2, Clock, X,
} from 'lucide-react'
import { useData } from '../store/DataContext.jsx'
import { SeccionTitulo } from '../components/ui.jsx'
import { clsx, parseFecha, formatoFechaLarga, hoyISO } from '../lib/utils'

const CATEGORIAS = [
  'Catequesis', 'Formación de Catequistas', 'Papás y Padrinos', 'Evaluación',
  'Cumpleaños', 'Divino Niño', 'Fecha Clave', 'Actividad',
]
const COLOR_CAT = {
  Catequesis: 'bg-cafe/15 text-cafe',
  'Formación de Catequistas': 'bg-oliva/15 text-oliva',
  'Papás y Padrinos': 'bg-cafe-madera/20 text-cafe-madera',
  Evaluación: 'bg-terracota/15 text-terracota',
  Cumpleaños: 'bg-ocre/15 text-ocre',
  'Divino Niño': 'bg-ocre/15 text-ocre',
  'Fecha Clave': 'bg-cafe-claro/20 text-cafe-claro',
  Actividad: 'bg-crema text-cafe-madera',
}
const MES_NOMBRE = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

export default function Calendario() {
  const { state, agregarEvento, eliminarEvento } = useData()
  const [sac, setSac] = useState('Comunión')
  const [vista, setVista] = useState('mes')
  const [fCat, setFCat] = useState('')
  const [fEst, setFEst] = useState('')
  const [nuevo, setNuevo] = useState(false)

  const eventos = useMemo(
    () => state.calendario
      .filter((e) => e.sacramento === sac)
      .filter((e) => !fCat || e.categoria === fCat)
      .filter((e) => !fEst || e.estatus === fEst)
      .sort((a, b) => a.fecha.localeCompare(b.fecha)),
    [state.calendario, sac, fCat, fEst],
  )

  const confirmacionVacia = sac === 'Confirmación' &&
    state.calendario.filter((e) => e.sacramento === 'Confirmación').length === 0

  return (
    <div className="space-y-5">
      <SeccionTitulo
        icon={CalendarDays}
        acciones={
          <button className="btn-primary" onClick={() => setNuevo(true)}>
            <Plus size={16} /> Agregar evento
          </button>
        }
      >
        Calendario de Actividades
      </SeccionTitulo>

      {/* Tabs sacramento */}
      <div className="flex gap-2 no-print">
        {['Comunión', 'Confirmación'].map((s) => (
          <button
            key={s}
            onClick={() => setSac(s)}
            className={clsx('btn', sac === s ? 'bg-cafe text-pergamino' : 'bg-crema text-cafe border border-arena')}
          >
            {s}
          </button>
        ))}
      </div>

      {confirmacionVacia && <ConfirmacionPendiente agregarEvento={agregarEvento} />}

      {/* Controles de vista y filtros */}
      {!(confirmacionVacia) && (
        <>
          <div className="card p-4 flex flex-wrap items-center gap-3 no-print">
            <div className="flex gap-1 bg-crema rounded-lg p-1">
              <button onClick={() => setVista('lista')} className={clsx('btn px-3 py-1.5', vista === 'lista' && 'bg-white shadow-suave')}>
                <List size={16} /> Lista
              </button>
              <button onClick={() => setVista('mes')} className={clsx('btn px-3 py-1.5', vista === 'mes' && 'bg-white shadow-suave')}>
                <Grid3x3 size={16} /> Mes
              </button>
            </div>
            <select className="input max-w-[200px]" value={fCat} onChange={(e) => setFCat(e.target.value)}>
              <option value="">Todas las categorías</option>
              {CATEGORIAS.map((c) => <option key={c}>{c}</option>)}
            </select>
            <select className="input max-w-[180px]" value={fEst} onChange={(e) => setFEst(e.target.value)}>
              <option value="">Todos los estatus</option>
              <option>Pendiente</option>
              <option>Por confirmar</option>
              <option>Realizado</option>
              <option>Cancelado</option>
            </select>
            <span className="ml-auto text-sm text-cafe-madera">{eventos.length} evento(s)</span>
          </div>

          {vista === 'lista'
            ? <VistaLista eventos={eventos} onEliminar={eliminarEvento} />
            : <VistaMes eventos={eventos} />}
        </>
      )}

      {nuevo && (
        <ModalEvento
          sacramento={sac}
          onClose={() => setNuevo(false)}
          onGuardar={(e) => { agregarEvento(e); setNuevo(false) }}
        />
      )}
    </div>
  )
}

function VistaLista({ eventos, onEliminar }) {
  const grupos = useMemo(() => {
    const m = new Map()
    for (const e of eventos) {
      const key = e.fecha.slice(0, 7)
      if (!m.has(key)) m.set(key, [])
      m.get(key).push(e)
    }
    return [...m.entries()]
  }, [eventos])

  if (eventos.length === 0) return <div className="card p-10 text-center text-cafe-madera">Sin eventos con esos filtros.</div>

  return (
    <div className="space-y-5 print-area">
      {grupos.map(([mes, evs]) => {
        const [y, m] = mes.split('-')
        return (
          <div key={mes} className="card overflow-hidden">
            <div className="bg-crema px-4 py-2 font-bold text-cafe">{MES_NOMBRE[+m - 1]} {y}</div>
            <ul className="divide-y divide-arena">
              {evs.map((e) => (
                <li key={e.id} className="px-4 py-3 flex items-start gap-3">
                  <div className="shrink-0 w-12 text-center">
                    <p className="text-xs text-cafe-madera uppercase">{DIAS[(parseFecha(e.fecha)?.getDay()) ?? 0]}</p>
                    <p className="text-lg font-bold text-cafe leading-none">{e.fecha.slice(8)}</p>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-carbon">{e.titulo}</p>
                    {e.notas && <p className="text-xs text-cafe-madera">{e.notas}</p>}
                    <div className="flex gap-2 mt-1 flex-wrap">
                      <span className={clsx('badge', COLOR_CAT[e.categoria] || 'bg-crema text-cafe')}>{e.categoria}</span>
                      {e.estatus === 'Por confirmar' && <span className="badge bg-ocre/15 text-ocre"><Clock size={12} /> Por confirmar</span>}
                      {e.estatus === 'Realizado' && <span className="badge bg-oliva/15 text-oliva">Realizado</span>}
                      {e.estatus === 'Cancelado' && <span className="badge bg-terracota/15 text-terracota">Cancelado</span>}
                    </div>
                  </div>
                  {!e.id?.startsWith('base_') && (
                    <button className="btn-ghost no-print" onClick={() => onEliminar(e.id)} title="Eliminar">
                      <Trash2 size={15} />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )
      })}
    </div>
  )
}

function VistaMes({ eventos }) {
  const hoy = hoyISO()
  const mesHoy = hoy.slice(0, 7)
  // Siempre incluye el mes en curso aunque no tenga eventos, para poder abrirlo por defecto.
  const meses = useMemo(() => {
    const set = new Set(eventos.map((e) => e.fecha.slice(0, 7)))
    set.add(mesHoy)
    return [...set].sort()
  }, [eventos, mesHoy])
  // Índice inicial = mes en curso (o el primer mes disponible >= hoy).
  const idxInicial = useMemo(() => {
    const i = meses.indexOf(mesHoy)
    if (i >= 0) return i
    const j = meses.findIndex((m) => m >= mesHoy)
    return j >= 0 ? j : 0
  }, [meses, mesHoy])
  const [idx, setIdx] = useState(idxInicial)
  if (meses.length === 0) return <div className="card p-10 text-center text-cafe-madera">Sin eventos.</div>
  const mesActual = meses[Math.min(idx, meses.length - 1)]
  const [y, m] = mesActual.split('-').map(Number)
  const primerDia = new Date(y, m - 1, 1).getDay()
  const diasMes = new Date(y, m, 0).getDate()
  const porDia = {}
  for (const e of eventos) if (e.fecha.slice(0, 7) === mesActual) {
    const d = +e.fecha.slice(8)
    ;(porDia[d] = porDia[d] || []).push(e)
  }
  const celdas = []
  for (let i = 0; i < primerDia; i++) celdas.push(null)
  for (let d = 1; d <= diasMes; d++) celdas.push(d)

  return (
    <div className="card p-4 print-area">
      <div className="flex items-center justify-between mb-3 no-print">
        <button className="btn-secondary" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>←</button>
        <h3 className="font-bold text-cafe">{MES_NOMBRE[m - 1]} {y}</h3>
        <button className="btn-secondary" disabled={idx >= meses.length - 1} onClick={() => setIdx(idx + 1)}>→</button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-cafe-madera mb-1">
        {DIAS.map((d) => <div key={d}>{d}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {celdas.map((d, i) => {
          const esHoy = d && mesActual === mesHoy && d === +hoy.slice(8)
          return (
          <div key={i} className={clsx(
            'min-h-[84px] rounded-lg p-1 text-left',
            d ? 'bg-crema/60 border' : '',
            esHoy ? 'border-cafe-claro ring-2 ring-cafe-claro/40 bg-ocre/5' : 'border-arena',
          )}>
            {d && (
              <span className={clsx(
                'text-xs font-bold',
                esHoy ? 'inline-flex h-5 w-5 items-center justify-center rounded-full bg-cafe text-pergamino' : 'text-cafe-madera',
              )}>{d}</span>
            )}
            <div className="space-y-0.5 mt-0.5">
              {(porDia[d] || []).map((e) => (
                <div key={e.id} className={clsx('text-[10px] leading-tight rounded px-1 py-0.5 truncate', COLOR_CAT[e.categoria] || 'bg-white')} title={e.titulo}>
                  {e.titulo}
                </div>
              ))}
            </div>
          </div>
          )
        })}
      </div>
    </div>
  )
}

function ConfirmacionPendiente({ agregarEvento }) {
  const fileRef = useRef(null)
  const [cargando, setCargando] = useState(false)

  const importar = async (file) => {
    if (!file) return
    setCargando(true)
    try {
      const ExcelJS = (await import('exceljs')).default
      const wb = new ExcelJS.Workbook()
      await wb.xlsx.load(await file.arrayBuffer())
      const ws = wb.worksheets[0]
      let cabecera = null
      let n = 0
      ws.eachRow((row, idx) => {
        const vals = row.values.map((v) => (v == null ? '' : String(v).trim()))
        if (idx === 1) { cabecera = vals.map((v) => v.toLowerCase()); return }
        const col = (nombre) => {
          const i = cabecera.findIndex((c) => c.includes(nombre))
          return i >= 0 ? vals[i] : ''
        }
        const fecha = normalizaFecha(col('fecha'))
        const titulo = col('titulo') || col('título') || col('actividad') || col('evento')
        if (!fecha || !titulo) return
        agregarEvento({
          sacramento: 'Confirmación',
          fecha, titulo,
          categoria: col('categor') || 'Actividad',
          notas: col('nota') || col('observ') || '',
          estatus: col('estatus') || 'Pendiente',
        })
        n++
      })
      alert(n > 0 ? `Se importaron ${n} evento(s) de Confirmación.` : 'No se encontraron filas válidas (se esperan columnas: Fecha, Título, Categoría, Estatus, Notas).')
    } catch (e) {
      alert('No se pudo leer el archivo: ' + e.message)
    } finally {
      setCargando(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  return (
    <div className="card p-8 text-center border-ocre/40 bg-ocre/5">
      <Clock className="mx-auto text-ocre mb-3" size={36} />
      <h2 className="text-lg font-bold text-carbon">Calendario de Confirmación pendiente de cargar</h2>
      <p className="text-sm text-cafe-madera mt-1 max-w-xl mx-auto">
        Aún no se cuenta con el calendario oficial de Confirmación. Puedes importar un Excel
        (columnas: <em>Fecha, Título, Categoría, Estatus, Notas</em>) o agregar eventos manualmente
        con el botón «Agregar evento».
      </p>
      <div className="mt-4">
        <input
          ref={fileRef}
          type="file"
          accept=".xlsx"
          className="hidden"
          onChange={(e) => importar(e.target.files?.[0])}
        />
        <button className="btn-primary" disabled={cargando} onClick={() => fileRef.current?.click()}>
          <Upload size={16} /> {cargando ? 'Importando…' : 'Importar Excel (.xlsx)'}
        </button>
      </div>
    </div>
  )
}

function ModalEvento({ sacramento, onClose, onGuardar }) {
  const [f, setF] = useState({
    sacramento, fecha: '', titulo: '', categoria: 'Actividad', notas: '', estatus: 'Pendiente',
  })
  const set = (k, v) => setF((s) => ({ ...s, [k]: v }))
  const submit = (e) => {
    e.preventDefault()
    if (!f.fecha || !f.titulo.trim()) return
    onGuardar(f)
  }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print">
      <div className="absolute inset-0 bg-carbon/60" onClick={onClose} />
      <form onSubmit={submit} className="relative bg-pergamino w-full max-w-md rounded-xl shadow-xl">
        <div className="bg-cafe text-pergamino px-5 py-3 flex items-center justify-between rounded-t-xl">
          <h3 className="font-bold">Agregar evento · {sacramento}</h3>
          <button type="button" onClick={onClose}><X size={20} /></button>
        </div>
        <div className="p-5 space-y-3">
          <div>
            <label className="label">Fecha</label>
            <input type="date" className="input" value={f.fecha} onChange={(e) => set('fecha', e.target.value)} required />
          </div>
          <div>
            <label className="label">Título</label>
            <input className="input" value={f.titulo} onChange={(e) => set('titulo', e.target.value)} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Categoría</label>
              <select className="input" value={f.categoria} onChange={(e) => set('categoria', e.target.value)}>
                {CATEGORIAS.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Estatus</label>
              <select className="input" value={f.estatus} onChange={(e) => set('estatus', e.target.value)}>
                <option>Pendiente</option>
                <option>Por confirmar</option>
                <option>Realizado</option>
                <option>Cancelado</option>
              </select>
            </div>
          </div>
          <div>
            <label className="label">Notas</label>
            <input className="input" value={f.notas} onChange={(e) => set('notas', e.target.value)} />
          </div>
        </div>
        <div className="border-t border-arena px-5 py-3 flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn-primary">Agregar</button>
        </div>
      </form>
    </div>
  )
}

function normalizaFecha(s) {
  const d = parseFecha(s)
  if (!d) return ''
  const off = d.getTimezoneOffset()
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 10)
}
