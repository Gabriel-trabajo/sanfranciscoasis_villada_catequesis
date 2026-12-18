import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, Church, Baby, ClipboardCheck, CalendarDays,
  DatabaseBackup, Menu, X, LogOut, ListChecks,
} from 'lucide-react'
import { clsx } from '../lib/utils'
import { useAuth } from '../store/AuthContext.jsx'
import logoParroquia from '../img/logo_parroquia.jpg'

const NAV = [
  { to: '/', label: 'Panel Principal', icon: LayoutDashboard, end: true },
  { to: '/divino-nino', label: 'Divino Niño', icon: Baby },
  { to: '/directorio', label: 'Grupos y Alumnos', icon: Church },
  { to: '/asistencia', label: 'Asistencia', icon: ClipboardCheck },
  { to: '/reposiciones', label: 'Reposiciones', icon: ListChecks },
  { to: '/calendario', label: 'Calendario', icon: CalendarDays },
  { to: '/respaldo', label: 'Respaldo', icon: DatabaseBackup },
]

function Logo() {
  return (
    <div className="flex items-center gap-3 px-2">
      <img
        src={logoParroquia}
        alt="Logo Parroquia San Francisco de Asís"
        className="h-11 w-11 rounded-full object-cover ring-2 ring-cafe-claro/60 bg-pergamino shrink-0"
      />
      <div className="leading-tight">
        <p className="text-pergamino font-bold text-sm">Control de Catequesis</p>
        <p className="text-arena/70 text-xs">San Francisco de Asís</p>
      </div>
    </div>
  )
}

function NavItems({ onNavigate }) {
  return (
    <nav className="mt-6 flex flex-col gap-1 px-2">
      {NAV.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            clsx(
              'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
              isActive
                ? 'bg-cafe-claro text-pergamino'
                : 'text-arena/80 hover:bg-espresso hover:text-pergamino',
            )
          }
        >
          <Icon size={19} />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}

function BotonSalir({ className }) {
  const { logout } = useAuth()
  return (
    <button
      onClick={logout}
      className={clsx(
        'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-arena/80 hover:bg-espresso hover:text-pergamino transition-colors',
        className,
      )}
    >
      <LogOut size={19} /> Cerrar sesión
    </button>
  )
}

export default function Layout({ children }) {
  const [abierto, setAbierto] = useState(false)
  return (
    <div className="min-h-screen md:flex">
      {/* Sidebar escritorio */}
      <aside className="hidden md:flex md:flex-col md:w-64 md:fixed md:inset-y-0 bg-habito border-r border-espresso py-5">
        <Logo />
        <NavItems />
        <div className="mt-auto px-2">
          <BotonSalir className="w-full" />
          <div className="px-3 pt-3 text-arena/50 text-xs">
            <p>Ciclo 2026–2027</p>
            <p>Paz y bien · Uso administrativo</p>
          </div>
        </div>
      </aside>

      {/* Barra superior móvil */}
      <header className="md:hidden sticky top-0 z-30 bg-habito flex items-center justify-between px-4 py-3 no-print">
        <Logo />
        <button className="text-pergamino p-2" onClick={() => setAbierto(true)} aria-label="Abrir menú">
          <Menu size={24} />
        </button>
      </header>

      {/* Drawer móvil */}
      {abierto && (
        <div className="md:hidden fixed inset-0 z-40 no-print">
          <div className="absolute inset-0 bg-carbon/60" onClick={() => setAbierto(false)} />
          <aside className="absolute left-0 inset-y-0 w-72 bg-habito py-5 shadow-xl">
            <div className="flex items-center justify-between pr-3">
              <Logo />
              <button className="text-pergamino p-2" onClick={() => setAbierto(false)} aria-label="Cerrar menú">
                <X size={22} />
              </button>
            </div>
            <NavItems onNavigate={() => setAbierto(false)} />
            <div className="mt-4 px-2">
              <BotonSalir className="w-full" />
            </div>
          </aside>
        </div>
      )}

      <main className="md:pl-64 flex-1">
        <div className="mx-auto max-w-7xl px-4 md:px-8 py-6 md:py-8">{children}</div>
      </main>
    </div>
  )
}
