export default function Placeholder({ title }) {
  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="font-display text-3xl font-bold text-pine-800">{title}</h1>
      <div className="mt-8 rounded-lg border border-dashed border-line bg-white p-10 text-center">
        <p className="font-semibold">Este módulo aún no está disponible.</p>
        <p className="mt-1 text-sm text-ink/60">Se construirá en la siguiente fase del proyecto.</p>
      </div>
    </div>
  )
}
