import { Link } from 'react-router-dom'
import {
  Users, Church, Baby, HeartPulse, AlertTriangle, FileWarning,
  ClipboardCheck, Search, CalendarClock, ArrowRight,
} from 'lucide-react'
import { useData } from '../store/DataContext.jsx'
import { Kpi } from '../components/ui.jsx'
import { resumenDivino, proximosEventos, contarActivos } from '../lib/selectores.js'
import { formatoFechaLarga } from '../lib/utils'

export default function Dashboard() {
  const { state } = useData()
  const { alumnos, grupos, divino_nino, calendario } = state

  const activosComunion = contarActivos(alumnos, grupos, 'Comunión')
  const activosConfirmacion = contarActivos(alumnos, grupos, 'Confirmación')
  const alertas = alumnos.filter((a) => a.estatus === 'Activo' && a.tiene_alerta_medica)
  const pdfFaltantes = alumnos.filter((a) => a.estatus === 'Activo' && !a.tiene_pdf_inscripcion)
  const dn = resumenDivino(divino_nino)
  const proximos = proximosEventos(calendario)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-carbon">Panel Principal</h1>
        <p className="text-cafe-madera text-sm mt-1">
          {state.meta.parroquia} · Ciclo {state.meta.ciclo}
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Kpi icon={Users} tono="oliva" label="Activos Comunión" value={activosComunion} sub="7 grupos" />
        <Kpi icon={Church} tono="cafe" label="Activos Confirmación" value={activosConfirmacion} sub="3 grupos" />
        <Kpi icon={HeartPulse} tono="terracota" label="Alertas médicas" value={alertas.length} sub="alumnos activos" />
        <Kpi icon={FileWarning} tono="ocre" label="Expedientes PDF faltantes" value={pdfFaltantes.length} sub="por recabar" />
      </div>

      {/* Divino Niño resumen */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-carbon flex items-center gap-2">
            <Baby className="text-cafe-claro" size={20} /> Estado del Divino Niño
          </h2>
          <Link to="/divino-nino" className="btn-ghost text-xs">
            Administrar <ArrowRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <EstadoMini tono="bg-cafe/10 text-cafe" label="En casa de alumnos" value={dn.enCasa} />
          <EstadoMini tono="bg-terracota/10 text-terracota" label="Con retraso (+7 días)" value={dn.retrasados} />
          <EstadoMini tono="bg-ocre/10 text-ocre" label="Pendientes" value={dn.pendientes} />
          <EstadoMini tono="bg-oliva/10 text-oliva" label="Devueltos" value={dn.devueltos} />
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Próximas actividades */}
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-carbon flex items-center gap-2">
              <CalendarClock className="text-cafe-claro" size={20} /> Próximas actividades (Comunión)
            </h2>
            <Link to="/calendario" className="btn-ghost text-xs">
              Ver calendario <ArrowRight size={14} />
            </Link>
          </div>
          {proximos.length === 0 ? (
            <p className="text-sm text-cafe-madera">No hay actividades próximas registradas.</p>
          ) : (
            <ul className="divide-y divide-arena">
              {proximos.map((e) => (
                <li key={e.id} className="py-2.5 flex items-start gap-3">
                  <div className="shrink-0 text-center w-14">
                    <p className="text-xs text-cafe-madera">{formatoFechaLarga(e.fecha).split(',')[0]}</p>
                    <p className="font-bold text-cafe">{e.fecha.slice(8)}</p>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-carbon">{e.titulo}</p>
                    <p className="text-xs text-cafe-madera">
                      {e.categoria}{e.estatus === 'Por confirmar' ? ' · Por confirmar' : ''}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Accesos directos + alertas */}
        <div className="space-y-6">
          <div className="card p-5">
            <h2 className="font-bold text-carbon mb-3">Accesos directos</h2>
            <div className="flex flex-col gap-2">
              <Link to="/asistencia" className="btn-primary justify-start"><ClipboardCheck size={18} /> Pasar asistencia</Link>
              <Link to="/divino-nino" className="btn-secondary justify-start"><Baby size={18} /> Control Divino Niño</Link>
              <Link to="/directorio" className="btn-secondary justify-start"><Search size={18} /> Buscar alumno</Link>
            </div>
          </div>

          {alertas.length > 0 && (
            <div className="card p-5 border-terracota/30">
              <h2 className="font-bold text-terracota mb-3 flex items-center gap-2">
                <AlertTriangle size={18} /> Alertas médicas activas
              </h2>
              <ul className="space-y-2">
                {alertas.map((a) => (
                  <li key={a.id} className="text-sm">
                    <span className="font-medium text-carbon">{a.nombre_completo}</span>
                    <span className="block text-xs text-terracota">{a.notas_medicas}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function EstadoMini({ tono, label, value }) {
  return (
    <div className={`rounded-lg p-3 ${tono}`}>
      <p className="text-2xl font-bold leading-none">{value}</p>
      <p className="text-xs font-medium mt-1 opacity-90">{label}</p>
    </div>
  )
}
