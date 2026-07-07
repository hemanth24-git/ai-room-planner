import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useToast } from '../context/ToastContext'
import { redesignRoomPhoto } from '../lib/aiApi'
import { ROOM_TYPES } from '../config/furnitureCatalog'
import Spinner from '../components/Spinner'
import BeforeAfterSlider from '../components/BeforeAfterSlider'

// ---------------------------------------------------------------------------
// Preference option sets (from the product spec)
// ---------------------------------------------------------------------------
const STYLES = ['Modern', 'Minimalist', 'Scandinavian', 'Industrial', 'Luxury', 'Bohemian', 'Japanese', 'Traditional', 'Contemporary', 'Rustic', 'Mediterranean', 'Farmhouse', 'Classic', 'Vintage']
const PALETTES = ['White', 'Black', 'Warm', 'Cool', 'Earthy', 'Neutral', 'Pastel', 'Dark']
const FURNITURE = ['Minimal', 'Luxury', 'Budget', 'Premium', 'Wood', 'Metal', 'Glass', 'Mixed']
const BUDGETS = ['Low', 'Medium', 'High', 'Luxury']

const PROGRESS_STEPS = ['Uploading', 'Analyzing the room', 'Planning the redesign', 'Composing the brief', 'Almost done']

// ---------------------------------------------------------------------------
// Helpers (shared style with Scan.jsx)
// ---------------------------------------------------------------------------
function splitDataUrl(dataUrl) {
  const [meta, data] = dataUrl.split(',')
  const mediaType = meta.match(/data:(.*?);/)?.[1] || 'image/jpeg'
  return { mediaType, data }
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

const MAX_BYTES = 12 * 1024 * 1024 // 12MB
const ACCEPTED = ['image/png', 'image/jpeg', 'image/webp']

// A little pill selector
function PillGroup({ label, options, value, onChange }) {
  return (
    <div>
      <p className="label">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const active = value === opt
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onChange(active ? '' : opt)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'bg-brand-600 text-white shadow shadow-brand-900/40'
                  : 'bg-slate-800 text-slate-300 ring-1 ring-inset ring-slate-700 hover:bg-slate-700'
              }`}
            >
              {opt}
            </button>
          )
        })}
      </div>
    </div>
  )
}

// The "after" mood board rendered from the AI brief
function DesignBoard({ brief }) {
  const palette = brief?.palette || []
  return (
    <div className="flex h-full w-full flex-col bg-slate-950">
      <div className="flex flex-1">
        {palette.slice(0, 6).map((c, i) => (
          <div key={i} className="flex-1" style={{ background: c.hex }} title={`${c.name} · ${c.hex}`} />
        ))}
        {palette.length === 0 && <div className="flex-1 bg-gradient-to-br from-brand-500 to-ember-500" />}
      </div>
      <div className="bg-slate-950/90 p-4 backdrop-blur">
        <p className="text-xs font-semibold uppercase tracking-widest text-brand-300">{brief?.style || 'Redesign'}</p>
        <p className="mt-1 line-clamp-3 text-sm text-slate-200">{brief?.summary}</p>
      </div>
    </div>
  )
}

export default function Redesign() {
  const toast = useToast()

  const [preview, setPreview] = useState(null)
  const [prefs, setPrefs] = useState({ roomType: '', style: 'Modern', palette: 'Neutral', furniture: 'Mixed', budget: 'Medium', extra: '' })
  const [dragOver, setDragOver] = useState(false)
  const [loading, setLoading] = useState(false)
  const [stepIdx, setStepIdx] = useState(0)
  const [brief, setBrief] = useState(null)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const stepTimer = useRef(null)

  useEffect(() => () => clearInterval(stepTimer.current), [])

  function setPref(key, val) {
    setPrefs((p) => ({ ...p, [key]: val }))
  }

  async function acceptFile(f) {
    if (!f) return
    if (!ACCEPTED.includes(f.type)) {
      toast.error('Please use a PNG, JPEG or WEBP image.')
      return
    }
    if (f.size > MAX_BYTES) {
      toast.error('Image is too large (max 12MB).')
      return
    }
    setBrief(null)
    setError('')
    setPreview(await fileToDataUrl(f))
  }

  function onDrop(e) {
    e.preventDefault()
    setDragOver(false)
    acceptFile(e.dataTransfer.files?.[0])
  }

  async function generate() {
    if (!preview) return
    setLoading(true)
    setError('')
    setBrief(null)
    setStepIdx(0)
    // animate through the progress steps while we wait
    stepTimer.current = setInterval(() => {
      setStepIdx((i) => Math.min(i + 1, PROGRESS_STEPS.length - 1))
    }, 1400)
    try {
      const { mediaType, data } = splitDataUrl(preview)
      const result = await redesignRoomPhoto({ imageBase64: data, mediaType, prefs })
      setBrief(result)
      toast.success('Redesign brief ready!')
    } catch (err) {
      setError(err?.message || 'Redesign failed.')
      toast.error('Redesign failed.')
    } finally {
      clearInterval(stepTimer.current)
      setLoading(false)
    }
  }

  function copyPrompt() {
    if (!brief?.enhanced_prompt) return
    navigator.clipboard?.writeText(brief.enhanced_prompt)
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
      <Link to="/dashboard" className="text-sm text-slate-400 hover:text-slate-100">← Back to dashboard</Link>
      <div className="mt-1 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">Redesign a real room</h1>
          <p className="text-sm text-slate-400">Upload a photo, pick your look, and get an AI design brief with a color board.</p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-3 py-1 text-xs font-semibold text-brand-300">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-400" /> Powered by Claude Vision
        </span>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* ------------------------------------------------ LEFT: input & prefs */}
        <div className="space-y-5">
          {/* Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault()
              setDragOver(true)
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
            className={`card flex flex-col items-center justify-center overflow-hidden p-4 text-center transition ${
              dragOver ? 'border-brand-500 ring-2 ring-brand-500/40' : ''
            }`}
          >
            {preview ? (
              <img src={preview} alt="Room to redesign" className="max-h-64 w-full rounded-xl object-cover" />
            ) : (
              <div className="py-10">
                <div className="text-3xl">🖼️</div>
                <p className="mt-2 text-sm font-semibold text-slate-100">Drag & drop a room photo</p>
                <p className="text-xs text-slate-400">PNG, JPEG or WEBP · up to 12MB</p>
              </div>
            )}
            <label className="btn-secondary mt-4 w-full cursor-pointer">
              {preview ? 'Choose a different photo' : 'Browse files'}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => acceptFile(e.target.files?.[0])}
              />
            </label>
          </div>

          {/* Preferences */}
          <div className="card space-y-4 p-5">
            <div>
              <p className="label">Room type</p>
              <select className="input" value={prefs.roomType} onChange={(e) => setPref('roomType', e.target.value)}>
                <option value="">Let AI detect it</option>
                {ROOM_TYPES.map((r) => (
                  <option key={r.value} value={r.label}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>
            <PillGroup label="Design style" options={STYLES} value={prefs.style} onChange={(v) => setPref('style', v)} />
            <PillGroup label="Color palette" options={PALETTES} value={prefs.palette} onChange={(v) => setPref('palette', v)} />
            <PillGroup label="Furniture preference" options={FURNITURE} value={prefs.furniture} onChange={(v) => setPref('furniture', v)} />
            <PillGroup label="Budget" options={BUDGETS} value={prefs.budget} onChange={(v) => setPref('budget', v)} />
            <div>
              <p className="label">Additional requirements</p>
              <textarea
                className="input min-h-[80px]"
                placeholder="e.g. more natural lighting with indoor plants and wooden furniture."
                value={prefs.extra}
                onChange={(e) => setPref('extra', e.target.value)}
              />
            </div>
          </div>

          <button onClick={generate} disabled={!preview || loading} className="btn-primary w-full text-base">
            {loading ? <Spinner label={PROGRESS_STEPS[stepIdx] + '…'} /> : '✨ Generate redesign'}
          </button>

          {error && (
            <div className="flex items-center justify-between gap-3 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              <span>{error}</span>
              <button onClick={generate} className="btn-danger !py-1.5 text-xs">Retry</button>
            </div>
          )}
        </div>

        {/* --------------------------------------------------- RIGHT: the result */}
        <div className="space-y-5">
          <AnimatePresence mode="wait">
            {loading && (
              <motion.div
                key="progress"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="card p-5"
              >
                <p className="text-sm font-semibold text-slate-100">Working on your redesign…</p>
                <ul className="mt-4 space-y-2">
                  {PROGRESS_STEPS.map((s, i) => (
                    <li key={s} className="flex items-center gap-3 text-sm">
                      <span
                        className={`grid h-5 w-5 place-items-center rounded-full text-[10px] ${
                          i < stepIdx ? 'bg-brand-600 text-white' : i === stepIdx ? 'bg-brand-500/30 text-brand-200' : 'bg-slate-800 text-slate-500'
                        }`}
                      >
                        {i < stepIdx ? '✓' : i + 1}
                      </span>
                      <span className={i <= stepIdx ? 'text-slate-100' : 'text-slate-500'}>{s}</span>
                      {i === stepIdx && <Spinner className="h-3.5 w-3.5" />}
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}

            {!loading && brief && (
              <motion.div
                key="brief"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-5"
              >
                {/* Before / After */}
                <BeforeAfterSlider
                  beforeLabel="Your room"
                  afterLabel={brief.style || 'Redesigned'}
                  aspect="aspect-[4/3]"
                  before={<img src={preview} alt="Original room" className="h-full w-full object-cover" />}
                  after={<DesignBoard brief={brief} />}
                />

                <div className="card p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-brand-500/15 px-3 py-1 text-xs font-semibold text-brand-300">
                      {brief.detected_room_type || 'Room'} · {brief.style}
                    </span>
                  </div>
                  {brief.summary && <p className="mt-3 text-sm text-slate-200">{brief.summary}</p>}

                  {/* palette swatches */}
                  {brief.palette?.length > 0 && (
                    <div className="mt-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Palette</p>
                      <div className="mt-2 flex flex-wrap gap-3">
                        {brief.palette.map((c, i) => (
                          <div key={i} className="flex items-center gap-2">
                            <span className="h-8 w-8 rounded-lg ring-1 ring-white/10" style={{ background: c.hex }} />
                            <div className="text-xs">
                              <p className="font-semibold text-slate-100">{c.name}</p>
                              <p className="text-slate-400">{c.hex} · {c.use}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* key changes */}
                {brief.key_changes?.length > 0 && (
                  <div className="card p-5">
                    <h2 className="text-sm font-semibold text-slate-100">Key changes</h2>
                    <ul className="mt-3 space-y-3">
                      {brief.key_changes.map((c, i) => (
                        <li key={i} className="flex gap-3">
                          <span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">{i + 1}</span>
                          <div>
                            <p className="text-sm font-semibold text-ink">{c.title}</p>
                            <p className="text-sm text-slate-300">{c.detail}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* furniture */}
                {brief.furniture?.length > 0 && (
                  <div className="card p-5">
                    <h2 className="text-sm font-semibold text-slate-100">Furniture recommendations</h2>
                    <ul className="mt-3 space-y-2">
                      {brief.furniture.map((f, i) => (
                        <li key={i} className="flex items-start justify-between gap-3 border-b border-slate-800 pb-2 last:border-0">
                          <div>
                            <p className="text-sm font-semibold text-ink">{f.item}</p>
                            <p className="text-xs text-slate-400">{f.detail}</p>
                          </div>
                          {f.est_cost && <span className="whitespace-nowrap text-xs font-semibold text-brand-300">{f.est_cost}</span>}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* lighting + decor */}
                {(brief.lighting?.length > 0 || brief.decor?.length > 0) && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {brief.lighting?.length > 0 && (
                      <div className="card p-5">
                        <h2 className="text-sm font-semibold text-slate-100">💡 Lighting</h2>
                        <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-slate-300">
                          {brief.lighting.map((l, i) => <li key={i}>{l}</li>)}
                        </ul>
                      </div>
                    )}
                    {brief.decor?.length > 0 && (
                      <div className="card p-5">
                        <h2 className="text-sm font-semibold text-slate-100">🪴 Decor</h2>
                        <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-slate-300">
                          {brief.decor.map((d, i) => <li key={i}>{d}</li>)}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {/* enhanced prompt + future image-model hook */}
                {brief.enhanced_prompt && (
                  <div className="card p-5">
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-semibold text-slate-100">Image-model prompt</h2>
                      <button onClick={copyPrompt} className="btn-ghost !py-1.5 text-xs">{copied ? 'Copied ✓' : 'Copy'}</button>
                    </div>
                    <p className="mt-2 rounded-lg bg-slate-950/60 p-3 text-xs leading-relaxed text-slate-300">{brief.enhanced_prompt}</p>
                  </div>
                )}
              </motion.div>
            )}

            {!loading && !brief && (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="card flex min-h-[300px] flex-col items-center justify-center p-8 text-center text-slate-400"
              >
                <div className="text-4xl">✨</div>
                <p className="mt-3 text-sm font-semibold text-slate-200">Your redesign will appear here</p>
                <p className="mt-1 text-xs">Upload a photo, choose your style, then hit Generate.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
