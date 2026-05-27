import { NavLink } from 'react-router-dom'

const links = [
  { to: '/', label: 'Dashboard' },
  { to: '/entradas', label: 'Entradas' },
  { to: '/saidas', label: 'Saídas' },
  { to: '/parcelas', label: 'Parcelas' },
  { to: '/relatorio', label: 'Relatório' },
]

export default function Navbar() {
  return (
    <nav className="bg-emerald-700 text-white shadow-md">
      <div className="max-w-5xl mx-auto px-4 flex items-center gap-1 h-14">
        <span className="font-bold text-lg mr-4 whitespace-nowrap">💰 Finanças Casa</span>
        {links.map(l => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.to === '/'}
            className={({ isActive }) =>
              `px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                isActive ? 'bg-white text-emerald-700' : 'hover:bg-emerald-600'
              }`
            }
          >
            {l.label}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
