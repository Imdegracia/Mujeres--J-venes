import Icon from '../ui/Icon'

export default function Topbar({ onMenu, displayName, roleLabel }) {
  const initial = (displayName || '?').trim().charAt(0).toUpperCase()
  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-line bg-white px-4 sm:px-6">
      <button
        type="button"
        onClick={onMenu}
        className="rounded p-2 text-pine-700 hover:bg-pine-50 lg:hidden"
        aria-label="Abrir menú"
      >
        <Icon name="menu" className="h-6 w-6" />
      </button>

      <div className="ml-auto flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-semibold leading-tight">{displayName}</p>
          {roleLabel && <p className="text-xs text-ink/60">{roleLabel}</p>}
        </div>
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-pine-700 font-display font-bold text-white">
          {initial}
        </span>
      </div>
    </header>
  )
}
