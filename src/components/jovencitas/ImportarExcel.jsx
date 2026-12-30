import { useState } from 'react'
import readXlsxFile from 'read-excel-file'
import { supabase } from '../../lib/supabaseClient'
import { tienePermiso } from '../../lib/permisos'
import { norm, hoyPanama } from '../../lib/texto'
import Panel from '../ui/Panel'

const MAX_ARCHIVO = 5 * 1024 * 1024
const MAX_FILAS = 500

function fechaValida(a, m, d) {
  const anio = Number(a)
  const mes = Number(m)
  const dia = Number(d)

  const fecha = new Date(Date.UTC(anio, mes - 1, dia))

  const valida =
    fecha.getUTCFullYear() === anio &&
    fecha.getUTCMonth() === mes - 1 &&
    fecha.getUTCDate() === dia

  if (!valida) return null

  return `${anio}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`
}

function aISO(valor) {
  if (valor === null || valor === undefined || valor === '') {
    return null
  }

  if (valor instanceof Date) {
    if (Number.isNaN(valor.getTime())) return null

    return fechaValida(
      valor.getFullYear(),
      valor.getMonth() + 1,
      valor.getDate()
    )
  }

  const texto = String(valor).trim()

  let partes = texto.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)

  if (partes) {
    return fechaValida(partes[3], partes[2], partes[1])
  }

  partes = texto.match(/^(\d{4})-(\d{2})-(\d{2})$/)

  if (partes) {
    return fechaValida(partes[1], partes[2], partes[3])
  }

  return null
}

async function leerArchivo(archivo) {
  if (!archivo.name.toLowerCase().endsWith('.xlsx')) {
    throw new Error('Selecciona un archivo Excel con extensión .xlsx.')
  }

  if (archivo.size > MAX_ARCHIVO) {
    throw new Error('El archivo no puede superar los 5 MB.')
  }

  const filas = await readXlsxFile(archivo)

  if (filas.length < 2) {
    throw new Error('El archivo no contiene registros para importar.')
  }

  if (filas.length - 1 > MAX_FILAS) {
    throw new Error('Puedes importar un máximo de 500 filas por archivo.')
  }

  const encabezados = filas[0].map((valor) => norm(valor))

  const buscarColumna = (...nombres) =>
    encabezados.findIndex((encabezado) =>
      nombres.some((nombre) => encabezado.includes(nombre))
    )

  const columnas = {
    nombre: buscarColumna('nombre'),
    nacimiento: buscarColumna('nacimiento'),
    corregimiento: buscarColumna('corregimiento'),
    telefono: buscarColumna('telefono', 'teléfono'),
    ingreso: buscarColumna('ingreso'),
    observaciones: buscarColumna('observaciones'),
  }

  if (columnas.nombre < 0 || columnas.nacimiento < 0) {
    throw new Error(
      'El Excel debe incluir Nombre y Fecha de nacimiento.'
    )
  }

  const obtenerTexto = (fila, indice) =>
    indice >= 0 ? String(fila[indice] ?? '').trim() : ''

  return filas
    .slice(1)
    .map((fila, indice) => ({
      datos: fila,
      numero: indice + 2,
    }))
    .filter(({ datos }) =>
      datos.some((valor) => valor !== null && valor !== '')
    )
    .map(({ datos, numero }) => ({
      numero,
      nombre: obtenerTexto(datos, columnas.nombre),
      nacimiento: aISO(datos[columnas.nacimiento]),
      corregimiento: obtenerTexto(datos, columnas.corregimiento),
      telefono: obtenerTexto(datos, columnas.telefono),
      ingreso:
        columnas.ingreso >= 0
          ? aISO(datos[columnas.ingreso])
          : null,
      ingresoOriginal:
        columnas.ingreso >= 0
          ? datos[columnas.ingreso]
          : null,
      observaciones: obtenerTexto(datos, columnas.observaciones),
    }))
}

export default function ImportarExcel({ onCerrar, onListo }) {
  const [resultado, setResultado] = useState(null)
  const [mensaje, setMensaje] = useState('')
  const [ocupada, setOcupada] = useState(false)
  const [completado, setCompletado] = useState('')

  async function revisar(evento) {
    const archivo = evento.target.files?.[0]
    if (!archivo) return

    setMensaje('')
    setCompletado('')
    setResultado(null)
    setOcupada(true)

    try {
      const autorizado = await tienePermiso('jovencitas', 'crear')

      if (!autorizado) {
        throw new Error('No tienes permiso para importar jovencitas.')
      }

      const filas = await leerArchivo(archivo)

      const { data, error } = await supabase
        .from('jovencitas')
        .select('nombre_completo,fecha_nacimiento')

      if (error) throw error

      const existentes = new Set(
        (data || []).map(
          (j) =>
            `${norm(j.nombre_completo)}|${j.fecha_nacimiento}`
        )
      )

      const hoy = hoyPanama()
      const revisadas = new Set()
      const validas = []
      const problemas = []
      const duplicadas = []

      for (const fila of filas) {
        if (!fila.nombre) {
          problemas.push(`Fila ${fila.numero}: falta el nombre.`)
          continue
        }

        if (!fila.nacimiento || fila.nacimiento > hoy) {
          problemas.push(
            `Fila ${fila.numero}: fecha de nacimiento inválida.`
          )
          continue
        }

        if (
          fila.ingresoOriginal !== null &&
          fila.ingresoOriginal !== '' &&
          (!fila.ingreso || fila.ingreso > hoy)
        ) {
          problemas.push(
            `Fila ${fila.numero}: fecha de ingreso inválida.`
          )
          continue
        }

        const clave = `${norm(fila.nombre)}|${fila.nacimiento}`

        if (existentes.has(clave) || revisadas.has(clave)) {
          duplicadas.push(fila)
          continue
        }

        revisadas.add(clave)
        validas.push(fila)
      }

      setResultado({ validas, problemas, duplicadas })

    } catch (error) {
      setMensaje(
        error.message || 'No se pudo revisar el archivo Excel.'
      )
    } finally {
      setOcupada(false)
    }
  }

  async function importar() {
    if (!resultado || ocupada) return

    setOcupada(true)
    setMensaje('')

    try {
      const autorizado = await tienePermiso('jovencitas', 'crear')

      if (!autorizado) {
        throw new Error('No tienes permiso para importar jovencitas.')
      }

      const { data: corregimientos, error } = await supabase
        .from('corregimientos')
        .select('id,nombre')
        .eq('activo', true)

      if (error) throw error

      const mapa = new Map(
        (corregimientos || []).map(
          (c) => [norm(c.nombre), c.id]
        )
      )

      const desconocidos = resultado.validas.filter(
        (fila) =>
          fila.corregimiento &&
          !mapa.has(norm(fila.corregimiento))
      )

      if (desconocidos.length > 0) {
        throw new Error(
          `Hay ${desconocidos.length} filas con corregimientos no registrados. Corrige el Excel antes de importar.`
        )
      }

      const registros = resultado.validas.map((fila) => ({
        nombre_completo: fila.nombre,
        fecha_nacimiento: fila.nacimiento,
        corregimiento_id:
          mapa.get(norm(fila.corregimiento)) || null,
        telefono: fila.telefono || null,
        observaciones: fila.observaciones || null,
        ...(fila.ingreso
          ? { fecha_ingreso: fila.ingreso }
          : {}),
      }))

      let importadas = 0

      for (let i = 0; i < registros.length; i += 100) {
        const lote = registros.slice(i, i + 100)

        const { error: errorInsertar } = await supabase
          .from('jovencitas')
          .insert(lote)

        if (errorInsertar) {
          throw new Error(
            `La importación se detuvo. Se completaron ${importadas} registros en lotes anteriores. ${errorInsertar.message}`
          )
        }

        importadas += lote.length
      }

      setCompletado(
        `Importación completada: ${importadas} jovencitas registradas.`
      )

      setResultado(null)

      if (onListo) onListo()

    } catch (error) {
      setMensaje(
        error.message || 'Ocurrió un error durante la importación.'
      )
    } finally {
      setOcupada(false)
    }
  }

  return (
    <Panel titulo="Importar desde Excel" onCerrar={onCerrar}>
      <div className="space-y-5 text-sm">

        <p>
          Selecciona un archivo <strong>.xlsx</strong>.
          Debe incluir las columnas <strong>Nombre</strong> y
          <strong> Fecha de nacimiento</strong>.
        </p>

        <p className="text-ink/60">
          También puedes incluir Corregimiento, Teléfono,
          Fecha de ingreso y Observaciones.
          Máximo 500 filas y 5 MB.
        </p>

        <input
          type="file"
          accept=".xlsx"
          onChange={revisar}
          disabled={ocupada}
          className="block w-full text-sm"
        />

        {ocupada && (
          <p className="text-ink/60">Procesando archivo…</p>
        )}

        {mensaje && (
          <p
            role="alert"
            className="rounded-md bg-red-50 px-3 py-2 text-red-800"
          >
            {mensaje}
          </p>
        )}

        {completado && (
          <p
            role="status"
            className="rounded-md bg-pine-50 px-3 py-2 font-semibold text-pine-800"
          >
            {completado}
          </p>
        )}

        {resultado && (
          <div className="space-y-3 rounded-lg border border-line bg-white p-4">

            <p>
              <strong>{resultado.validas.length}</strong> registros listos para importar.
            </p>

            {resultado.duplicadas.length > 0 && (
              <p>
                {resultado.duplicadas.length} registros duplicados serán omitidos.
              </p>
            )}

            {resultado.problemas.length > 0 && (
              <div>
                <p className="font-semibold">
                  {resultado.problemas.length} filas presentan problemas:
                </p>

                <ul className="mt-2 list-disc pl-5 text-ink/70">
                  {resultado.problemas.slice(0, 8).map(
                    (problema, indice) => (
                      <li key={indice}>{problema}</li>
                    )
                  )}
                </ul>
              </div>
            )}

            <button
              type="button"
              className="btn-primary"
              disabled={
                ocupada ||
                resultado.validas.length === 0
              }
              onClick={importar}
            >
              Importar {resultado.validas.length} jovencitas
            </button>

          </div>
        )}
      </div>
    </Panel>
  )
}
