import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { hoyPanama } from '../../lib/texto'
import Panel from '../ui/Panel'

const VACIO = {
  nombre_completo: '',
  fecha_nacimiento: '',
  fecha_bautismo: '',
  corregimiento_id: '',
  telefono: '',
  fecha_ingreso: '',
  observaciones: '',
}

export default function NuevaJovencita({ onCerrar, onGuardada }) {
  const [f, setF] = useState(VACIO)
  const [corregimientos, setCorregimientos] = useState([])
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    let activo = true

    async function cargarCorregimientos() {
      const { data, error } = await supabase
        .from('corregimientos')
        .select('id,nombre')
        .eq('activo', true)
        .order('nombre')

      if (!activo) return

      if (error) {
        setError('No se pudieron cargar los corregimientos.')
        return
      }

      setCorregimientos(data || [])
    }

    cargarCorregimientos()

    return () => {
      activo = false
    }
  }, [])

  const cambiar = (campo) => (e) => {
    setF((actual) => ({
      ...actual,
      [campo]: e.target.value,
    }))
  }

  async function guardar(e) {
    e.preventDefault()

    if (guardando) return

    setError('')

    const nombre = f.nombre_completo.trim()

    if (!nombre) {
      setError('Escribe el nombre completo.')
      return
    }

    if (!f.fecha_nacimiento) {
      setError('Indica la fecha de nacimiento.')
      return
    }

    if (f.fecha_nacimiento > hoyPanama()) {
      setError('La fecha de nacimiento no puede ser futura.')
      return
    }

    if (
      f.fecha_bautismo &&
      f.fecha_bautismo < f.fecha_nacimiento
    ) {
      setError('La fecha de bautismo no puede ser anterior al nacimiento.')
      return
    }

    if (f.fecha_ingreso && f.fecha_ingreso > hoyPanama()) {
      setError('La fecha de ingreso no puede ser futura.')
      return
    }

    setGuardando(true)

    try {
      const fila = {
        nombre_completo: nombre,
        fecha_nacimiento: f.fecha_nacimiento,
        fecha_bautismo: f.fecha_bautismo || null,
        corregimiento_id: f.corregimiento_id || null,
        telefono: f.telefono.trim() || null,
        observaciones: f.observaciones.trim() || null,
        ...(f.fecha_ingreso
          ? { fecha_ingreso: f.fecha_ingreso }
          : {}),
      }

      const { error: err } = await supabase
        .from('jovencitas')
        .insert(fila)

      if (err) throw err

      if (onGuardada) onGuardada()

    } catch (err) {
      console.error('Error al registrar jovencita:', err)

      setError(
        'No se pudo guardar el registro. Verifica tus permisos o intenta nuevamente.'
      )
    } finally {
      setGuardando(false)
    }
  }

  return (
    <Panel titulo="Nueva jovencita" onCerrar={onCerrar}>
      <form onSubmit={guardar} className="space-y-4" noValidate>

        <div>
          <label htmlFor="nj-nombre" className="mb-1.5 block text-sm font-semibold">
            Nombre completo
          </label>

          <input
            id="nj-nombre"
            className="input"
            value={f.nombre_completo}
            onChange={cambiar('nombre_completo')}
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">

          <div>
            <label htmlFor="nj-nac" className="mb-1.5 block text-sm font-semibold">
              Fecha de nacimiento
            </label>

            <input
              id="nj-nac"
              type="date"
              className="input"
              value={f.fecha_nacimiento}
              max={hoyPanama()}
              onChange={cambiar('fecha_nacimiento')}
              required
            />
          </div>

          <div>
            <label htmlFor="nj-bau" className="mb-1.5 block text-sm font-semibold">
              Fecha de bautismo (opcional)
            </label>

            <input
              id="nj-bau"
              type="date"
              className="input"
              value={f.fecha_bautismo}
              onChange={cambiar('fecha_bautismo')}
            />
          </div>

        </div>

        <div className="grid gap-4 sm:grid-cols-2">

          <div>
            <label htmlFor="nj-corr" className="mb-1.5 block text-sm font-semibold">
              Corregimiento
            </label>

            <select
              id="nj-corr"
              className="input"
              value={f.corregimiento_id}
              onChange={cambiar('corregimiento_id')}
            >
              <option value="">Sin indicar</option>

              {corregimientos.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="nj-tel" className="mb-1.5 block text-sm font-semibold">
              Teléfono
            </label>

            <input
              id="nj-tel"
              className="input"
              inputMode="tel"
              value={f.telefono}
              onChange={cambiar('telefono')}
            />
          </div>

        </div>

        <div>
          <label htmlFor="nj-ing" className="mb-1.5 block text-sm font-semibold">
            Fecha de ingreso (opcional)
          </label>

          <input
            id="nj-ing"
            type="date"
            className="input"
            value={f.fecha_ingreso}
            max={hoyPanama()}
            onChange={cambiar('fecha_ingreso')}
          />

          <p className="mt-1 text-xs text-ink/60">
            Si la dejas vacía, Supabase registrará automáticamente la fecha actual de Panamá.
          </p>
        </div>

        <div>
          <label htmlFor="nj-obs" className="mb-1.5 block text-sm font-semibold">
            Observaciones
          </label>

          <textarea
            id="nj-obs"
            rows={3}
            className="input"
            value={f.observaciones}
            onChange={cambiar('observaciones')}
          />

          <p className="mt-1 text-xs text-ink/60">
            No registres aquí información de salud, economía, emociones o familia.
            Esa información corresponde al módulo Necesidades.
          </p>
        </div>

        <p className="text-sm text-ink/60">
          La edad y el grupo se calculan automáticamente según la fecha de nacimiento.
          Los familiares podrán agregarse posteriormente en el expediente.
        </p>

        {error && (
          <p
            role="alert"
            className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          className="btn-primary w-full"
          disabled={guardando}
        >
          {guardando ? 'Guardando…' : 'Guardar jovencita'}
        </button>

      </form>
    </Panel>
  )
}
