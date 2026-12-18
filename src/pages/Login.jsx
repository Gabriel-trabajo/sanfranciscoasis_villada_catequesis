import { useState } from 'react'
import { Lock, User, LogIn, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../store/AuthContext.jsx'
import logoParroquia from '../img/logo_parroquia.jpg'

export default function Login() {
  const { login } = useAuth()
  const [usuario, setUsuario] = useState('')
  const [clave, setClave] = useState('')
  const [ver, setVer] = useState(false)
  const [error, setError] = useState(false)
  const [cargando, setCargando] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setCargando(true)
    setError(false)
    const ok = await login(usuario, clave)
    setCargando(false)
    if (!ok) setError(true)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-habito px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <img
            src={logoParroquia}
            alt="Logo Parroquia San Francisco de Asís"
            className="mx-auto h-24 w-24 rounded-full object-cover ring-2 ring-cafe-claro/60 bg-pergamino"
          />
          <h1 className="mt-4 text-pergamino font-bold text-lg">Control de Catequesis</h1>
          <p className="text-arena/70 text-sm">Parroquia San Francisco de Asís · Villada</p>
        </div>

        <form onSubmit={submit} className="card p-6 space-y-4">
          <h2 className="font-bold text-carbon flex items-center gap-2">
            <Lock size={18} className="text-cafe-claro" /> Acceso del administrador
          </h2>

          <div>
            <label className="label">Usuario</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-cafe-madera" size={18} />
              <input
                className="input pl-10"
                value={usuario}
                autoFocus
                autoComplete="username"
                placeholder="Admin"
                onChange={(e) => { setUsuario(e.target.value); setError(false) }}
              />
            </div>
          </div>

          <div>
            <label className="label">Contraseña</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-cafe-madera" size={18} />
              <input
                className="input pl-10 pr-10"
                type={ver ? 'text' : 'password'}
                value={clave}
                autoComplete="current-password"
                placeholder="••••••••"
                onChange={(e) => { setClave(e.target.value); setError(false) }}
              />
              <button
                type="button"
                onClick={() => setVer((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-cafe-madera"
                aria-label={ver ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                {ver ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && (
            <p className="text-sm text-terracota">Usuario o contraseña incorrectos.</p>
          )}

          <button type="submit" className="btn-primary w-full" disabled={cargando}>
            {cargando ? 'Verificando…' : <><LogIn size={18} /> Entrar</>}
          </button>
        </form>

        <p className="text-center text-arena/50 text-xs mt-4">Paz y bien · Uso administrativo interno</p>
      </div>
    </div>
  )
}
