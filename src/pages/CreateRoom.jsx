import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { ROOM_TYPES, STYLE_PREFERENCES } from '../config/furnitureCatalog'
import { ROOM_PRESETS } from '../config/roomPresets'
import Spinner from '../components/Spinner'

export default function CreateRoom() {
  const { user } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    length: 12,
    width: 10,
    unit: 'ft',
    room_type: 'bedroom',
    style_preference: 'modern',
    preferences: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const [appliedPreset, setAppliedPreset] = useState(null)

  function update(k, v) {
    setForm((f) => ({ ...f, [k]: v }))
    setError('')
  }

  // Fill the form from a starter preset (via click or drag-and-drop).
  function applyPreset(p) {
    if (!p) return
    setForm((f) => ({
      ...f,
      name: f.name.trim() || p.name,
      length: p.length,
      width: p.width,
      unit: p.unit,
      room_type: p.room_type,
      style_preference: p.style_preference,
      preferences: p.preferences,
    }))
    setAppliedPreset(p.id)
    setError('')
    toast.info(`Loaded "${p.name}" starter`)
  }

  function onDrop(e) {
    e.preventDefault()
    setDragOver(false)
    const id = e.dataTransfer.getData('text/preset')
    applyPreset(ROOM_PRESETS.find((p) => p.id === id))
  }

  function validate() {
    if (!form.name.trim()) return 'Please give your room a name.'
    if (!(Number(form.length) > 0) || !(Number(form.width) > 0)) return 'Dimensions must be greater than zero.'
    return ''
  }

  // Creates the room, then routes into either AI generation or manual editing.
  async function createRoom(nextPath) {
    const v = validate()
    if (v) {
      setError(v)
      return
    }
    setLoading(true)
    const payload = {
      user_id: user.id,
      name: form.name.trim(),
      room_type: form.room_type,
      length: Number(form.length),
      width: Number(form.width),
      unit: form.unit,
      style_preference: form.style_preference,
      preferences: form.preferences.trim(),
    }
    const { data, error: err } = await supabase.from('rooms').insert(payload).select().single()
    setLoading(false)
    if (err) {
      setError(err.message)
      toast.error('Could not create room.')
      return
    }
    toast.success('Room created!')
    if (nextPath?.scan) {
      navigate(`/rooms/${data.id}/scan`)
    } else if (nextPath?.studio) {
      navigate(`/rooms/${data.id}/studio`)
    } else {
      navigate(`/rooms/${data.id}/edit`, { state: { ...nextPath } })
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <button onClick={() => navigate('/dashboard')} className="mb-4 text-sm text-slate-400 hover:text-slate-100">
        ← Back to dashboard
      </button>

      {/* starter presets — drag onto the form or click to fill it */}
      <div className="card mb-5 p-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-ink">Start from a room</h2>
            <p className="mt-0.5 text-xs text-slate-400">Drag a room onto the form, or tap to autofill.</p>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {ROOM_PRESETS.map((p) => (
            <button
              key={p.id}
              draggable
              onDragStart={(e) => e.dataTransfer.setData('text/preset', p.id)}
              onClick={() => applyPreset(p)}
              className={`group cursor-grab overflow-hidden rounded-xl border text-left transition active:scale-95 active:cursor-grabbing ${
                appliedPreset === p.id ? 'border-brand-500 ring-2 ring-brand-500/40' : 'border-slate-700 hover:border-brand-500'
              }`}
            >
              <img src={p.image} alt={p.name} className="h-20 w-full object-cover" />
              <span className="block px-2.5 py-2">
                <span className="block truncate text-xs font-medium text-slate-100">{p.name}</span>
                <span className="block text-[10px] text-slate-400">{p.length}×{p.width} {p.unit}</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        className={`card p-6 transition sm:p-8 ${dragOver ? 'border-brand-500 ring-2 ring-brand-500/40' : ''}`}
      >
        <h1 className="text-2xl font-bold text-ink">Create a new room</h1>
        <p className="mt-1 text-sm text-slate-400">
          {dragOver ? 'Drop to autofill this form…' : 'Tell us about your space — you can refine the layout afterward.'}
        </p>

        <div className="mt-6 space-y-5">
          <div>
            <label className="label" htmlFor="name">Room name</label>
            <input id="name" className="input" placeholder="e.g. Master Bedroom" value={form.name}
              onChange={(e) => update('name', e.target.value)} />
          </div>

          <div>
            <label className="label">Dimensions</label>
            <div className="flex items-center gap-2">
              <input type="number" min="1" step="0.5" className="input" value={form.length}
                onChange={(e) => update('length', e.target.value)} aria-label="Length" />
              <span className="text-slate-400">×</span>
              <input type="number" min="1" step="0.5" className="input" value={form.width}
                onChange={(e) => update('width', e.target.value)} aria-label="Width" />
              <div className="flex overflow-hidden rounded-lg border border-slate-700">
                {['ft', 'm'].map((u) => (
                  <button key={u} type="button" onClick={() => update('unit', u)}
                    className={`px-3 py-2.5 text-sm font-medium ${form.unit === u ? 'bg-brand-600 text-white' : 'bg-slate-800 text-slate-300'}`}>
                    {u}
                  </button>
                ))}
              </div>
            </div>
            <p className="mt-1 text-xs text-slate-500">Length × Width in {form.unit}.</p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="room_type">Room type</label>
              <select id="room_type" className="input" value={form.room_type}
                onChange={(e) => update('room_type', e.target.value)}>
                {ROOM_TYPES.map((r) => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="style">Style preference</label>
              <select id="style" className="input" value={form.style_preference}
                onChange={(e) => update('style_preference', e.target.value)}>
                {STYLE_PREFERENCES.map((s) => (
                  <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="label" htmlFor="prefs">Preferences (optional)</label>
            <textarea id="prefs" rows="3" className="input" placeholder="e.g. keep the desk near the window, leave space for a yoga mat"
              value={form.preferences} onChange={(e) => update('preferences', e.target.value)} />
          </div>

          {error && <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}

          <div className="rounded-xl border border-slate-800 bg-slate-800/40 p-4">
            <p className="mb-3 text-sm font-medium text-slate-200">After creating, how would you like to start?</p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <button onClick={() => createRoom({ autoGenerate: true })} disabled={loading}
                className="btn-primary">
                {loading ? <Spinner /> : '✨ Generate AI Layout'}
              </button>
              <button onClick={() => createRoom({ studio: true })} disabled={loading}
                className="btn-secondary">
                🖼️ Design on a Photo
              </button>
              <button onClick={() => createRoom({ autoGenerate: false })} disabled={loading}
                className="btn-secondary">
                🎨 Design Manually
              </button>
              <button onClick={() => createRoom({ scan: true })} disabled={loading}
                className="btn-secondary">
                📷 Scan a Room
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
