import { useRef, useState } from 'react'
import {
  DatabaseBackup, Download, Upload, RotateCcw, FileSpreadsheet, ShieldCheck,
} from 'lucide-react'
import { useData } from '../store/DataContext.jsx'
import { SeccionTitulo } from '../components/ui.jsx'
import { descargarArchivo, hoyISO } from '../lib/utils'
import { exportarDirectorioXlsx, exportarDivinoXlsx, exportarCSV } from '../lib/exportar.js'

export default function Respaldo() {
  const { state, importar, restaurarBase } = useData()
  const fileRef = useRef(null)
  const [msg, setMsg] = useState(null)

  const exportarJSON = () => {
    const payload = {
      version: 1,
      exportado_en: new Date().toISOString(),
      alumnos: state.alumnos,
      divino_nino: state.divino_nino,
      asistencias: state.asistencias,
      calendario: state.calendario,
      reposiciones: state.reposiciones,
      rep_snapshot: state.rep_snapshot,
    }
    descargarArchivo(`respaldo_catequesis_${hoyISO()}.json`, JSON.stringify(payload, null, 2))
    setMsg({ ok: true, t: 'Respaldo .json descargado.' })
  }

  const importarJSON = async (file) => {
    if (!file) return
    try {
      const data = JSON.parse(await file.text())
      if (!data.alumnos || !Array.isArray(data.alumnos)) throw new Error('Formato no reconocido.')
      if (!confirm('Esto reemplazará los datos actuales de la app por los del respaldo. ¿Continuar?')) return
      importar(data)
      setMsg({ ok: true, t: 'Respaldo importado correctamente.' })
    } catch (e) {
      setMsg({ ok: false, t: 'No se pudo importar: ' + e.message })
    } finally {
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const restaurar = () => {
    if (confirm('Se descartarán todos los cambios y se recargarán los datos originales de los Excel. ¿Continuar?')) {
      restaurarBase()
      setMsg({ ok: true, t: 'Datos base restaurados desde los Excel iniciales.' })
    }
  }

  const exportarAsistenciasCSV = () => {
    const mapG = Object.fromEntries(state.grupos.map((g) => [g.id, g]))
    const mapA = Object.fromEntries(state.alumnos.map((a) => [a.id, a]))
    const filas = state.asistencias.map((x) => [
      mapG[x.grupo_id]?.apodo || '', mapA[x.alumno_id]?.nombre_completo || '',
      x.fecha_sesion, x.clave, x.observaciones || '',
    ])
    exportarCSV('asistencias.csv', ['Grupo', 'Alumno', 'Fecha', 'Clave', 'Observaciones'], filas)
  }

  const t = state.meta.totales

  return (
    <div className="space-y-5">
      <SeccionTitulo icon={DatabaseBackup}>Respaldo y Exportación</SeccionTitulo>

      <div className="card p-5 flex items-start gap-3">
        <ShieldCheck className="text-oliva shrink-0" size={22} />
        <p className="text-sm text-cafe-madera">
          Los datos se guardan automáticamente en este navegador (<code>localStorage</code>). Para mover la
          información entre tu computadora y el celular, o para no perderla, exporta un respaldo <strong>.json</strong>
          periódicamente e impórtalo en el otro dispositivo.
        </p>
      </div>

      {msg && (
        <div className={`card p-3 text-sm ${msg.ok ? 'text-oliva border-oliva/30' : 'text-terracota border-terracota/30'}`}>
          {msg.t}
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        <div className="card p-5 space-y-3">
          <h2 className="font-bold text-carbon">Respaldo completo (portátil)</h2>
          <p className="text-sm text-cafe-madera">Incluye alumnos, Divino Niño, asistencias y calendario.</p>
          <div className="flex flex-wrap gap-2">
            <button className="btn-primary" onClick={exportarJSON}><Download size={16} /> Exportar respaldo (.json)</button>
            <input ref={fileRef} type="file" accept=".json" className="hidden" onChange={(e) => importarJSON(e.target.files?.[0])} />
            <button className="btn-secondary" onClick={() => fileRef.current?.click()}><Upload size={16} /> Importar respaldo</button>
          </div>
        </div>

        <div className="card p-5 space-y-3">
          <h2 className="font-bold text-carbon">Exportar a hoja de cálculo</h2>
          <p className="text-sm text-cafe-madera">Genera archivos .xlsx / .csv para compartir o imprimir.</p>
          <div className="flex flex-wrap gap-2">
            <button className="btn-secondary" onClick={() => exportarDirectorioXlsx(state.alumnos, state.grupos)}>
              <FileSpreadsheet size={16} /> Directorio .xlsx
            </button>
            <button className="btn-secondary" onClick={() => exportarDivinoXlsx(state.divino_nino, state.grupos)}>
              <FileSpreadsheet size={16} /> Divino Niño .xlsx
            </button>
            <button className="btn-secondary" onClick={exportarAsistenciasCSV}>
              <FileSpreadsheet size={16} /> Asistencias .csv
            </button>
          </div>
        </div>
      </div>

      <div className="card p-5 border-terracota/30 space-y-3">
        <h2 className="font-bold text-terracota">Restaurar datos base</h2>
        <p className="text-sm text-cafe-madera">
          Descarta todos los cambios realizados en la app y vuelve a cargar los datos originales
          tal como se extrajeron de los Excel (<code>catequesis_data.json</code>).
        </p>
        <button className="btn-danger" onClick={restaurar}><RotateCcw size={16} /> Restaurar desde Excel iniciales</button>
      </div>

      <div className="card p-5">
        <h2 className="font-bold text-carbon mb-2">Datos base cargados</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
          <Dato label="Grupos" v={t.grupos} />
          <Dato label="Alumnos" v={t.alumnos} />
          <Dato label="Activos" v={t.activos} />
          <Dato label="Bajas" v={t.bajas} />
          <Dato label="Alertas médicas" v={t.alertas_medicas} />
          <Dato label="PDF faltantes" v={t.pdf_faltantes} />
          <Dato label="Rotaciones Divino Niño" v={state.divino_nino.length} />
          <Dato label="Eventos calendario" v={t.eventos_calendario} />
        </div>
        <p className="text-xs text-cafe-madera mt-3">Generado: {state.meta.generado_en} · Fuente: {state.meta.fuente}</p>
      </div>
    </div>
  )
}

function Dato({ label, v }) {
  return (
    <div className="rounded-lg bg-crema p-3">
      <p className="text-xl font-bold text-cafe">{v}</p>
      <p className="text-xs text-cafe-madera">{label}</p>
    </div>
  )
}
