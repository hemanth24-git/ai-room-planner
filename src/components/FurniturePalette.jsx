import { getCatalog, roomTypeLabel } from '../config/furnitureCatalog'
import FurnitureArt from './FurnitureArt'

// Small illustrated preview of a catalog item (top-down art in a square).
function PaletteIcon({ item }) {
  // Fit the real aspect ratio into an 80x80 icon box.
  const max = Math.max(item.defaultWidth, item.defaultHeight)
  const w = (item.defaultWidth / max) * 72
  const h = (item.defaultHeight / max) * 72
  const ox = (80 - w) / 2
  const oy = (80 - h) / 2
  return (
    <svg viewBox="0 0 80 80" className="h-11 w-11 flex-none rounded-lg bg-slate-800 ring-1 ring-slate-700">
      <g transform={`translate(${ox}, ${oy})`}>
        <FurnitureArt type={item.type} w={w} h={h} />
      </g>
    </svg>
  )
}

// Room-type-specific palette. Tap/click an item to add it to the plan.
export default function FurniturePalette({ roomType, onAdd }) {
  const catalog = getCatalog(roomType)

  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-100">{roomTypeLabel(roomType)} furniture</h3>
      <p className="mt-0.5 text-xs text-slate-400">Tap to add, then drag to position.</p>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">
        {catalog.map((c) => (
          <button
            key={c.type}
            onClick={() => onAdd(c)}
            className="flex items-center gap-2.5 rounded-xl border border-slate-700 bg-slate-800/60 p-2 text-left transition hover:border-brand-500 hover:bg-slate-800 active:scale-95"
            style={{ minHeight: 44 }}
          >
            <PaletteIcon item={c} />
            <span className="min-w-0">
              <span className="block truncate text-xs font-medium text-slate-100">{c.label}</span>
              <span className="block text-[10px] text-slate-400">
                {c.defaultWidth}×{c.defaultHeight} · <span className="capitalize">{c.category}</span>
              </span>
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
