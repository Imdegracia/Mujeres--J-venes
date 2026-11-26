export default function Spinner({ label = 'Cargando' }) {
  return (
    <div role="status" className="flex items-center gap-3 text-pine-700">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-pine-200 border-t-pine-700" />
      <span className="text-sm">{label}…</span>
    </div>
  )
}
