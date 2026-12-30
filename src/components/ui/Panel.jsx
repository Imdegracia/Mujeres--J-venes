import { useEffect } from 'react'
import Icon from './Icon'

export default function Panel({ titulo, onCerrar, children }) {
  useEffect(() => {
    const alTeclear = (e) => {
      if (e.key === 'Escape') onCerrar()
    }

    window.addEventListener('keydown', alTeclear)

    return () => {
      window.removeEventListener('keydown', alTeclear)
    }
  }, [onCerrar])

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-ink/40"
        onClick={onCerrar}
        aria-hidden="true"
      />

      <section
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        className="relative flex h-full w-full max-w-lg flex-col bg-cream shadow-xl"
      >
        <header className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-display text-xl font-bold text-pine-800">
            {titulo}
          </h2>

          <button
            type="button"
            onClick={onCerrar}
            className="rounded p-1.5 text-pine-700 hover:bg-pine-50"
            aria-label="Cerrar"
          >
            <Icon name="close" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-5">
          {children}
        </div>
      </section>
    </div>
  )
}
