import { useMemo, useState } from 'react'
import {
  Church, Search, HeartPulse, FileWarning, Pencil, UserPlus, X, Phone, MapPin,
  Download, Users,
} from 'lucide-react'
import { useData } from '../store/DataContext.jsx'
import { EstatusBadge, SeccionTitulo } from '../components/ui.jsx'
import { norm, clsx } from '../lib/utils'
import { exportarDirectorioXlsx } from '../lib/exportar.js'

export default function Directorio() {
  const { state, actualizarAlumno, agregarAlumno } = useData()
  const { alumnos, grupos } = state

  const [q, setQ] = useState('')
  const [fSac, setFSac] = useState('')
  const [fGrupo, setFGrupo] = useState('')
  const [fEstatus, setFEstatus] = useState('Activo')
  const [fAlerta, setFAlerta] = useState(false)
  const [fSinPdf, setFSinPdf] = useState(false)
  const [editar, setEditar] = useState(null) // alumno o {nuevo:true}

  const mapGrupo = useMemo(() => Object.fromEntries(grupos.map((g) => [g.id, g])), [grupos])
  const gruposFiltrados = useMemo(
    () => grupos.filter((g) => !fSac || g.sacramento === fSac),
    [grupos, fSac],
  )

  const lista = useMemo(() => {
    const term = norm(q)
    return alumnos
      .filter((a) => {
        const g = mapGrupo[a.grupo_id]
        if (fSac && g?.sacramento !== fSac) return false
        if (fGrupo && a.grupo_id !== fGrupo) return false
        if (fEstatus && a.estatus !== fEstatus) return false
        if (fAlerta && !a.tiene_alerta_medica) return false
        if (fSinPdf && a.tiene_pdf_inscripcion) return false
        if (term) {
          const blob = norm(
            `${a.nombre_completo} ${a.madre_padre} ${a.autorizado_recoger} ${a.telefono}`,
          )
          if (!blob.includes(term)) return false
        }
        return true
      })
      .sort((a, b) => a.nombre_completo.localeCompare(b.nombre_completo))
  }, [alumnos, mapGrupo, q, fSac, fGrupo, fEstatus, fAlerta, fSinPdf])

  return (
    <div className="space-y-5">
      <SeccionTitulo
        icon={Church}
        acciones={
          <>
            <button className="btn-secondary" onClick={() => exportarDirectorioXlsx(lista, grupos)}>
              <Download size={16} /> Exportar
            </button>
            <button className="btn-primary" onClick={() => setEditar({ nuevo: true, grupo_id: fGrupo || grupos[0].id })}>
              <UserPlus size={16} /> Nuevo alumno
            </button>
          </>
        }
      >
        Grupos y Directorio
      </SeccionTitulo>

      {/* Filtros */}
      <div className="card p-4 space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-cafe-madera" size={18} />
          <input
            className="input pl-10"
            placeholder="Buscar por alumno, tutor o teléfono…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <div className="grid sm:grid-cols-3 gap-3">
          <select className="input" value={fSac} onChange={(e) => { setFSac(e.target.value); setFGrupo('') }}>
            <option value="">Todos los sacramentos</option>
            <option>Comunión</option>
            <option>Confirmación</option>
          </select>
          <select className="input" value={fGrupo} onChange={(e) => setFGrupo(e.target.value)}>
            <option value="">Todos los grupos</option>
            {gruposFiltrados.map((g) => (
              <option key={g.id} value={g.id}>{g.apodo} — {g.catequistas}</option>
            ))}
          </select>
          <select className="input" value={fEstatus} onChange={(e) => setFEstatus(e.target.value)}>
            <option value="">Activos y bajas</option>
            <option value="Activo">Solo activos</option>
            <option value="Baja">Solo bajas</option>
          </select>
        </div>
        <div className="flex flex-wrap gap-3 text-sm">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={fAlerta} onChange={(e) => setFAlerta(e.target.checked)} />
            <span className="inline-flex items-center gap-1 text-terracota"><HeartPulse size={15} /> Alerta médica</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={fSinPdf} onChange={(e) => setFSinPdf(e.target.checked)} />
            <span className="inline-flex items-center gap-1 text-ocre"><FileWarning size={15} /> Expediente incompleto</span>
          </label>
          <span className="ml-auto inline-flex items-center gap-1 text-cafe-madera">
            <Users size={15} /> {lista.length} alumno(s)
          </span>
        </div>
      </div>

      {/* Tabla */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-crema text-left text-cafe-madera">
                <th className="px-4 py-3 font-semibold">Alumno</th>
                <th className="px-4 py-3 font-semibold hidden md:table-cell">Grupo</th>
                <th className="px-4 py-3 font-semibold hidden lg:table-cell">Tutor / Teléfono</th>
                <th className="px-4 py-3 font-semibold">Estatus</th>
                <th className="px-4 py-3 font-semibold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-arena">
              {lista.map((a) => {
                const g = mapGrupo[a.grupo_id]
                return (
                  <tr key={a.id} className="hover:bg-crema/50">
                    <td className="px-4 py-3">
                      <div className="font-medium text-carbon flex items-center gap-2">
                        {a.nombre_completo}
                        {a.tiene_alerta_medica && <HeartPulse className="text-terracota" size={15} title={a.notas_medicas} />}
                        {!a.tiene_pdf_inscripcion && <FileWarning className="text-ocre" size={15} title="Expediente PDF faltante" />}
                      </div>
                      <div className="text-xs text-cafe-madera md:hidden">{g?.apodo} · {g?.sacramento}</div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className="text-carbon">{g?.apodo}</span>
                      <span className="block text-xs text-cafe-madera">{g?.sacramento}</span>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell text-cafe-madera">
                      <span className="block text-carbon">{a.madre_padre || '—'}</span>
                      {a.telefono && <span className="text-xs">{a.telefono}</span>}
                    </td>
                    <td className="px-4 py-3"><EstatusBadge estatus={a.estatus} /></td>
                    <td className="px-4 py-3 text-right">
                      <button className="btn-ghost" onClick={() => setEditar(a)}>
                        <Pencil size={15} /> Ver / Editar
                      </button>
                    </td>
                  </tr>
                )
              })}
              {lista.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-10 text-center text-cafe-madera">
                  No se encontraron alumnos con esos filtros.
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editar && (
        <FichaAlumno
          alumno={editar.nuevo ? null : editar}
          grupoInicial={editar.grupo_id}
          grupos={grupos}
          onClose={() => setEditar(null)}
          onGuardar={(datos) => {
            if (editar.nuevo) agregarAlumno(datos)
            else actualizarAlumno(editar.id, datos)
            setEditar(null)
          }}
        />
      )}
    </div>
  )
}

const CAMPOS = [
  ['nombre_completo', 'Nombre completo', 'text'],
  ['fecha_nacimiento', 'Fecha de nacimiento', 'text'],
  ['domicilio', 'Domicilio', 'text'],
  ['telefono', 'Teléfono', 'text'],
  ['madre_padre', 'Madre / Padre', 'text'],
  ['autorizado_recoger', 'Autorizado para recoger', 'text'],
]

function FichaAlumno({ alumno, grupoInicial, grupos, onClose, onGuardar }) {
  const [f, setF] = useState(() => ({
    nombre_completo: '', fecha_nacimiento: '', domicilio: '', telefono: '',
    madre_padre: '', autorizado_recoger: '', notas_medicas: '',
    estatus: 'Activo', ciclo_origen: '2026-2027', tiene_alerta_medica: false,
    tiene_pdf_inscripcion: true,
    grupo_id: grupoInicial || grupos[0].id,
    ...(alumno || {}),
  }))
  const set = (k, v) => setF((s) => ({ ...s, [k]: v }))

  const submit = (e) => {
    e.preventDefault()
    if (!f.nombre_completo.trim()) return
    onGuardar(f)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4 no-print">
      <div className="absolute inset-0 bg-carbon/60" onClick={onClose} />
      <form
        onSubmit={submit}
        className="relative bg-pergamino w-full md:max-w-2xl md:rounded-xl rounded-t-2xl shadow-xl max-h-[92vh] overflow-y-auto"
      >
        <div className="sticky top-0 bg-cafe text-pergamino px-5 py-3 flex items-center justify-between md:rounded-t-xl">
          <h3 className="font-bold">{alumno ? 'Editar alumno' : 'Nuevo alumno'}</h3>
          <button type="button" onClick={onClose} className="p-1"><X size={20} /></button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="label">Grupo / Catequista</label>
            <select className="input" value={f.grupo_id} onChange={(e) => set('grupo_id', e.target.value)}>
              {grupos.map((g) => (
                <option key={g.id} value={g.id}>{g.sacramento} · {g.apodo} — {g.catequistas}</option>
              ))}
            </select>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {CAMPOS.map(([k, label]) => (
              <div key={k} className={k === 'nombre_completo' || k === 'domicilio' ? 'sm:col-span-2' : ''}>
                <label className="label">{label}</label>
                <input className="input" value={f[k] || ''} onChange={(e) => set(k, e.target.value)} />
              </div>
            ))}
            <div>
              <label className="label">Estatus</label>
              <select className="input" value={f.estatus} onChange={(e) => set('estatus', e.target.value)}>
                <option>Activo</option>
                <option>Baja</option>
              </select>
            </div>
            <div>
              <label className="label">Curso</label>
              <select className="input" value={f.ciclo_origen || ''} onChange={(e) => set('ciclo_origen', e.target.value)}>
                <option value="2026-2027">2026-2027</option>
                <option value="2025-A">2025-A</option>
                <option value="">Sin dato</option>
              </select>
            </div>
          </div>

          <div>
            <label className="label">Notas médicas / Observaciones</label>
            <textarea
              className="input min-h-[70px]"
              value={f.notas_medicas || ''}
              onChange={(e) => set('notas_medicas', e.target.value)}
              placeholder="Ej. Asma, escoliosis, permiso para salir al baño…"
            />
            <div className="flex flex-wrap gap-4 mt-2 text-sm">
              <label className="inline-flex items-center gap-2 cursor-pointer text-terracota">
                <input type="checkbox" checked={!!f.tiene_alerta_medica} onChange={(e) => set('tiene_alerta_medica', e.target.checked)} />
                Marcar alerta médica
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer text-ocre">
                <input type="checkbox" checked={!f.tiene_pdf_inscripcion} onChange={(e) => set('tiene_pdf_inscripcion', !e.target.checked)} />
                Expediente PDF faltante
              </label>
            </div>
          </div>

          {(f.telefono || f.domicilio) && (
            <div className="flex flex-wrap gap-4 text-xs text-cafe-madera">
              {f.domicilio && <span className="inline-flex items-center gap-1"><MapPin size={13} /> {f.domicilio}</span>}
              {f.telefono && <span className="inline-flex items-center gap-1"><Phone size={13} /> {f.telefono}</span>}
            </div>
          )}
        </div>

        <div className="sticky bottom-0 bg-pergamino border-t border-arena px-5 py-3 flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn-primary">Guardar</button>
        </div>
      </form>
    </div>
  )
}
