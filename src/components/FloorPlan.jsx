import { useLayoutEffect, useRef, useState } from 'react'
import { clampToRoom, footprint } from '../lib/layoutUtils'
import FurnitureArt from './FurnitureArt'

// Interactive, true-to-scale SVG floor plan.
// Pointer events give us unified mouse + touch drag support.
export default function FloorPlan({
  room,
  items,
  selectedId,
  onSelect,
  onChange, // (updaterFn) => void  -- receives prev items array
  snap = 0.5,
}) {
  const L = Number(room.length) || 10
  const W = Number(room.width) || 10
  const wrapRef = useRef(null)
  const svgRef = useRef(null)
  const [scale, setScale] = useState(40) // px per unit
  const drag = useRef(null)

  // Fit the room width to the container.
  useLayoutEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const update = () => {
      const w = el.clientWidth
      setScale(Math.max(12, w / L))
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [L])

  const pxW = L * scale
  const pxH = W * scale

  function snapVal(v) {
    if (!snap) return v
    return Math.round(v / snap) * snap
  }

  // Convert a pointer event to room-unit coordinates within the SVG.
  function toUnits(e) {
    const rect = svgRef.current.getBoundingClientRect()
    const x = (e.clientX - rect.left) / scale
    const y = (e.clientY - rect.top) / scale
    return { x, y }
  }

  function onPointerDownItem(e, item) {
    e.stopPropagation()
    onSelect(item.id)
    const p = toUnits(e)
    drag.current = { id: item.id, offsetX: p.x - item.x, offsetY: p.y - item.y }
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }

  function onPointerMove(e) {
    if (!drag.current) return
    const p = toUnits(e)
    const { id, offsetX, offsetY } = drag.current
    onChange((prev) =>
      prev.map((it) => {
        if (it.id !== id) return it
        const moved = { ...it, x: snapVal(p.x - offsetX), y: snapVal(p.y - offsetY) }
        return clampToRoom(moved, L, W)
      })
    )
  }

  function onPointerUp(e) {
    if (drag.current) {
      e.currentTarget.releasePointerCapture?.(e.pointerId)
      drag.current = null
    }
  }

  function rotate(item) {
    onChange((prev) =>
      prev.map((it) =>
        it.id === item.id ? clampToRoom({ ...it, rotation: ((it.rotation || 0) + 90) % 360 }, L, W) : it
      )
    )
  }

  function remove(item) {
    onChange((prev) => prev.filter((it) => it.id !== item.id))
    if (selectedId === item.id) onSelect(null)
  }

  // Scale reference bar: 1 unit tick marks along the top.
  const ticks = []
  for (let i = 0; i <= Math.floor(L); i++) ticks.push(i)

  return (
    <div ref={wrapRef} className="w-full">
      <svg
        ref={svgRef}
        width={pxW}
        height={pxH}
        viewBox={`0 0 ${pxW} ${pxH}`}
        className="no-select mx-auto block max-w-full touch-none rounded-lg bg-white shadow-inner"
        style={{ border: '2px solid #94a3b8' }}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
        onPointerDown={() => onSelect(null)}
      >
        {/* grid */}
        <defs>
          <pattern id="grid" width={scale} height={scale} patternUnits="userSpaceOnUse">
            <path d={`M ${scale} 0 L 0 0 0 ${scale}`} fill="none" stroke="#eef2f7" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width={pxW} height={pxH} fill="url(#grid)" />

        {/* furniture */}
        {items.map((it) => {
          const isSel = it.id === selectedId
          const w = it.width * scale
          const h = it.height * scale
          const cx = it.x * scale + w / 2
          const cy = it.y * scale + h / 2
          const bx = it.x * scale
          const by = it.y * scale
          return (
            <g key={it.id} transform={`rotate(${it.rotation || 0}, ${cx}, ${cy})`} style={{ cursor: 'grab' }}>
              {/* hit area + subtle base */}
              <rect
                x={bx}
                y={by}
                width={w}
                height={h}
                rx="5"
                fill={it.color ? `${it.color}55` : '#b6ceab55'}
                stroke={isSel ? '#3c5f34' : '#94a3b8'}
                strokeWidth={isSel ? 2.5 : 1.25}
                onPointerDown={(e) => onPointerDownItem(e, it)}
              />
              {/* illustrated art */}
              <g transform={`translate(${bx}, ${by})`}>
                <FurnitureArt type={it.type} w={w} h={h} />
              </g>
              {/* caption label */}
              <g transform={`translate(${cx}, ${by + h + 2})`} pointerEvents="none">
                <rect
                  x={-(it.label.length * 3.2 + 6)}
                  y={-1}
                  width={it.label.length * 6.4 + 12}
                  height={15}
                  rx="7"
                  fill="#0f172a"
                  opacity="0.72"
                />
                <text x="0" y="10" textAnchor="middle" fontSize="10" fill="#e2e8f0" fontWeight="600">
                  {it.label}
                </text>
              </g>
            </g>
          )
        })}

        {/* selection controls (drawn un-rotated, at item's screen box) */}
        {items
          .filter((it) => it.id === selectedId)
          .map((it) => {
            const { w: fw, h: fh } = footprint(it)
            const bx = it.x * scale
            const by = it.y * scale
            const bw = fw * scale
            const bh = fh * scale
            return (
              <g key={`ctl-${it.id}`}>
                {/* rotate */}
                <g
                  transform={`translate(${bx + bw - 14}, ${by - 14})`}
                  onPointerDown={(e) => {
                    e.stopPropagation()
                    rotate(it)
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  <circle r="13" fill="#3c5f34" />
                  <path d="M -5 -2 A 5 5 0 1 1 -5 3" fill="none" stroke="#fff" strokeWidth="1.8" />
                  <path d="M -5 -5 L -5 -1 L -2 -2 Z" fill="#fff" />
                </g>
                {/* delete */}
                <g
                  transform={`translate(${bx - 14}, ${by - 14})`}
                  onPointerDown={(e) => {
                    e.stopPropagation()
                    remove(it)
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  <circle r="13" fill="#dc2626" />
                  <path d="M -4 -4 L 4 4 M 4 -4 L -4 4" stroke="#fff" strokeWidth="2" />
                </g>
              </g>
            )
          })}
      </svg>

      {/* scale reference */}
      <div className="mx-auto mt-2 flex max-w-full items-center justify-center gap-2 text-xs text-slate-500">
        <span
          className="inline-block h-2 border-l border-r border-slate-400"
          style={{ width: `${scale}px`, borderBottom: '1px solid #94a3b8' }}
        />
        <span>1 {room.unit} · Room {L}×{W} {room.unit}</span>
      </div>
    </div>
  )
}
