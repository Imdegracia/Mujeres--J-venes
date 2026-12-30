import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { usePermisos } from '../lib/permisos'
import { norm } from '../lib/texto'

import Spinner from '../components/ui/Spinner'
import NuevaJovencita from '../components/jovencitas/NuevaJovencita'
import ImportarExcel from '../components/jovencitas/ImportarExcel'
import JovencitaPanel from '../components/jovencitas/JovencitaPanel'

const ORDEN_GRUPOS = [
  'Próxima a ingresar',
  'Pendiente de asignación',
  'Edificadoras de Fe',
  'Mensajeras de Esperanza',
  'Guardianas de Luz',
  'Transición a Sociedad de Socorro',
  'Sin clasificar',
]

const SEMAFORO = {
  verde: {
    texto: 'Al día',
    punto: 'bg-emerald-600',
  },
  amarillo: {
    texto: 'Requiere seguimiento',
    punto: 'bg-amber-500',
  },
  rojo: {
    texto: 'Sin contacto reciente',
    punto: 'bg-red-600',
  },
}

const ESTADOS = {
  en_transicion: 'En transición',
  transicionada: 'Transicionada',
  salida: 'Salida',
}

export default function Jovencitas() {
  const permisos = usePermisos('jovencitas')

  const [filas, setFilas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const [busqueda, setBusqueda] = useState('')
  const [grupo, setGrupo] = useState('todas')
  const [semaforo, setSemaforo] = useState('todos')

  const [expedienteAbierto, setExpedienteAbierto] = useState(null)
  const [panel, setPanel] = useState(null)

  const cargar = useCallback(async () => {
    setCargando(true)
    setError('')

    try {
      const [clasificacion, seguimiento, jovencitas] =
        await Promise.all([
          supabase
            .from('vista_jovencitas_clasificacion')
            .select(
              'id,nombre_completo,edad,estado,etiqueta,proxima_transicion'
            )
            .order('nombre_completo'),

          supabase
            .from('vista_semaforo')
            .select(
              'jovencita_id,semaforo,dias_sin_contacto'
            ),

          supabase
            .from('jovencitas')
            .select('id,telefono')
            .eq('estado_registro', 'activo'),
        ])

      const fallo =
        clasificacion.error ||
        seguimiento.error ||
        jovencitas.error

      if (fallo) throw fallo

      const mapaSeguimiento = new Map(
        (seguimiento.data || []).map((registro) => [
          registro.jovencita_id,
          registro,
        ])
      )

      const mapaTelefonos = new Map(
        (jovencitas.data || []).map((registro) => [
          registro.id,
          registro.telefono,
        ])
      )

      const resultado = (clasificacion.data || []).map(
        (registro) => ({
          ...registro,
          semaforo:
            mapaSeguimiento.get(registro.id)?.semaforo ?? null,
          dias:
            mapaSeguimiento.get(registro.id)?.dias_sin_contacto ?? null,
          telefono:
            mapaTelefonos.get(registro.id) ?? '',
        })
      )

      setFilas(resultado)

    } catch (err) {
      console.error('Error al cargar jovencitas:', err)

      setError(
        'No se pudo cargar el listado de jovencitas. Verifica la conexión y los permisos.'
      )
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    if (permisos.listo && permisos.ver) {
      cargar()
    } else if (permisos.listo) {
      setCargando(false)
    }
  }, [permisos.listo, permisos.ver, cargar])

  const conteoGrupos = useMemo(() => {
    const conteo = new Map()

    filas.forEach((fila) => {
      conteo.set(
        fila.etiqueta,
        (conteo.get(fila.etiqueta) || 0) + 1
      )
    })

    return ORDEN_GRUPOS
      .filter((nombre) => conteo.has(nombre))
      .map((nombre) => [
        nombre,
        conteo.get(nombre),
      ])
  }, [filas])

  const visibles = useMemo(() => {
    const texto = norm(busqueda)

    return filas.filter((fila) => {
      const coincideGrupo =
        grupo === 'todas' ||
        fila.etiqueta === grupo

      const coincideSemaforo =
        semaforo === 'todos' ||
        fila.semaforo === semaforo

      const coincideNombre =
        !texto ||
        norm(fila.nombre_completo).includes(texto)

      return (
        coincideGrupo &&
        coincideSemaforo &&
        coincideNombre
      )
    })
  }, [filas, busqueda, grupo, semaforo])

  if (!permisos.listo) {
    return <Spinner label="Verificando permisos" />
  }

  if (!permisos.ver) {
    return (
      <p className="rounded-lg border border-line bg-white p-6">
        Tu llamamiento no tiene acceso a este módulo.
      </p>
    )
  }

  return (
    <div className="mx-auto max-w-5xl">

      <div className="flex flex-wrap items-end justify-between gap-3">

        <div>
          <h1 className="font-display text-3xl font-bold text-pine-800">
            Jovencitas
          </h1>

          <p className="mt-1 text-ink/70">
            {filas.length} expedientes disponibles
          </p>
        </div>

        {permisos.crear && (
          <div className="flex flex-wrap gap-2">

            <button
              type="button"
              className="btn-primary"
              onClick={() => setPanel('nueva')}
            >
              Nueva jovencita
            </button>

            <button
              type="button"
              className="rounded-md border border-pine-700 px-4 py-2.5 font-semibold text-pine-700 hover:bg-pine-50"
              onClick={() => setPanel('importar')}
            >
              Importar desde Excel
            </button>

          </div>
        )}

      </div>

      <div
        className="mt-6 flex flex-wrap gap-2"
        role="group"
        aria-label="Filtrar por grupo"
      >

        {[
          ['todas', filas.length],
          ...conteoGrupos,
        ].map(([nombre, cantidad]) => (
          <button
            key={nombre}
            type="button"
            aria-pressed={grupo === nombre}
            onClick={() => setGrupo(nombre)}
            className={`rounded-full border px-3 py-1 text-sm ${
              grupo === nombre
                ? 'border-pine-700 bg-pine-700 text-white'
                : 'border-line bg-white text-pine-800 hover:bg-pine-50'
            }`}
          >
            {nombre === 'todas' ? 'Todas' : nombre}
            {' '}({cantidad})
          </button>
        ))}

      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_14rem]">

        <input
          className="input"
          type="search"
          placeholder="Buscar por nombre"
          aria-label="Buscar por nombre"
          value={busqueda}
          onChange={(e) =>
            setBusqueda(e.target.value)
          }
        />

        <select
          className="input"
          aria-label="Filtrar por seguimiento"
          value={semaforo}
          onChange={(e) =>
            setSemaforo(e.target.value)
          }
        >
          <option value="todos">
            Todo el seguimiento
          </option>

          <option value="verde">
            Al día
          </option>

          <option value="amarillo">
            Requiere seguimiento
          </option>

          <option value="rojo">
            Sin contacto reciente
          </option>
        </select>

      </div>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-800"
        >
          {error}
        </p>
      )}

      {cargando ? (
        <div className="mt-8">
          <Spinner label="Cargando jovencitas" />
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-lg border border-line bg-white">

          <table className="w-full min-w-[34rem] text-left text-sm">

            <thead className="border-b border-line bg-pine-50 text-pine-800">
              <tr>
                <th className="px-4 py-3 font-semibold">
                  Nombre
                </th>

                <th className="px-4 py-3 font-semibold">
                  Edad
                </th>

                <th className="px-4 py-3 font-semibold">
                  Grupo
                </th>

                <th className="px-4 py-3 font-semibold">
                  Seguimiento
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-line">

              {visibles.length === 0 && (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-8 text-center text-ink/60"
                  >
                    {filas.length === 0
                      ? 'Aún no hay jovencitas registradas.'
                      : 'Ninguna jovencita coincide con los filtros.'}
                  </td>
                </tr>
              )}

              {visibles.map((fila) => {
                const indicador =
                  SEMAFORO[fila.semaforo]

                return (
                  <tr
                    key={fila.id}
                    className="hover:bg-pine-50/50"
                  >

                    <td className="px-4 py-3">

                      <button
                        type="button"
                        className="text-left font-semibold text-pine-800 underline-offset-2 hover:underline"
                        onClick={() =>
                          setExpedienteAbierto(fila)
                        }
                      >
                        {fila.nombre_completo}
                      </button>

                      {ESTADOS[fila.estado] && (
                        <span className="ml-2 rounded-full bg-blush px-2 py-0.5 text-xs">
                          {ESTADOS[fila.estado]}
                        </span>
                      )}

                      {fila.proxima_transicion && (
                        <span className="ml-2 rounded-full bg-gold/30 px-2 py-0.5 text-xs">
                          Cumple 18 pronto
                        </span>
                      )}

                    </td>

                    <td className="px-4 py-3">
                      {fila.edad ?? '—'}
                    </td>

                    <td className="px-4 py-3">
                      {fila.etiqueta || 'Sin clasificar'}
                    </td>

                    <td className="px-4 py-3">

                      {indicador ? (
                        <span className="inline-flex items-center gap-2">

                          <span
                            className={`h-2.5 w-2.5 rounded-full ${indicador.punto}`}
                            aria-hidden="true"
                          />

                          {indicador.texto}

                          {fila.dias !== null && (
                            <span className="text-ink/50">
                              ({fila.dias} días)
                            </span>
                          )}

                        </span>
                      ) : (
                        <span className="text-ink/50">
                          —
                        </span>
                      )}

                    </td>

                  </tr>
                )
              })}

            </tbody>
          </table>

        </div>
      )}

      {panel === 'nueva' && (
        <NuevaJovencita
          onCerrar={() => setPanel(null)}
          onGuardada={() => {
            setPanel(null)
            cargar()
          }}
        />
      )}

      {panel === 'importar' && (
        <ImportarExcel
          onCerrar={() => setPanel(null)}
          onListo={() => {
            setPanel(null)
            cargar()
          }}
        />
      )}

      {expedienteAbierto && (
        <JovencitaPanel
          fila={expedienteAbierto}
          permisosJov={permisos}
          onCerrar={() =>
            setExpedienteAbierto(null)
          }
          onCambio={cargar}
        />
      )}

    </div>
  )
}
