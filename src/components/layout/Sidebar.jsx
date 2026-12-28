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
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col
        bg-[#E9DFF1] text-[#3D293C]
        transition-transform lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Menú principal"
      >
        {/* Nombre del sistema */}
        <div className="flex h-16 items-center justify-between border-b border-[#D9C8E6] px-5">
          <span className="font-display text-lg font-bold leading-tight">
            {APP_NAME}
          </span>

          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-[#3D293C] hover:bg-[#D9C8E6] lg:hidden"
            aria-label="Cerrar menú"
          >
            <Icon name="close" />
          </button>
        </div>

        {/* Navegación */}
        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-md px-3 py-2.5
                text-[15px] transition-colors ${
                  isActive
                    ? 'bg-[#D9C8E6] font-semibold text-[#3D293C] shadow-[inset_3px_0_0_#9875AC]'
                    : 'text-[#3D293C] hover:bg-[#F2EAF7]'
                }`
              }
            >
              <Icon name={item.icon} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Cerrar sesión */}
        <div className="border-t border-[#D9C8E6] p-3">
          <button
            type="button"
            onClick={onSignOut}
            className="flex w-full items-center gap-3 rounded-md
            px-3 py-2.5 text-[15px] text-[#3D293C]
            hover:bg-[#D9C8E6]"
          >
            <Icon name="logout" />
            Cerrar sesión
          </button>
        </div>
      </aside>
    </>
  )
}
