import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const ROOM_PHOTOS_BUCKET = import.meta.env.VITE_ROOM_PHOTOS_BUCKET || 'room-photos'

// Surfaces a clear message in the console if env vars are missing.
export const isSupabaseConfigured = Boolean(url && anonKey)
if (!isSupabaseConfigured) {
  console.warn(
    '[ai-room-planner] Supabase env vars missing. Copy .env.example to .env and set VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY.'
  )
}

export const supabase = createClient(url || 'http://localhost', anonKey || 'public-anon-key', {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
})
