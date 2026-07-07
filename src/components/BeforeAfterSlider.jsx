import { useCallback, useEffect, useRef, useState } from 'react'

// Reusable before/after reveal slider. Drag the handle (mouse or touch) to wipe
// between two layers. `before` and `after` are arbitrary React nodes (images,
// SVGs, etc.) that are absolutely stacked and clipped. Fully keyboard accessible.
export default function BeforeAfterSlider({
  before,
  after,
  beforeLabel = 'Before',
  afterLabel = 'After',
  className = '',
  aspect = 'aspect-[4/3]',
}) {
  const [pos, setPos] = useState(50) // percent revealed of the "after" layer
  const containerRef = useRef(null)
  const dragging = useRef(false)

  const setFromClientX = useCallback((clientX) => {
    const el = containerRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const pct = ((clientX - rect.left) / rect.width) * 100
    setPos(Math.max(0, Math.min(100, pct)))
  }, [])

  useEffect(() => {
    const onMove = (e) => {
      if (!dragging.current) return
      const clientX = e.touches ? e.touches[0].clientX : e.clientX
      setFromClientX(clientX)
    }
    const onUp = () => {
      dragging.current = false
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('touchmove', onMove, { passive: false })
    window.addEventListener('mouseup', onUp)
    window.addEventListener('touchend', onUp)
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('touchmove', onMove)
      window.removeEventListener('mouseup', onUp)
      window.removeEventListener('touchend', onUp)
    }
  }, [setFromClientX])

  const startDrag = (e) => {
    dragging.current = true
    const clientX = e.touches ? e.touches[0].clientX : e.clientX
    setFromClientX(clientX)
  }

  const onKeyDown = (e) => {
    if (e.key === 'ArrowLeft') setPos((p) => Math.max(0, p - 4))
    if (e.key === 'ArrowRight') setPos((p) => Math.min(100, p + 4))
  }

  return (
    <div
      ref={containerRef}
      className={`no-select relative w-full overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 ${aspect} ${className}`}
      onMouseDown={startDrag}
      onTouchStart={startDrag}
    >
      {/* AFTER layer (full) */}
      <div className="absolute inset-0">{after}</div>
      <span className="absolute right-3 top-3 z-10 rounded-full bg-brand-500/90 px-2.5 py-1 text-[11px] font-semibold text-white shadow">
        {afterLabel}
      </span>

      {/* BEFORE layer, clipped to the left of the handle */}
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        {before}
        <span className="absolute left-3 top-3 rounded-full bg-slate-900/80 px-2.5 py-1 text-[11px] font-semibold text-slate-200 shadow">
          {beforeLabel}
        </span>
      </div>

      {/* Handle */}
      <div className="absolute inset-y-0 z-20 flex items-center" style={{ left: `calc(${pos}% - 1px)` }}>
        <div className="h-full w-0.5 bg-white/80 shadow-[0_0_12px_rgba(255,255,255,0.6)]" />
        <button
          type="button"
          aria-label="Drag to compare before and after"
          onKeyDown={onKeyDown}
          className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize items-center justify-center rounded-full border border-white/70 bg-white/90 text-slate-800 shadow-xl backdrop-blur focus:outline-none focus:ring-2 focus:ring-brand-400"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 7l-5 5 5 5M15 7l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  )
}
