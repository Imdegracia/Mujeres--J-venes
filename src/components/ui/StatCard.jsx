export default function StatCard({ label, value, hint }) {
  return (
    <div className="rounded-lg border border-line bg-white p-5">
      <p className="text-sm text-ink/60">{label}</p>
      <p className="mt-2 font-display text-3xl font-bold text-pine-800">{value}</p>
      {hint && <p className="mt-1 text-sm text-ink/50">{hint}</p>}
    </div>
  )
}
