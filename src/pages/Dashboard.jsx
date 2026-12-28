import { useAuth } from '../context/AuthContext'
import StatCard from '../components/ui/StatCard'
import { getDisplayName } from '../lib/userInfo'

function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Buenos días'
  if (h < 19) return 'Buenas tardes'
  return 'Buenas noches'
}

export default function Dashboard() {
  const { user, profile, roles } = useAuth()
  const name = getDisplayName(user, profile)
const role = roles
  .map((r) => r.tipos_llamamiento?.nombre)
  .filter(Boolean)
  .join(', ')
  const today = new Date().toLocaleDateString('es', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <div className="mx-auto max-w-5xl">
      <p className="text-sm capitalize text-ink/60">{today}</p>
      <h1 className="mt-1 font-display text-3xl font-bold text-pine-800">
        {greeting()}, {name}
      </h1>
      <p className="mt-2 text-ink/70">
        Este es el resumen de tu espacio de trabajo. Los módulos se irán activando en las
        siguientes fases.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Miembros" value="—" hint="Se conectará en la Fase 2" />
        <StatCard label="Actividades" value="—" hint="Se conectará en la Fase 2" />
        <StatCard label="Reportes" value="—" hint="Se conectará en la Fase 2" />
      </div>

      <section className="mt-8 rounded-lg border border-line bg-white p-6">
        <h2 className="font-display text-lg font-bold text-pine-800">Tu sesión</h2>
        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-ink/60">Correo</dt>
            <dd className="mt-0.5 break-all font-semibold">{user?.email}</dd>
          </div>
          <div>
            <dt className="text-ink/60">Rol</dt>
            <dd className="mt-0.5 font-semibold">{role || 'Sin rol leído'}</dd>
          </div>
          <div>
            <dt className="text-ink/60">Conexión</dt>
            <dd className="mt-0.5 font-semibold text-pine-600">Supabase activo</dd>
          </div>
        </dl>
        {!profile && (
          <p className="mt-4 rounded-md bg-gold/10 px-3 py-2 text-sm">
            No se encontró un perfil para esta cuenta. Si tu tabla de perfiles tiene otro nombre,
            ajústalo en <code>src/config/app.js</code>.
          </p>
        )}
      </section>
    </div>
  )
}
