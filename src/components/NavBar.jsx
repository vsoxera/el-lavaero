import { NavLink } from 'react-router-dom'

const LINKS = [
  { to: '/cultivos', label: 'Cultivos', icon: '🌱' },
  { to: '/agenda', label: 'Agenda', icon: '📅' },
  { to: '/recursos', label: 'Recursos', icon: '🧰' },
  { to: '/metodos', label: 'Métodos', icon: '📖' },
  { to: '/mapa', label: 'Mapa', icon: '🗺️' },
  { to: '/medios', label: 'Medios', icon: '🖼️' },
]

export default function NavBar() {
  return (
    <nav className="sticky top-0 z-40 bg-white border-b border-gray-100 shadow-sm">
      <div className="max-w-5xl mx-auto flex items-center gap-1 px-2 overflow-x-auto scrollbar-none">
        <span className="font-extrabold text-green-800 px-3 py-3 whitespace-nowrap">
          🌾 El Lavaero
        </span>
        {LINKS.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `px-3 py-3 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors ${
                isActive
                  ? 'border-green-700 text-green-800'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`
            }
          >
            <span className="mr-1">{icon}</span>{label}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
