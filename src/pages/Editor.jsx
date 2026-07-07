import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useToast } from '../context/ToastContext'
import { getCatalog, roomTypeLabel } from '../config/furnitureCatalog'
import { generateLayout } from '../lib/aiApi'
import { itemFromCatalog, normalizeAiItems } from '../lib/layoutUtils'
import FloorPlan from '../components/FloorPlan'
import FurniturePalette from '../components/FurniturePalette'
import Spinner from '../components/Spinner'

// three.js is heavy — only pull it in when the user opens the 3D view.
const Room3D = lazy(() => import('../components/Room3D'))

export default function Editor() {
  const { roomId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const toast = useToast()

  const [room, setRoom] = useState(null)
  const [items, setItems] = useState([])
  const [rationale, setRationale] = useState('')
  const [source, setSource] = useState('manual')
  const [selectedId, setSelectedId] = useState(null)

  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [saving, setSaving] = useState(false)
  const [aiError, setAiError] = useState('')
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [view, setView] = useState('2d') // '2d' | '3d'

  const prevSnapshot = useRef(null) // for "revert" after regenerate
  const didAutoGen = useRef(false)

  // ---- Load room + latest layout ----
  useEffect(() => {
    let active = true
    ;(async () => {
      setLoading(true)
      const { data: r, error } = await supabase.from('rooms').select('*').eq('id', roomId).single()
      if (!active) return
      if (error || !r) {
        toast.error('Room not found.')
        navigate('/dashboard')
        return
      }
      setRoom(r)
      const { data: layouts } = await supabase
        .from('layouts')
        .select('*')
        .eq('room_id', roomId)
        .order('created_at', { ascending: false })
        .limit(1)
      const latest = layouts?.[0]
      if (latest) {
        setItems(latest.furniture_items || [])
        setSource(latest.source || 'manual')
        setRationale(latest.rationale || '')
      }
      setLoading(false)
    })()
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId])

  const runGenerate = useCallback(
    async (roomArg) => {
      const r = roomArg || room
      if (!r) return
      setGenerating(true)
      setAiError('')
      prevSnapshot.current = { items, rationale, source } // enable revert
      try {
        const catalog = getCatalog(r.room_type)
        const res = await generateLayout(r, catalog)
        const normalized = normalizeAiItems(res.items, r)
        setItems(normalized)
        setRationale(res.rationale || '')
        setSource('ai_generated')
        setSelectedId(null)
        toast.success('AI layout generated!')
      } catch (err) {
        setAiError(err?.message || 'AI generation failed.')
        toast.error('AI generation failed.')
      } finally {
        setGenerating(false)
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [room, items, rationale, source]
  )

  // ---- Auto-generate if arrived from "Generate AI Layout" ----
  useEffect(() => {
    if (room && location.state?.autoGenerate && !didAutoGen.current) {
      didAutoGen.current = true
      runGenerate(room)
      // clear the state so refresh doesn't re-trigger
      navigate(location.pathname, { replace: true, state: {} })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room])

  function revert() {
    if (!prevSnapshot.current) return
    setItems(prevSnapshot.current.items)
    setRationale(prevSnapshot.current.rationale)
    setSource(prevSnapshot.current.source)
    prevSnapshot.current = null
    toast.info('Reverted to previous layout.')
  }

  function addFromCatalog(cat) {
    // Drop new items near the top-left so they're easy to grab.
    const next = itemFromCatalog(cat, 1, 1, room)
    setItems((prev) => [...prev, next])
    setSelectedId(next.id)
    setSource((s) => (s === 'ai_generated' ? 'manual' : s))
    setPaletteOpen(false)
  }

  async function saveLayout() {
    setSaving(true)
    const { error } = await supabase.from('layouts').insert({
      room_id: roomId,
      furniture_items: items,
      source,
      rationale,
    })
    if (!error) await supabase.from('rooms').update({ updated_at: new Date().toISOString() }).eq('id', roomId)
    setSaving(false)
    if (error) return toast.error('Save failed.')
    toast.success('Layout saved!')
  }

  if (loading || !room) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-brand-600">
        <Spinner className="h-8 w-8" label="Loading editor…" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-3 py-5 sm:px-6">
      {/* header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <Link to="/dashboard" className="text-sm text-slate-400 hover:text-slate-100">← Dashboard</Link>
          <h1 className="truncate text-xl font-bold text-ink sm:text-2xl">{room.name}</h1>
          <p className="text-xs text-slate-400">
            {roomTypeLabel(room.room_type)} · {room.length}×{room.width} {room.unit} · {room.style_preference}
            <span className="ml-2 rounded-full bg-slate-800 px-2 py-0.5 capitalize text-slate-300">
              {source.replace('_', ' ')}
            </span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to={`/rooms/${roomId}/studio`} className="btn-secondary">🖼️ <span className="hidden sm:inline">Photo Studio</span></Link>
          <Link to={`/rooms/${roomId}/scan`} className="btn-secondary">📷 <span className="hidden sm:inline">Scan Room</span></Link>
          <button onClick={() => runGenerate()} disabled={generating} className="btn-secondary">
            {generating ? <Spinner /> : '✨'} <span className="hidden sm:inline">Regenerate with AI</span>
          </button>
          {prevSnapshot.current && (
            <button onClick={revert} className="btn-ghost">Revert</button>
          )}
          <button onClick={saveLayout} disabled={saving} className="btn-primary">
            {saving ? <Spinner label="Saving…" /> : 'Save Layout'}
          </button>
        </div>
      </div>

      {aiError && (
        <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          <span>{aiError}</span>
          <button onClick={() => runGenerate()} className="btn-danger !py-1.5 text-xs">Retry</button>
        </div>
      )}

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_300px]">
        {/* canvas */}
        <div className="card p-3 sm:p-5">
          {/* view switch */}
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="inline-flex rounded-xl border border-slate-700 bg-slate-800/60 p-0.5">
              <button
                onClick={() => setView('2d')}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${view === '2d' ? 'bg-brand-600 text-white shadow' : 'text-slate-300 hover:text-ink'}`}
              >
                📐 2D Plan
              </button>
              <button
                onClick={() => setView('3d')}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${view === '3d' ? 'bg-brand-600 text-white shadow' : 'text-slate-300 hover:text-ink'}`}
              >
                🧊 3D View
              </button>
            </div>
            {view === '3d' && (
              <span className="text-xs text-brand-300">See it in your space</span>
            )}
          </div>

          {generating ? (
            <div className="flex min-h-[300px] items-center justify-center text-brand-600">
              <Spinner className="h-7 w-7" label="Designing your layout…" />
            </div>
          ) : view === '3d' ? (
            <Suspense
              fallback={
                <div className="flex min-h-[300px] items-center justify-center text-brand-600">
                  <Spinner className="h-7 w-7" label="Loading 3D view…" />
                </div>
              }
            >
              <Room3D room={room} items={items} />
            </Suspense>
          ) : (
            <FloorPlan
              room={room}
              items={items}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onChange={(updater) => setItems(updater)}
            />
          )}

          {/* mobile add button */}
          {view === '2d' && (
            <button
              onClick={() => setPaletteOpen(true)}
              className="btn-secondary mt-4 w-full lg:hidden"
            >
              + Add furniture
            </button>
          )}

          {rationale && (
            <div className="mt-4 rounded-xl border border-brand-500/20 bg-brand-500/10 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-brand-300">AI rationale</p>
              <p className="mt-1 text-sm text-slate-200">{rationale}</p>
            </div>
          )}
        </div>

        {/* palette (desktop sidebar) */}
        <aside className="hidden lg:block">
          <div className="card sticky top-20 p-4">
            <FurniturePalette roomType={room.room_type} onAdd={addFromCatalog} />
            <p className="mt-4 border-t border-slate-800 pt-3 text-xs text-slate-500">
              {items.length} item{items.length !== 1 ? 's' : ''} placed. Select an item to rotate or delete it.
            </p>
          </div>
        </aside>
      </div>

      {/* palette (mobile bottom sheet) */}
      {paletteOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setPaletteOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 max-h-[70vh] overflow-y-auto rounded-t-2xl border-t border-slate-700 bg-slate-900 p-4 shadow-2xl animate-fade-in">
            <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-slate-700" />
            <FurniturePalette roomType={room.room_type} onAdd={addFromCatalog} />
          </div>
        </div>
      )}
    </div>
  )
}
