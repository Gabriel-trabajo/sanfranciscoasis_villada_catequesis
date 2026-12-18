import React, { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import { hoyISO } from '../lib/utils'

// Referencia mutable a los datos base; se asigna en DataProvider antes de que
// useReducer llame al inicializador, por lo que todos los accesos posteriores son válidos.
let _base = null
let _repBase = null

const STORAGE_KEY = 'catequesis_estado_v1'
const DataContext = createContext(null)

function snapshotBaseRep() {
  return {
    corte: _repBase.meta.corte,
    generado_en: _repBase.meta.generado_en,
    fuente: _repBase.meta.fuente,
    catalogo: _repBase.catalogo,
    grupos: _repBase.grupos,
    alumnos: _repBase.alumnos,
  }
}

// ---- Estado inicial a partir del JSON generado por la ingesta ----
function estadoBase() {
  return {
    version: 1,
    meta: _base.meta,
    grupos: _base.grupos,
    alumnos: _base.alumnos.map((a) => ({ ...a })),
    divino_nino: _base.divino_nino.map((d) => ({ ...d })),
    calendario: _base.calendario.map((e, i) => ({ id: `base_cal_${i + 1}`, ...e })),
    asistencias: [], // {id, grupo_id, alumno_id, fecha_sesion, clave, observaciones}
    // Reposiciones: snapshot (solo lectura, actualizable por importación) + overlay editable.
    rep_snapshot: snapshotBaseRep(),
    reposiciones: [], // {key, alumno_id, codigo, estatus, fecha_reposicion, nota, actualizado_en}
    actualizado_en: new Date().toISOString(),
  }
}

function cargarEstado() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const guardado = JSON.parse(raw)
      if (guardado && guardado.version === 1) {
        // Garantiza que los grupos (datos estructurales) siempre vengan del base.
        return {
          ...guardado,
          grupos: _base.grupos,
          meta: _base.meta,
          // Migración: si un estado previo no tenía reposiciones, se inicializan.
          rep_snapshot: guardado.rep_snapshot || snapshotBaseRep(),
          reposiciones: guardado.reposiciones || [],
        }
      }
    }
  } catch (e) {
    console.warn('No se pudo leer el estado guardado:', e)
  }
  return estadoBase()
}

let _seq = Date.now()
const nuevoId = (p) => `${p}_${(_seq++).toString(36)}`

function reducer(state, action) {
  switch (action.type) {
    case 'RESET_BASE':
      return estadoBase()

    case 'IMPORTAR': {
      const d = action.payload
      return {
        ...estadoBase(),
        ...d,
        version: 1,
        grupos: _base.grupos,
        meta: _base.meta,
      }
    }

    case 'ALUMNO_UPDATE':
      return {
        ...state,
        alumnos: state.alumnos.map((a) =>
          a.id === action.id ? { ...a, ...action.patch } : a,
        ),
      }

    case 'ALUMNO_ADD': {
      const a = {
        id: nuevoId('al'),
        estatus: 'Activo',
        fecha_nacimiento: '',
        domicilio: '',
        telefono: '',
        madre_padre: '',
        autorizado_recoger: '',
        notas_medicas: '',
        ciclo_origen: _base.meta.ciclo,
        tiene_alerta_medica: false,
        tiene_pdf_inscripcion: false,
        ...action.payload,
      }
      return { ...state, alumnos: [...state.alumnos, a] }
    }

    case 'DIVINO_UPDATE':
      return {
        ...state,
        divino_nino: state.divino_nino.map((d) =>
          d.id === action.id ? { ...d, ...action.patch } : d,
        ),
      }

    case 'DIVINO_ADD_RONDA':
      return { ...state, divino_nino: [...state.divino_nino, ...action.payload] }

    case 'ASISTENCIA_SET': {
      const { grupo_id, alumno_id, fecha_sesion, clave, observaciones } = action.payload
      const idx = state.asistencias.findIndex(
        (x) => x.alumno_id === alumno_id && x.fecha_sesion === fecha_sesion,
      )
      const asistencias = [...state.asistencias]
      if (idx >= 0) {
        if (clave == null) asistencias.splice(idx, 1)
        else asistencias[idx] = { ...asistencias[idx], clave, observaciones }
      } else if (clave != null) {
        asistencias.push({
          id: nuevoId('as'), grupo_id, alumno_id, fecha_sesion, clave,
          observaciones: observaciones || '',
        })
      }
      return { ...state, asistencias }
    }

    case 'EVENTO_ADD':
      return {
        ...state,
        calendario: [...state.calendario, { id: nuevoId('cal'), ...action.payload }],
      }

    case 'EVENTO_UPDATE':
      return {
        ...state,
        calendario: state.calendario.map((e) =>
          e.id === action.id ? { ...e, ...action.patch } : e,
        ),
      }

    case 'EVENTO_DELETE':
      return { ...state, calendario: state.calendario.filter((e) => e.id !== action.id) }

    case 'REP_SET': {
      // Marca/actualiza una reposición (upsert por key = alumno_id::codigo).
      const { key } = action.payload
      const idx = state.reposiciones.findIndex((r) => r.key === key)
      const reposiciones = [...state.reposiciones]
      if (action.payload.estatus == null) {
        if (idx >= 0) reposiciones.splice(idx, 1) // volver a Pendiente = quitar overlay
      } else {
        const rec = { ...action.payload, actualizado_en: new Date().toISOString() }
        if (idx >= 0) reposiciones[idx] = { ...reposiciones[idx], ...rec }
        else reposiciones.push(rec)
      }
      return { ...state, reposiciones }
    }

    case 'REP_SNAPSHOT':
      return { ...state, rep_snapshot: action.payload }

    case 'REP_CELL_SET': {
      // Edición rápida de la matriz de asistencia (vista tipo Excel).
      const { alumno_id, codigo, clave } = action.payload
      const alumnos = state.rep_snapshot.alumnos.map((a) => {
        if (a.id !== alumno_id) return a
        const celdas = { ...a.celdas }
        if (clave) celdas[codigo] = clave
        else delete celdas[codigo]
        return { ...a, celdas }
      })
      return { ...state, rep_snapshot: { ...state.rep_snapshot, alumnos } }
    }

    default:
      return state
  }
}

export function DataProvider({ children, datosBase }) {
  _base = datosBase.catequesis
  _repBase = datosBase.reposicion
  const [state, dispatch] = useReducer(reducer, undefined, cargarEstado)

  useEffect(() => {
    try {
      const guardar = { ...state, actualizado_en: new Date().toISOString() }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(guardar))
    } catch (e) {
      console.warn('No se pudo guardar el estado:', e)
    }
  }, [state])

  const api = useMemo(() => {
    return {
      state,
      // Alumnos
      actualizarAlumno: (id, patch) => dispatch({ type: 'ALUMNO_UPDATE', id, patch }),
      agregarAlumno: (payload) => dispatch({ type: 'ALUMNO_ADD', payload }),
      // Divino Niño
      actualizarDivino: (id, patch) => dispatch({ type: 'DIVINO_UPDATE', id, patch }),
      marcarEntregado: (id) =>
        dispatch({ type: 'DIVINO_UPDATE', id, patch: { estatus: 'Entregado', fecha_entrega: hoyISO() } }),
      marcarDevuelto: (id) =>
        dispatch({ type: 'DIVINO_UPDATE', id, patch: { estatus: 'Devuelto', fecha_devolucion: hoyISO() } }),
      agregarRonda: (payload) => dispatch({ type: 'DIVINO_ADD_RONDA', payload }),
      // Asistencia
      setAsistencia: (payload) => dispatch({ type: 'ASISTENCIA_SET', payload }),
      // Calendario
      agregarEvento: (payload) => dispatch({ type: 'EVENTO_ADD', payload }),
      actualizarEvento: (id, patch) => dispatch({ type: 'EVENTO_UPDATE', id, patch }),
      eliminarEvento: (id) => dispatch({ type: 'EVENTO_DELETE', id }),
      // Reposiciones
      marcarRepuesta: (alumno_id, codigo, { fecha_reposicion, nota } = {}) =>
        dispatch({
          type: 'REP_SET',
          payload: {
            key: `${alumno_id}::${codigo}`, alumno_id, codigo,
            estatus: 'Repuesta',
            fecha_reposicion: fecha_reposicion || hoyISO(),
            nota: nota || '',
          },
        }),
      quitarRepuesta: (alumno_id, codigo) =>
        dispatch({ type: 'REP_SET', payload: { key: `${alumno_id}::${codigo}`, estatus: null } }),
      actualizarSnapshotRep: (snapshot) => dispatch({ type: 'REP_SNAPSHOT', payload: snapshot }),
      setCeldaRep: (alumno_id, codigo, clave) => dispatch({ type: 'REP_CELL_SET', payload: { alumno_id, codigo, clave } }),
      // Respaldo
      restaurarBase: () => dispatch({ type: 'RESET_BASE' }),
      importar: (payload) => dispatch({ type: 'IMPORTAR', payload }),
    }
  }, [state])

  return <DataContext.Provider value={api}>{children}</DataContext.Provider>
}

export function useData() {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData debe usarse dentro de DataProvider')
  return ctx
}
