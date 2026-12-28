import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient'
import { PROFILE_TABLE, PROFILE_ID_COLUMN } from '../config/app'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [roles, setRoles] = useState([])

  // 1) Sesión: lectura inicial + cambios (login / logout / refresh)
  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false)
      return
    }
    let active = true

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      setSession(data.session)
      setLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })

    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [])

  // 2) Perfil: se carga aparte cuando cambia la usuaria
  const userId = session?.user?.id
  useEffect(() => {
    if (!isSupabaseConfigured || !userId) {
      setProfile(null)
      return
    }
    let active = true
    supabase
      .from(PROFILE_TABLE)
      .select('*')
      .eq(PROFILE_ID_COLUMN, userId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!active) return
        if (error) {
          console.warn('No se pudo leer el perfil:', error.message)
          setProfile(null)
        } else {
          setProfile(data)
        }
      })
    return () => {
      active = false
    }
  }, [userId])

  // 3) Consultar los llamamientos vigentes de la usuaria
  useEffect(() => {
    if (!isSupabaseConfigured || !userId) {
      setRoles([])
      return
    }

    let active = true

    async function loadRoles() {
      const today = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Panama',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(new Date())

      const { data, error } = await supabase
        .from('asignaciones_llamamiento')
        .select(`
          fecha_inicio,
          fecha_fin,
          tipos_llamamiento (
            codigo,
            nombre
          )
        `)
        .eq('perfil_id', userId)
        .eq('estado_registro', 'activo')
        .lte('fecha_inicio', today)
        .or(`fecha_fin.is.null,fecha_fin.gte.${today}`)

      if (!active) return

      if (error) {
        console.warn('Error al consultar llamamientos:', error.message)
        setRoles([])
      } else {
        setRoles(data ?? [])
      }
    }

    loadRoles()

    return () => {
      active = false
    }
  }, [userId])

  const signIn = useCallback(async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return { error }
  }, [])

  const signOut = useCallback(async () => {
    await supabase.auth.signOut()
  }, [])

  const value = useMemo(
    () => ({
      session,
      user: session?.user ?? null,
      profile,
      roles,
      loading,
      signIn,
      signOut,
    }),
    [session, profile, roles, loading, signIn, signOut]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  return ctx
}
