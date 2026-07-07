import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ROOM_PHOTOS, FURNITURE_STICKERS, svgToDataUrl, stickerById } from '../config/photoStudioAssets'
import { uid } from '../lib/layoutUtils'

// Pre-encode sticker + photo data URLs once.
const STICKER_URLS = Object.fromEntries(FURNITURE_STICKERS.map((s) => [s.id, svgToDataUrl(s.svg)]))
const PHOTO_URLS = Object.fromEntries(ROOM_PHOTOS.map((p) => [p.id, svgToDataUrl(p.svg)]))

// A placed piece stores position/size as PERCENTAGES of the canvas so the
// design stays correct at any screen size.
function makePlaced(sticker, xPct, yPct, z) {
  const wPct = (sticker.baseW / 1200) * 100
  return { id: uid(), stickerId: sticker.id, xPct, yPct, wPct, rot: 0, flip: 1, z }
}

export default function PhotoStudio({ storageKey, initialPhotoId, onSave }) {
  const canvasRef = useRef(null)
  const drag = useRef(null)

  const [photo, setPhoto] = useState(null) // { id, url, label } or custom
  const [placed, setPlaced] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [zTop, setZTop] = useState(1)

  // Load any saved design for this room.
  useEffect(() => {
    if (!storageKey) return
    try {
      const raw = localStorage.getItem(storageKey)
      if (raw) {
        const data = JSON.parse(raw)
        if (data.photo) setPhoto(data.photo)
        if (Array.isArray(data.placed)) {
          setPlaced(data.placed)
          setZTop(Math.max(1, ...data.placed.map((p) => p.z || 1)) + 1)
        }
        return
      }
    } catch {
      /* ignore corrupt storage */
    }
    // No saved design → preselect a photo matching the room type.
    const match = ROOM_PHOTOS.find((p) => p.room_type === initialPhotoId) || ROOM_PHOTOS[0]
    setPhoto({ id: match.id, url: PHOTO_URLS[match.id], label: match.label })
  }, [storageKey, initialPhotoId])

  function selectPhoto(p) {
    setPhoto({ id: p.id, url: PHOTO_URLS[p.id], label: p.label })
  }

  function uploadPhoto(e) {
    const f = e.target.files?.[0]
    if (!f) return
    const reader = new FileReader()
    reader.onload = () => setPhoto({ id: 'custom', url: reader.result, label: 'Your photo' })
    reader.readAsDataURL(f)
  }

  function addSticker(sticker) {
    const z = zTop
    setZTop((v) => v + 1)
    const p = makePlaced(sticker, 50, 62, z)
    setPlaced((prev) => [...prev, p])
    setSelectedId(p.id)
  }

  function update(id, patch) {
    setPlaced((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)))
  }

  function removeSelected() {
    setPlaced((prev) => prev.filter((p) => p.id !== selectedId))
    setSelectedId(null)
  }

  function bringToFront() {
    const z = zTop
    setZTop((v) => v + 1)
    update(selectedId, { z })
  }
  function sendToBack() {
    setPlaced((prev) => {
      const minZ = Math.min(...prev.map((p) => p.z || 1)) - 1
      return prev.map((p) => (p.id === selectedId ? { ...p, z: minZ } : p))
    })
  }

  // ---- pointer drag to move ----
  function onPointerDown(e, item) {
    e.stopPropagation()
    setSelectedId(item.id)
    const rect = canvasRef.current.getBoundingClientRect()
    drag.current = {
      id: item.id,
      rect,
      startX: e.clientX,
      startY: e.clientY,
      startXPct: item.xPct,
      startYPct: item.yPct,
    }
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }
  function onPointerMove(e) {
    const d = drag.current
    if (!d) return
    const dxPct = ((e.clientX - d.startX) / d.rect.width) * 100
    const dyPct = ((e.clientY - d.startY) / d.rect.height) * 100
    update(d.id, {
      xPct: Math.max(0, Math.min(100, d.startXPct + dxPct)),
      yPct: Math.max(0, Math.min(100, d.startYPct + dyPct)),
    })
  }
  function onPointerUp() {
    drag.current = null
  }

  function handleSave() {
    if (!storageKey) return
    localStorage.setItem(storageKey, JSON.stringify({ photo, placed }))
    onSave?.({ photo, placed })
  }

  const selected = placed.find((p) => p.id === selectedId)

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_260px]">
      {/* ---- canvas ---- */}
      <div>
        {/* photo picker strip */}
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {ROOM_PHOTOS.map((p) => (
            <button
              key={p.id}
              onClick={() => selectPhoto(p)}
              className={`overflow-hidden rounded-lg border transition ${
                photo?.id === p.id ? 'border-brand-500 ring-2 ring-brand-500/40' : 'border-slate-700 hover:border-slate-500'
              }`}
              title={p.label}
            >
              <img src={PHOTO_URLS[p.id]} alt={p.label} className="h-12 w-20 object-cover" />
            </button>
          ))}
          <label className="btn-secondary cursor-pointer !py-1.5 text-xs">
            📁 Upload
            <input type="file" accept="image/*" className="hidden" onChange={uploadPhoto} />
          </label>
        </div>

        <div
          ref={canvasRef}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerUp}
          onClick={() => setSelectedId(null)}
          className="relative aspect-[3/2] w-full select-none overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl"
          style={{ touchAction: 'none' }}
        >
          {photo ? (
            <img src={photo.url} alt={photo.label} draggable={false} className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <div className="grid h-full place-items-center text-slate-400">Pick a room above to start</div>
          )}

          {placed
            .slice()
            .sort((a, b) => (a.z || 0) - (b.z || 0))
            .map((item) => {
              const st = stickerById(item.stickerId)
              const isSel = item.id === selectedId
              return (
                <div
                  key={item.id}
                  onPointerDown={(e) => onPointerDown(e, item)}
                  onClick={(e) => e.stopPropagation()}
                  className={`absolute cursor-grab active:cursor-grabbing ${isSel ? 'z-50' : ''}`}
                  style={{
                    left: `${item.xPct}%`,
                    top: `${item.yPct}%`,
                    width: `${item.wPct}%`,
                    transform: `translate(-50%, -85%) rotate(${item.rot}deg) scaleX(${item.flip})`,
                    filter: isSel ? 'drop-shadow(0 0 0 rgba(0,0,0,0))' : 'none',
                  }}
                >
                  <img src={STICKER_URLS[item.stickerId]} alt={st?.label} draggable={false} className="w-full" />
                  {isSel && (
                    <span className="pointer-events-none absolute inset-0 rounded-lg ring-2 ring-brand-400/80" />
                  )}
                </div>
              )
            })}

          {/* floating toolbar for the selected piece */}
          <AnimatePresence>
            {selected && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                className="absolute bottom-3 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-1 rounded-xl bg-slate-900/85 p-1.5 text-slate-100 shadow-xl backdrop-blur"
              >
                <ToolBtn label="Smaller" onClick={() => update(selected.id, { wPct: Math.max(4, selected.wPct - 2) })}>➖</ToolBtn>
                <ToolBtn label="Bigger" onClick={() => update(selected.id, { wPct: Math.min(90, selected.wPct + 2) })}>➕</ToolBtn>
                <ToolBtn label="Rotate left" onClick={() => update(selected.id, { rot: selected.rot - 15 })}>↺</ToolBtn>
                <ToolBtn label="Rotate right" onClick={() => update(selected.id, { rot: selected.rot + 15 })}>↻</ToolBtn>
                <ToolBtn label="Flip" onClick={() => update(selected.id, { flip: selected.flip * -1 })}>⇄</ToolBtn>
                <ToolBtn label="Bring to front" onClick={bringToFront}>⬆</ToolBtn>
                <ToolBtn label="Send to back" onClick={sendToBack}>⬇</ToolBtn>
                <ToolBtn label="Delete" onClick={removeSelected} danger>🗑</ToolBtn>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="pointer-events-none absolute left-3 top-3 rounded-lg bg-slate-900/70 px-2.5 py-1 text-xs text-slate-300 backdrop-blur">
            Tap a piece on the right, then drag it onto the room
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <p className="text-xs text-slate-400">{placed.length} pieces placed</p>
          <button onClick={handleSave} className="btn-primary !py-2 text-sm">💾 Save design</button>
        </div>
      </div>

      {/* ---- furniture palette ---- */}
      <div className="card h-max p-3">
        <p className="px-1 text-sm font-semibold text-slate-100">Furniture</p>
        <p className="mb-2 px-1 text-xs text-slate-400">Tap to drop onto the room.</p>
        <div className="grid max-h-[60vh] grid-cols-2 gap-2 overflow-y-auto pr-1">
          {FURNITURE_STICKERS.map((s) => (
            <motion.button
              key={s.id}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => addSticker(s)}
              className="flex flex-col items-center gap-1 rounded-xl border border-slate-700 bg-slate-800/60 p-2 transition hover:border-brand-500"
            >
              <img src={STICKER_URLS[s.id]} alt={s.label} className="h-12 w-12 object-contain" />
              <span className="text-[11px] font-medium text-slate-200">{s.label}</span>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  )
}

function ToolBtn({ children, label, onClick, danger }) {
  return (
    <button
      title={label}
      onClick={onClick}
      className={`grid h-8 w-8 place-items-center rounded-lg text-sm transition hover:bg-slate-700 ${
        danger ? 'text-red-300 hover:bg-red-500/20' : 'text-slate-100'
      }`}
    >
      {children}
    </button>
  )
}
