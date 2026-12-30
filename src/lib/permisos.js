import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'

const ACCIONES = ['ver', 'crear', 'editar', 'archivar']

export async function tienePermiso(modulo, accion) {
  const { data, error } = await supabase.rpc('tiene_permiso', {
    p_modulo: modulo,
    p_accion: accion,
  })

  if (error) {
    console.error('Error al consultar permisos:', error)
    return false
  }

  return data === true
}

export function usePermisos(modulo) {
  const [permisos, setPermisos] = useState({
    listo: false,
    ver: false,
    crear: false,
    editar: false,
    archivar: false,
  })

  useEffect(() => {
    let activo = true

    async function cargarPermisos() {
      const resultados = await Promise.all(
        ACCIONES.map((accion) => tienePermiso(modulo, accion))
      )

      if (!activo) return

      const nuevosPermisos = { listo: true }

      ACCIONES.forEach((accion, indice) => {
        nuevosPermisos[accion] = resultados[indice]
      })

      setPermisos(nuevosPermisos)
    }

    cargarPermisos()

    return () => {
      activo = false
    }
  }, [modulo])

  return permisos
}
