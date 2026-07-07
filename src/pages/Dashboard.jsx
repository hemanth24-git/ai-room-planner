import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { roomTypeLabel } from '../config/furnitureCatalog'
import MiniFloorPlan from '../components/MiniFloorPlan'
import Spinner from '../components/Spinner'

function formatDate(d) {
  if (!d) return ''
  return new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

export default function Dashboard() {
  const { user } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)

  async function load() {
    setLoading(true)
    // Rooms + their most-recent layout AND most-recent scanned photo (thumbnail).
    const { data, error } = await supabase
      .from('rooms')
      .select('*, layouts(furniture_items, created_at), room_photos(photo_url, created_at)')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false })

    if (error) {
      toast.error('Failed to load rooms.')
      setRooms([])
    } else {
      const withLatest = (data || []).map((r) => {
        const latest = [...(r.layouts || [])].sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at)
        )[0]
        const latestPhoto = [...(r.room_photos || [])].sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at)
        )[0]
        return {
          ...r,
          latestItems: latest?.furniture_items || [],
          photoUrl: latestPhoto?.photo_url || null,
        }
      })
      setRooms(withLatest)
    }
    setLoading(false)
  }

  useEffect(() => {
    if (user) load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id])

  async function handleRename(room) {
    const name = window.prompt('Rename room', room.name)
    if (!name || name.trim() === room.name) return
    setBusyId(room.id)
    const { error } = await supabase.from('rooms').update({ name: name.trim() }).eq('id', room.id)
    setBusyId(null)
    if (error) return toast.error('Rename failed.')
    toast.success('Room renamed.')
    load()
  }

  async function handleDelete(room) {
    if (!window.confirm(`Delete "${room.name}"? This removes its layouts and photos too.`)) return
    setBusyId(room.id)
    const { error } = await supabase.from('rooms').delete().eq('id', room.id)
    setBusyId(null)
    if (error) return toast.error('Delete failed.')
    toast.success('Room deleted.')
    setRooms((rs) => rs.filter((r) => r.id !== room.id))
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink sm:text-3xl">Your rooms</h1>
          <p className="mt-1 text-sm text-slate-400">Design, edit, and scan your spaces.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/redesign" className="btn-secondary">
            <span>🖼️</span> <span className="hidden sm:inline">Redesign a photo</span>
            <span className="sm:hidden">Redesign</span>
          </Link>
          <Link to="/rooms/new" className="btn-primary">
            <span className="text-lg leading-none">+</span> <span className="hidden sm:inline">Create New Room</span>
            <span className="sm:hidden">New</span>
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="flex min-h-[40vh] items-center justify-center text-brand-600">
          <Spinner className="h-7 w-7" label="Loading rooms…" />
        </div>
      ) : rooms.length === 0 ? (
        <div className="mt-16 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-700 py-16 text-center">
          <div className="text-5xl">🛋️</div>
          <h2 className="mt-4 text-lg font-semibold text-slate-100">No saved designs yet</h2>
          <p className="mt-1 text-sm text-slate-400">Create your first room to get started.</p>
          <button onClick={() => navigate('/rooms/new')} className="btn-primary mt-6">
            Create your first room
          </button>
        </div>
      ) : (
        <motion.div
          className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          initial="hidden"
          animate="show"
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.06 } },
          }}
        >
          {rooms.map((room) => (
            <motion.div
              key={room.id}
              variants={{
                hidden: { opacity: 0, y: 16 },
                show: { opacity: 1, y: 0 },
              }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -4 }}
              className="card group flex flex-col overflow-hidden transition hover:border-brand-500/40">
              <Link to={`/rooms/${room.id}/edit`} className="relative block bg-slate-800/50 p-3">
                {room.photoUrl ? (
                  <div className="relative h-40 w-full overflow-hidden rounded-xl">
                    <img
                      src={room.photoUrl}
                      alt={`${room.name} scan`}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <span className="absolute left-2 top-2 rounded-full bg-slate-900/70 px-2 py-0.5 text-[10px] font-semibold text-brand-200 backdrop-blur">
                      📷 Scanned
                    </span>
                  </div>
                ) : (
                  <MiniFloorPlan room={room} items={room.latestItems} className="h-40 w-full" />
                )}
              </Link>
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate font-semibold text-ink">{room.name}</h3>
                    <p className="text-xs text-slate-400">
                      {roomTypeLabel(room.room_type)} · {room.length}×{room.width} {room.unit}
                    </p>
                  </div>
                  <span className="rounded-full bg-brand-500/15 px-2 py-0.5 text-xs font-medium text-brand-300">
                    {room.latestItems.length} items
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-500">Updated {formatDate(room.updated_at)}</p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <Link to={`/rooms/${room.id}/edit`} className="btn-primary flex-1 !py-2 text-xs">
                    Open / Edit
                  </Link>
                  <button onClick={() => handleRename(room)} disabled={busyId === room.id}
                    className="btn-secondary !py-2 text-xs">
                    Rename
                  </button>
                  <button onClick={() => handleDelete(room)} disabled={busyId === room.id}
                    className="btn-secondary !py-2 text-xs !text-red-600 hover:!bg-red-50">
                    Delete
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  )
}
