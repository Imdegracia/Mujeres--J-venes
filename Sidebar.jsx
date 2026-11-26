import { NavLink } from 'react-router-dom'
import { NAV_ITEMS } from '../../config/navigation'
import { APP_NAME } from '../../config/app'
import Icon from '../ui/Icon'

export default function Sidebar({ open, onClose, onSignOut }) {
  return (
    <>
      {/* Fondo oscuro en móvil */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-ink/50 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-pine-800 text-pine-50 transition-transform lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Menú principal"
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <span className="font-display text-lg font-bold leading-tight">{APP_NAME}</span>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-pine-100 hover:bg-white/10 lg:hidden"
            aria-label="Cerrar menú"
          >
            <Icon name="close" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-md px-3 py-2.5 text-[15px] transition-colors ${
                  isActive
                    ? 'bg-white/10 font-semibold text-white shadow-[inset_3px_0_0_#C9A227]'
                    : 'text-pine-100 hover:bg-white/5'
                }`
              }
            >
              <Icon name={item.icon} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-white/10 p-3">
          <button
            type="button"
            onClick={onSignOut}
            className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-[15px] text-pine-100 hover:bg-white/5"
          >
            <Icon name="logout" />
            Cerrar sesión
          </button>
        </div>
      </aside>
    </>
  )
}
