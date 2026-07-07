import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      setSession(data.session)
      setLoading(false)
    })

    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })

    return () => {
      active = false
      sub.subscription.unsubscribe()
    }
  }, [])

  // Load (or lazily create) the profile row whenever the user changes.
  useEffect(() => {
    const user = session?.user
    if (!user) {
      setProfile(null)
      return
    }
    let active = true
    ;(async () => {
      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle()
      if (!active) return
      if (data) {
        setProfile(data)
      } else {
        // Fallback in case the DB trigger did not create the row.
        const row = {
          id: user.id,
          name: user.user_metadata?.name || '',
          email: user.email,
        }
        await supabase.from('profiles').upsert(row)
        setProfile(row)
      }
    })()
    return () => {
      active = false
    }
  }, [session?.user?.id])

  const value = {
    session,
    user: session?.user || null,
    profile,
    loading,

    async signUp({ name, email, password }) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { name } },
      })
      if (error) throw error
      // Best-effort immediate profile insert (also covered by DB trigger).
      if (data.user) {
        await supabase.from('profiles').upsert({ id: data.user.id, name, email }).select()
      }
      return data
    },

    async signIn({ email, password }) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error
      return data
    },

    async signOut() {
      await supabase.auth.signOut()
      setProfile(null)
    },
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
