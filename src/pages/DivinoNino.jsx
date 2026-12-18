import { useMemo, useState } from 'react'
import {
  Baby, Download, Printer, Sparkles, PackageCheck, Undo2, AlertTriangle, Calendar,
} from 'lucide-react'
import { useData } from '../store/DataContext.jsx'
import { DivinoEstatusBadge, ImagenBadge, SeccionTitulo } from '../components/ui.jsx'
import { estatusDivino, resumenDivino, sugerirSiguienteRonda } from '../lib/selectores.js'
import { diasDesde, clsx } from '../lib/utils'
import { exportarDivinoXlsx } from '../lib/exportar.js'

export default function DivinoNino() {
  const { state, actualizarDivino, marcarEntregado, marcarDevuelto, agregarRonda } = useData()
  const { grupos, divino_nino, alumnos } = state
  const [grupoId, setGrupoId] = useState(grupos[0].id)

  const grupo = grupos.find((g) => g.id === grupoId)
  const filas = useMemo(
    () => divino_nino
      .filter((d) => d.grupo_id === grupoId)
      .sort((a, b) => (a.semana_num || 0) - (b.semana_num || 0)),
    [divino_nino, grupoId],
  )
  const resumen = resumenDivino(filas)

  // Quién tiene actualmente cada imagen (entregado sin devolución)
  const enCasa = filas.filter((f) => f.fecha_entrega && !f.fecha_devolucion)
  const tieneGrande = enCasa.find((f) => f.tipo_imagen === 'Grande')
  const tieneChica = enCasa.find((f) => f.tipo_imagen === 'Chica')

  const sugerir = () => {
    const nuevas = sugerirSiguienteRonda(grupo, alumnos, filas)
    if (nuevas.length === 0) {
      alert('No hay alumnos activos disponibles para una nueva ronda en este grupo.')
      return
    }
    agregarRonda(nuevas)
  }

  return (
    <div className="space-y-5">
      <SeccionTitulo
        icon={Baby}
        acciones={
          <>
            <button className="btn-secondary" onClick={() => exportarDivinoXlsx(filas, grupos)}>
              <Download size={16} /> Exportar
            </button>
            <button className="btn-secondary" onClick={() => window.print()}>
              <Printer size={16} /> Hoja de firmas
            </button>
            <button className="btn-primary" onClick={sugerir}>
              <Sparkles size={16} /> Sugerir ronda
            </button>
          </>
        }
      >
        Control del Divino Niño
      </SeccionTitulo>

      <div className="card p-4 no-print">
        <label className="label">Grupo</label>
        <select className="input max-w-md" value={grupoId} onChange={(e) => setGrupoId(e.target.value)}>
          {grupos.map((g) => (
            <option key={g.id} value={g.id}>{g.sacramento} · {g.apodo} — {g.catequistas}</option>
          ))}
        </select>
      </div>

      {/* Quién tiene cada imagen */}
      <div className="grid sm:grid-cols-2 gap-4">
        <TarjetaImagen tipo="Grande" fila={tieneGrande} />
        <TarjetaImagen tipo="Chica" fila={tieneChica} />
      </div>

      {resumen.retrasados > 0 && (
        <div className="card p-4 border-terracota/40 bg-terracota/5 flex items-center gap-3 text-terracota">
          <AlertTriangle size={20} />
          <p className="text-sm font-medium">
            {resumen.retrasados} imagen(es) con más de 7 días sin devolución en este grupo.
          </p>
        </div>
      )}

      {/* Tabla de rotación (print-area) */}
      <div className="card overflow-hidden print-area">
        <div className="px-4 py-3 border-b border-arena hidden print:block">
          <h2 className="font-bold">Hoja de rotación del Divino Niño — {grupo.apodo} ({grupo.sacramento})</h2>
          <p className="text-xs text-cafe-madera">{state.meta.parroquia} · Ciclo {state.meta.ciclo}</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-crema text-left text-cafe-madera">
                <th className="px-3 py-3 font-semibold">Semana</th>
                <th className="px-3 py-3 font-semibold">Alumno</th>
                <th className="px-3 py-3 font-semibold">Imagen</th>
                <th className="px-3 py-3 font-semibold">Entrega</th>
                <th className="px-3 py-3 font-semibold">Devolución</th>
                <th className="px-3 py-3 font-semibold">Estatus</th>
                <th className="px-3 py-3 font-semibold no-print text-right">Acciones</th>
                <th className="px-3 py-3 font-semibold hidden print:table-cell">Firma</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-arena">
              {filas.map((f) => {
                const est = estatusDivino(f)
                const dias = f.fecha_entrega && !f.fecha_devolucion ? diasDesde(f.fecha_entrega) : null
                return (
                  <tr key={f.id} className={clsx('align-top', est === 'Retrasado' && 'bg-terracota/5')}>
                    <td className="px-3 py-3 whitespace-nowrap">{f.semana_label || `Semana ${f.semana_num}`}</td>
                    <td className="px-3 py-3 font-medium text-carbon">{f.alumno_nombre}</td>
                    <td className="px-3 py-3"><ImagenBadge tipo={f.tipo_imagen} /></td>
                    <td className="px-3 py-3">
                      <input
                        type="date"
                        className="input py-1 text-xs w-36 no-print"
                        value={toDateInput(f.fecha_entrega)}
                        onChange={(e) => actualizarDivino(f.id, { fecha_entrega: e.target.value, estatus: e.target.value ? 'Entregado' : 'Pendiente' })}
                      />
                      <span className="hidden print:inline">{f.fecha_entrega || '____________'}</span>
                    </td>
                    <td className="px-3 py-3">
                      <input
                        type="date"
                        className="input py-1 text-xs w-36 no-print"
                        value={toDateInput(f.fecha_devolucion)}
                        onChange={(e) => actualizarDivino(f.id, { fecha_devolucion: e.target.value, estatus: e.target.value ? 'Devuelto' : (f.fecha_entrega ? 'Entregado' : 'Pendiente') })}
                      />
                      <span className="hidden print:inline">{f.fecha_devolucion || '____________'}</span>
                    </td>
                    <td className="px-3 py-3">
                      <DivinoEstatusBadge estatus={est} />
                      {dias != null && dias > 7 && (
                        <span className="block text-xs text-terracota mt-1">{dias} días</span>
                      )}
                    </td>
                    <td className="px-3 py-3 no-print text-right whitespace-nowrap">
                      <button className="btn-ghost" title="Marcar entregado hoy" onClick={() => marcarEntregado(f.id)}>
                        <PackageCheck size={15} />
                      </button>
                      <button className="btn-ghost" title="Marcar devuelto hoy" onClick={() => marcarDevuelto(f.id)}>
                        <Undo2 size={15} />
                      </button>
                    </td>
                    <td className="px-3 py-3 hidden print:table-cell">________________</td>
                  </tr>
                )
              })}
              {filas.length === 0 && (
                <tr><td colSpan={8} className="px-4 py-10 text-center text-cafe-madera">
                  Este grupo no tiene rotación registrada.
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-xs text-cafe-madera flex items-center gap-1 no-print">
        <Calendar size={13} /> Regla: 2 imágenes (Grande y Chica) a razón de 2 alumnos por semana. Alerta automática tras 7 días sin devolución.
      </p>
    </div>
  )
}

function TarjetaImagen({ tipo, fila }) {
  const grande = tipo === 'Grande'
  return (
    <div className={clsx('card p-5', grande ? 'border-ocre/40' : 'border-oliva/40')}>
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-bold text-carbon">Imagen {tipo}</h3>
        <ImagenBadge tipo={tipo} />
      </div>
      {fila ? (
        <div>
          <p className="text-sm text-cafe-madera">En casa de:</p>
          <p className="font-semibold text-carbon">{fila.alumno_nombre}</p>
          <p className="text-xs text-cafe-madera mt-1">Entregada: {fila.fecha_entrega || '—'}</p>
        </div>
      ) : (
        <p className="text-sm text-cafe-madera">Disponible en la parroquia (sin entrega activa).</p>
      )}
    </div>
  )
}

function toDateInput(s) {
  if (!s) return ''
  const m = String(s).match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (m) return `${m[1]}-${m[2]}-${m[3]}`
  const d = new Date(s)
  if (!isNaN(d)) return d.toISOString().slice(0, 10)
  return ''
}
