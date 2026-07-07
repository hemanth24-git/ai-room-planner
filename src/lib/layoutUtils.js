import { findCatalogItem } from '../config/furnitureCatalog'

export function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)
}

export function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v))
}

// The effective footprint after rotation (90/270 swap width & height).
export function footprint(item) {
  const rot = ((item.rotation || 0) % 360 + 360) % 360
  const swap = rot === 90 || rot === 270
  return {
    w: swap ? item.height : item.width,
    h: swap ? item.width : item.height,
  }
}

// Keep an item's rotated footprint inside the room bounds.
export function clampToRoom(item, roomLength, roomWidth) {
  const { w, h } = footprint(item)
  return {
    ...item,
    x: clamp(item.x, 0, Math.max(0, roomLength - w)),
    y: clamp(item.y, 0, Math.max(0, roomWidth - h)),
  }
}

function round1(n) {
  return Math.round(n * 10) / 10
}

// Furniture defaults are tuned for a "normal" ~12-unit room. In much larger
// rooms those pieces look tiny, so we gently scale them up in proportion to the
// room's shorter side (capped so things stay sensible). A 12x12 room -> 1x.
export function roomScale(room) {
  const L = Number(room?.length) || 12
  const W = Number(room?.width) || 12
  const ref = 12
  return clamp(Math.min(L, W) / ref, 1, 3.5)
}

// Turn a catalog entry into a placeable furniture item at a given position.
// Pass `room` so the piece is scaled to feel proportional to the space.
export function itemFromCatalog(cat, x = 0, y = 0, room = null) {
  const s = room ? roomScale(room) : 1
  return {
    id: uid(),
    type: cat.type,
    label: cat.label,
    x,
    y,
    width: round1(cat.defaultWidth * s),
    height: round1(cat.defaultHeight * s),
    rotation: 0,
    color: cat.color,
  }
}

// Sanitize an AI-produced item list against the room + catalog.
export function normalizeAiItems(items, room) {
  if (!Array.isArray(items)) return []
  const L = Number(room.length)
  const W = Number(room.width)
  const s = roomScale(room)
  return items
    .map((raw) => {
      const cat = findCatalogItem(room.room_type, raw.type)
      const width = Number(raw.width) || round1((cat?.defaultWidth || 2) * s)
      const height = Number(raw.height) || round1((cat?.defaultHeight || 2) * s)
      let rotation = Number(raw.rotation) || 0
      rotation = [0, 90, 180, 270].includes(rotation) ? rotation : 0
      const base = {
        id: uid(),
        type: raw.type,
        label: raw.label || cat?.label || raw.type,
        x: Number(raw.x) || 0,
        y: Number(raw.y) || 0,
        width,
        height,
        rotation,
        color: cat?.color || '#e2e8f0',
      }
      return clampToRoom(base, L, W)
    })
    .filter(Boolean)
}
