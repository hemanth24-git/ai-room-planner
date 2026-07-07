import { footprint } from '../lib/layoutUtils'
import FurnitureArt from './FurnitureArt'

// Read-only scaled preview of a layout, used for dashboard thumbnails.
export default function MiniFloorPlan({ room, items = [], className = '' }) {
  const L = Number(room.length) || 10
  const W = Number(room.width) || 10
  const pad = 4
  const vbW = 200
  const scale = (vbW - pad * 2) / L
  const vbH = W * scale + pad * 2

  return (
    <svg viewBox={`0 0 ${vbW} ${vbH}`} className={className} preserveAspectRatio="xMidYMid meet">
      <rect x={pad} y={pad} width={vbW - pad * 2} height={vbH - pad * 2} rx="4" fill="#f1f5f9" stroke="#334155" />
      {items.map((it) => {
        const { w: fw, h: fh } = footprint(it)
        const w = it.width * scale
        const h = it.height * scale
        const cx = pad + it.x * scale + w / 2
        const cy = pad + it.y * scale + h / 2
        return (
          <g key={it.id} transform={`rotate(${it.rotation || 0}, ${cx}, ${cy})`}>
            <g transform={`translate(${pad + it.x * scale}, ${pad + it.y * scale})`}>
              <FurnitureArt type={it.type} w={Math.max(3, w)} h={Math.max(3, h)} />
            </g>
          </g>
        )
      })}
      {items.length === 0 && (
        <text x={vbW / 2} y={vbH / 2} textAnchor="middle" fontSize="11" fill="#94a3b8">
          Empty layout
        </text>
      )}
    </svg>
  )
}
