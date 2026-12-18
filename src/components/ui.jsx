import { clsx } from '../lib/utils'

export function EstatusBadge({ estatus }) {
  const activo = estatus === 'Activo'
  return (
    <span className={clsx('badge', activo ? 'bg-oliva/15 text-oliva' : 'bg-terracota/15 text-terracota')}>
      {activo ? 'Activo' : 'Baja'}
    </span>
  )
}

export function DivinoEstatusBadge({ estatus }) {
  const map = {
    Pendiente: 'bg-ocre/15 text-ocre',
    Entregado: 'bg-cafe/15 text-cafe',
    Devuelto: 'bg-oliva/15 text-oliva',
    Retrasado: 'bg-terracota/15 text-terracota',
  }
  return <span className={clsx('badge', map[estatus] || 'bg-crema text-cafe')}>{estatus}</span>
}

export function ImagenBadge({ tipo }) {
  const grande = tipo === 'Grande'
  return (
    <span className={clsx('badge', grande ? 'bg-ocre/15 text-ocre' : 'bg-oliva/15 text-oliva')}>
      {tipo}
    </span>
  )
}

export function Kpi({ icon: Icon, label, value, sub, tono = 'cafe' }) {
  const tonos = {
    cafe: 'text-cafe bg-cafe/10',
    oliva: 'text-oliva bg-oliva/10',
    ocre: 'text-ocre bg-ocre/10',
    terracota: 'text-terracota bg-terracota/10',
  }
  return (
    <div className="card p-4 flex items-center gap-4">
      <div className={clsx('h-11 w-11 rounded-lg flex items-center justify-center', tonos[tono])}>
        {Icon && <Icon size={22} />}
      </div>
      <div className="min-w-0">
        <p className="text-2xl font-bold leading-none text-carbon">{value}</p>
        <p className="text-sm font-medium text-cafe-madera mt-1">{label}</p>
        {sub && <p className="text-xs text-cafe-madera/70 mt-0.5 truncate">{sub}</p>}
      </div>
    </div>
  )
}

export function SeccionTitulo({ icon: Icon, children, acciones }) {
  return (
    <div className="flex items-center justify-between gap-3 flex-wrap">
      <h1 className="text-xl md:text-2xl font-bold text-carbon flex items-center gap-2">
        {Icon && <Icon className="text-cafe-claro" size={24} />}
        {children}
      </h1>
      {acciones && <div className="flex items-center gap-2 flex-wrap no-print">{acciones}</div>}
    </div>
  )
}

export function Vacio({ children }) {
  return (
    <div className="card p-10 text-center text-cafe-madera">
      {children}
    </div>
  )
}
