import { createContext, useContext, useState, useCallback } from 'react'
import { descifrarArchivo } from '../lib/crypto.js'

const STORAGE_KEY = 'catequesis_auth_v1'
const DATA_KEY = 'catequesis_datos_v1'

const AuthContext = createContext(null)

function leerSesion() {
  try {
    if (sessionStorage.getItem(STORAGE_KEY) === 'ok') {
      const raw = sessionStorage.getItem(DATA_KEY)
      if (raw) return { autenticado: true, datosBase: JSON.parse(raw) }
    }
  } catch {}
  return { autenticado: false, datosBase: null }
}

export function AuthProvider({ children }) {
  const [{ autenticado, datosBase }, setAuth] = useState(leerSesion)

  const login = useCallback(async (usuario, clave) => {
    if (usuario.trim() !== 'Admin') return false
    try {
      const [catequesis, reposicion] = await Promise.all([
        descifrarArchivo('./data/catequesis_data.enc.json', clave),
        descifrarArchivo('./data/reposicion_data.enc.json', clave),
      ])
      const datos = { catequesis, reposicion }
      sessionStorage.setItem(STORAGE_KEY, 'ok')
      sessionStorage.setItem(DATA_KEY, JSON.stringify(datos))
      setAuth({ autenticado: true, datosBase: datos })
      return true
    } catch {
      return false
    }
  }, [])

  const logout = useCallback(() => {
    sessionStorage.removeItem(STORAGE_KEY)
    sessionStorage.removeItem(DATA_KEY)
    setAuth({ autenticado: false, datosBase: null })
  }, [])

  return (
    <AuthContext.Provider value={{ autenticado, datosBase, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return ctx
}
