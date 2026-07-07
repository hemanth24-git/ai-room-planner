import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useToast } from '../context/ToastContext'
import { roomTypeLabel } from '../config/furnitureCatalog'
import PhotoStudio from '../components/PhotoStudio'
import Spinner from '../components/Spinner'

// Design furniture directly onto a realistic room photo (Interior-AI style).
export default function Studio() {
  const { roomId } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const [room, setRoom] = useState(null)

  useEffect(() => {
    ;(async () => {
      const { data } = await supabase.from('rooms').select('*').eq('id', roomId).single()
      if (!data) {
        toast.error('Room not found.')
        navigate('/dashboard')
        return
      }
      setRoom(data)
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId])

  if (!room) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-brand-600">
        <Spinner className="h-8 w-8" label="Loading…" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <Link to={`/rooms/${roomId}/edit`} className="text-sm text-slate-400 hover:text-slate-100">
        ← Back to editor
      </Link>
      <div className="mt-1 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-ink">Photo Studio</h1>
          <p className="text-sm text-slate-400">
            {room.name} · {roomTypeLabel(room.room_type)} — drag furniture straight onto a real room.
          </p>
        </div>
      </div>

      <div className="mt-5">
        <PhotoStudio
          storageKey={`studio:${roomId}`}
          initialPhotoId={room.room_type}
          onSave={() => toast.success('Photo design saved!')}
        />
      </div>
    </div>
  )
}
