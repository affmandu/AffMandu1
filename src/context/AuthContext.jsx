/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient.js'
import { toSafeExternalUrl } from '../lib/validation.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(() => isSupabaseConfigured)

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      return () => {}
    }

    let active = true

    const resolveAuthState = async (nextSession) => {
      if (!active) {
        return
      }

      setSession(nextSession)

      if (!nextSession?.user) {
        setIsAdmin(false)
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('admin_users')
        .select('user_id')
        .eq('user_id', nextSession.user.id)
        .limit(1)

      if (!active) {
        return
      }

      if (error) {
        setIsAdmin(false)
      } else {
        setIsAdmin((data ?? []).length > 0)
      }

      setLoading(false)
    }

    supabase.auth.getSession().then(({ data }) => {
      resolveAuthState(data.session ?? null)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setLoading(true)
      resolveAuthState(nextSession)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const user = session?.user ?? null

  const signIn = async ({ email, password }) => {
    if (!isSupabaseConfigured || !supabase) {
      return { error: new Error('Supabase is not configured.') }
    }

    return supabase.auth.signInWithPassword({ email, password })
  }

  const signOut = async () => {
    if (!supabase) {
      return
    }

    await supabase.auth.signOut()
  }

  const requestPasswordReset = async (email) => {
    if (!isSupabaseConfigured || !supabase) {
      return { error: new Error('Supabase is not configured.') }
    }

    const configuredSiteUrl = toSafeExternalUrl(import.meta.env.VITE_SITE_URL || '')
    const origin = typeof window !== 'undefined' ? toSafeExternalUrl(window.location.origin || '') : ''
    const redirectBase = configuredSiteUrl || origin
    const redirectTo = redirectBase ? new URL('/admin/login?mode=recovery', redirectBase).toString() : undefined

    return supabase.auth.resetPasswordForEmail(email, { redirectTo })
  }

  const updatePassword = async (newPassword) => {
    if (!isSupabaseConfigured || !supabase) {
      return { error: new Error('Supabase is not configured.') }
    }

    return supabase.auth.updateUser({ password: newPassword })
  }

  const value = useMemo(
    () => ({
      loading,
      session,
      user,
      isAdmin,
      signIn,
      signOut,
      requestPasswordReset,
      updatePassword,
      isSupabaseConfigured,
    }),
    [loading, session, user, isAdmin],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider.')
  }

  return context
}
