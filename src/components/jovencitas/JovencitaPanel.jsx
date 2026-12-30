import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { usePermisos } from '../../lib/permisos'
import { fmtFecha, hoyPanama } from '../../lib/texto'
import Panel from '../ui/Panel'
import Spinner from '../ui/Spinner'

const TIPOS = {
  llamada: 'Llamada',
  mensaje: 'Mensaje',
  visita: 'Visita',
  ministracion: 'Ministración',
  invitacion: 'Invitación',
  acompanamiento: 'Acompañamiento',
}

function Dato({ etiqueta, valor }) {
  return (
    <div>
      <dt className="text-ink/60">{etiqueta}</dt>
      <dd className="mt-0.5 font-semibold">{valor || '—'}</dd>
    </div>
  )
}

export default function JovencitaPanel({
  fila,
  permisosJov,
  onCerrar,
  onCambio,
}) {
  const permisosContacto = usePermisos('obra_misional')

  const [detalle, setDetalle] = useState(null)
  const [contactos, setContactos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [archivando, setArchivando] = useState(false)
  const [motivo, setMotivo] = useState('')

  const [contacto, setContacto] = useState({
    tipo: 'llamada',
    fecha: hoyPanama(),
    observaciones: '',
  })

  const cargar = useCallback(async () => {
    setCargando(true)
    setError('')

    try {
      const respuestaDetalle = await supabase
        .from('jovencitas')
        .select(
          'telefono,fecha_nacimiento,fecha_ingreso,fecha_bautismo,observaciones,corregimientos(nombre)'
        )
        .eq('id', fila.id)
        .maybeSingle()

      if (respuestaDetalle.error) {
        throw respuestaDetalle.error
      }

      setDetalle(respuestaDetalle.data)

      if (!respuestaDetalle.data) {
        throw new Error('No se encontró el expediente.')
      }

      if (permisosContacto.ver) {
        const respuestaContactos = await supabase
          .from('contactos')
          .select(
            'id,fecha,tipo,observaciones,responsable:responsable_id(nombre_completo)'
          )
          .eq('jovencita_id', fila.id)
          .eq('estado_registro', 'activo')
          .order('fecha', { ascending: false })
          .limit(50)

        if (respuestaContactos.error) {
          throw respuestaContactos.error
        }

        setContactos(respuestaContactos.data || [])
      } else {
        setContactos([])
      }
    } catch (err) {
      console.error('Error al cargar expediente:', err)

      setError(
        'No se pudo cargar toda la información del expediente.'
      )
    } finally {
      setCargando(false)
    }
  }, [fila.id, permisosContacto.ver])

  useEffect(() => {
    if (permisosContacto.listo) {
      cargar()
    }
  }, [cargar, permisosContacto.listo])

  async function registrarContacto(evento) {
    evento.preventDefault()

    if (guardando || !permisosContacto.crear) return

    setError('')

    if (!contacto.fecha || contacto.fecha > hoyPanama()) {
      setError('Selecciona una fecha válida.')
      return
    }

    setGuardando(true)

    try {
      const { error: errorRegistro } = await supabase
        .from('contactos')
        .insert({
          jovencita_id: fila.id,
          tipo: contacto.tipo,
          fecha: contacto.fecha,
          observaciones:
            contacto.observaciones.trim() || null,
        })

      if (errorRegistro) {
        throw errorRegistro
      }

      setContacto({
        tipo: 'llamada',
        fecha: hoyPanama(),
        observaciones: '',
      })

      await cargar()

      if (onCambio) onCambio()
    } catch (err) {
      console.error('Error al registrar contacto:', err)

      setError(
        'No se pudo registrar el contacto. Verifica tus permisos.'
      )
    } finally {
      setGuardando(false)
    }
  }

  async function archivar() {
    if (guardando || !permisosJov.archivar) return

    setError('')

    if (!motivo.trim()) {
      setError('Escribe el motivo para archivar el expediente.')
      return
    }

    setGuardando(true)

    try {
      const { error: errorArchivo } = await supabase
        .from('jovencitas')
        .update({
          estado_registro: 'archivado',
          estado: 'archivada',
          motivo_archivo: motivo.trim(),
        })
        .eq('id', fila.id)
        .eq('estado_registro', 'activo')

      if (errorArchivo) {
        throw errorArchivo
      }

      if (onCambio) onCambio()
      if (onCerrar) onCerrar()
    } catch (err) {
      console.error('Error al archivar expediente:', err)

      setError(
        'No se pudo archivar el expediente. Verifica tus permisos.'
      )
    } finally {
      setGuardando(false)
    }
  }

  return (
    <Panel titulo={fila.nombre_completo} onCerrar={onCerrar}>
      {cargando ? (
        <Spinner label="Cargando expediente" />
      ) : (
        <div className="space-y-8">
          {error && (
            <p
              role="alert"
              className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800"
            >
              {error}
            </p>
          )}

          {detalle && (
            <>
              <dl className="grid grid-cols-2 gap-4 text-sm">
                <Dato
                  etiqueta="Edad"
                  valor={
                    fila.edad !== null &&
                    fila.edad !== undefined
                      ? `${fila.edad} años`
                      : ''
                  }
                />

                <Dato etiqueta="Grupo" valor={fila.etiqueta} />

                <Dato
                  etiqueta="Nacimiento"
                  valor={fmtFecha(detalle.fecha_nacimiento)}
                />

                <Dato
                  etiqueta="Ingreso"
                  valor={fmtFecha(detalle.fecha_ingreso)}
                />

                <Dato
                  etiqueta="Bautismo"
                  valor={
                    detalle.fecha_bautismo
                      ? fmtFecha(detalle.fecha_bautismo)
                      : ''
                  }
                />

                <Dato
                  etiqueta="Corregimiento"
                  valor={detalle.corregimientos?.nombre}
                />

                <Dato
                  etiqueta="Teléfono"
                  valor={detalle.telefono}
                />
              </dl>

              {detalle.observaciones && (
                <p className="rounded-md border border-line bg-white px-3 py-2 text-sm">
                  {detalle.observaciones}
                </p>
              )}
            </>
          )}

          {permisosContacto.ver && (
            <section>
              <h3 className="font-display text-lg font-bold text-pine-800">
                Contactos
              </h3>

              {permisosContacto.crear && (
                <form
                  onSubmit={registrarContacto}
                  className="mt-3 space-y-3 rounded-lg border border-line bg-white p-4"
                >
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="c-tipo"
                        className="mb-1 block text-sm font-semibold"
                      >
                        Tipo
                      </label>

                      <select
                        id="c-tipo"
                        className="input"
                        value={contacto.tipo}
                        onChange={(e) =>
                          setContacto({
                            ...contacto,
                            tipo: e.target.value,
                          })
                        }
                      >
                        {Object.entries(TIPOS).map(
                          ([clave, nombre]) => (
                            <option key={clave} value={clave}>
                              {nombre}
                            </option>
                          )
                        )}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="c-fecha"
                        className="mb-1 block text-sm font-semibold"
                      >
                        Fecha
                      </label>

                      <input
                        id="c-fecha"
                        type="date"
                        className="input"
                        value={contacto.fecha}
                        max={hoyPanama()}
                        onChange={(e) =>
                          setContacto({
                            ...contacto,
                            fecha: e.target.value,
                          })
                        }
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="c-obs"
                      className="mb-1 block text-sm font-semibold"
                    >
                      Observaciones
                    </label>

                    <textarea
                      id="c-obs"
                      rows={2}
                      className="input"
                      value={contacto.observaciones}
                      onChange={(e) =>
                        setContacto({
                          ...contacto,
                          observaciones: e.target.value,
                        })
                      }
                    />

                    <p className="mt-1 text-xs text-ink/60">
                      No registres información de salud,
                      economía, emociones o familia.
                      Esos casos corresponden al módulo Necesidades.
                    </p>
                  </div>

                  <button
                    type="submit"
                    className="btn-primary"
                    disabled={guardando}
                  >
                    {guardando
                      ? 'Guardando…'
                      : 'Registrar contacto'}
                  </button>
                </form>
              )}

              <ul className="mt-4 divide-y divide-line">
                {contactos.length === 0 && (
                  <li className="py-3 text-sm text-ink/60">
                    Aún no hay contactos registrados.
                  </li>
                )}

                {contactos.map((registro) => (
                  <li
                    key={registro.id}
                    className="py-3 text-sm"
                  >
                    <p className="font-semibold">
                      {TIPOS[registro.tipo] || registro.tipo}
                      {' · '}
                      {fmtFecha(registro.fecha)}
                    </p>

                    <p className="text-ink/60">
                      {registro.responsable?.nombre_completo ||
                        'Sin responsable'}
                    </p>

                    {registro.observaciones && (
                      <p className="mt-1">
                        {registro.observaciones}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {permisosJov.archivar && (
            <section className="border-t border-line pt-6">
              {!archivando ? (
                <button
                  type="button"
                  className="text-sm font-semibold text-pine-700 underline"
                  onClick={() => setArchivando(true)}
                >
                  Archivar expediente
                </button>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm">
                    El expediente no se elimina.
                    Quedará archivado con su motivo,
                    fecha y responsable.
                  </p>

                  <label
                    htmlFor="a-motivo"
                    className="block text-sm font-semibold"
                  >
                    Motivo
                  </label>

                  <textarea
                    id="a-motivo"
                    rows={2}
                    className="input"
                    value={motivo}
                    onChange={(e) =>
                      setMotivo(e.target.value)
                    }
                  />

                  <div className="flex gap-3">
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={archivar}
                      disabled={guardando}
                    >
                      Archivar expediente
                    </button>

                    <button
                      type="button"
                      className="rounded-md px-4 py-2.5 font-semibold text-pine-700 hover:bg-pine-50"
                      onClick={() => setArchivando(false)}
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </Panel>
  )
}
