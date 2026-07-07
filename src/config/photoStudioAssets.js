// ============================================================================
// Assets for the "Photo Studio" — an Interior-AI-style designer where you drag
// furniture directly onto a realistic room photo instead of an empty top-down
// plan. Everything is inline SVG (rasterizable, no network) so it always loads.
//   ROOM_PHOTOS       — realistic perspective room "photos" to design on
//   FURNITURE_STICKERS — front-elevation furniture cut-outs to drop onto a room
// ============================================================================

const PW = 1200
const PH = 800

function scene(inner, defs = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${PW}" height="${PH}" viewBox="0 0 ${PW} ${PH}"><defs>${defs}</defs>${inner}</svg>`
}

// Shared gradient defs for the room shells.
const roomDefs = (id, wallTop, wallBot, floorNear, floorFar) => `
  <linearGradient id="wall-${id}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${wallTop}"/><stop offset="1" stop-color="${wallBot}"/>
  </linearGradient>
  <linearGradient id="floor-${id}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${floorFar}"/><stop offset="1" stop-color="${floorNear}"/>
  </linearGradient>
  <linearGradient id="glass-${id}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fde8c8"/><stop offset="0.5" stop-color="#bfe0f2"/><stop offset="1" stop-color="#8fb9d6"/>
  </linearGradient>
  <radialGradient id="light-${id}" cx="0.5" cy="0.2" r="0.9">
    <stop offset="0" stop-color="#ffffff" stop-opacity="0.5"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
  </radialGradient>`

// A one-point-perspective empty room shell.
function shell(id, { back = '#efe9df', floorNear = '#c9a97e', floorFar = '#efe6d4', left = '#e2dccf', right = '#d7d0c2' } = {}) {
  return `
  <rect width="${PW}" height="${PH}" fill="url(#wall-${id})"/>
  <polygon points="200,120 1000,120 1000,560 200,560" fill="${back}"/>
  <polygon points="0,800 1200,800 1000,560 200,560" fill="url(#floor-${id})"/>
  <polygon points="0,0 200,120 200,560 0,800" fill="${left}"/>
  <polygon points="1200,0 1000,120 1000,560 1200,800" fill="${right}"/>
  <polygon points="0,0 200,120 1000,120 1200,0" fill="url(#wall-${id})" opacity="0.85"/>
  <rect x="0" y="0" width="${PW}" height="${PH}" fill="url(#light-${id})"/>
  <!-- soft floor contact shadow along the back wall -->
  <polygon points="200,560 1000,560 1000,575 200,575" fill="#000" opacity="0.10"/>`
}

// ---------------------------------------------------------------- Living room
const livingRoom = scene(
  shell('lv', { back: '#e9e2d6', floorNear: '#b98d5e', floorFar: '#e4d2b6', left: '#ded6c8', right: '#cfc6b6' }) +
    `
    <!-- picture window -->
    <rect x="430" y="200" width="340" height="230" rx="4" fill="#2b2b2b"/>
    <rect x="442" y="212" width="316" height="206" fill="url(#glass-lv)"/>
    <rect x="596" y="212" width="8" height="206" fill="#2b2b2b"/>
    <rect x="442" y="308" width="316" height="8" fill="#2b2b2b"/>
    <!-- skyline hint -->
    <rect x="470" y="360" width="40" height="58" fill="#8aa6b8" opacity="0.5"/>
    <rect x="520" y="340" width="34" height="78" fill="#7d99ac" opacity="0.5"/>
    <rect x="640" y="350" width="44" height="68" fill="#8aa6b8" opacity="0.5"/>
    <!-- wall art -->
    <rect x="250" y="230" width="120" height="90" rx="3" fill="#f6f2ea" stroke="#3a3226" stroke-width="6"/>
    <circle cx="300" cy="270" r="18" fill="#e6a56b" opacity="0.7"/>
    <path d="M262 300 L300 270 L330 292 L358 274 L358 314 L262 314 Z" fill="#8a9c78" opacity="0.7"/>
    <text x="600" y="720" text-anchor="middle" font-family="sans-serif" font-size="26" fill="#8a7350" opacity="0.35">living room</text>`,
  roomDefs('lv', '#f3ede2', '#e5ddcd', '#b98d5e', '#e4d2b6')
)

// ---------------------------------------------------------------- Kitchen
const kitchen = scene(
  shell('kt', { back: '#f1ede6', floorNear: '#a9b0b6', floorFar: '#dfe3e6', left: '#e6e1d8', right: '#d8d3c9' }) +
    `
    <!-- upper cabinets -->
    <rect x="230" y="150" width="540" height="90" rx="4" fill="#eef2f4" stroke="#cfd6da" stroke-width="3"/>
    <line x1="410" y1="150" x2="410" y2="240" stroke="#cfd6da" stroke-width="3"/>
    <line x1="590" y1="150" x2="590" y2="240" stroke="#cfd6da" stroke-width="3"/>
    <!-- backsplash tiles -->
    <rect x="230" y="250" width="540" height="120" fill="#dff0ef"/>
    <line x1="230" y1="290" x2="770" y2="290" stroke="#c4dbda" stroke-width="2"/>
    <line x1="230" y1="330" x2="770" y2="330" stroke="#c4dbda" stroke-width="2"/>
    <line x1="360" y1="250" x2="360" y2="370" stroke="#c4dbda" stroke-width="2"/>
    <line x1="500" y1="250" x2="500" y2="370" stroke="#c4dbda" stroke-width="2"/>
    <line x1="640" y1="250" x2="640" y2="370" stroke="#c4dbda" stroke-width="2"/>
    <!-- base counter -->
    <rect x="230" y="380" width="540" height="180" fill="#e7e1d6"/>
    <rect x="230" y="380" width="540" height="26" fill="#cbb894"/>
    <!-- window -->
    <rect x="820" y="240" width="120" height="150" rx="3" fill="#2b2b2b"/>
    <rect x="830" y="250" width="100" height="130" fill="url(#glass-kt)"/>
    <text x="600" y="720" text-anchor="middle" font-family="sans-serif" font-size="26" fill="#7d8790" opacity="0.35">kitchen</text>`,
  roomDefs('kt', '#f7f4ee', '#ece7dd', '#a9b0b6', '#dfe3e6')
)

// ---------------------------------------------------------------- Bedroom
const bedroom = scene(
  shell('bd', { back: '#efe7ee', floorNear: '#b78f6f', floorFar: '#e7dccd', left: '#e0d7e2', right: '#d3c8d6' }) +
    `
    <!-- soft window with drapes -->
    <rect x="440" y="190" width="320" height="240" rx="4" fill="#2b2b2b"/>
    <rect x="452" y="202" width="296" height="216" fill="url(#glass-bd)"/>
    <rect x="600" y="202" width="8" height="216" fill="#2b2b2b"/>
    <rect x="410" y="180" width="40" height="270" fill="#e7d9e6" opacity="0.9"/>
    <rect x="750" y="180" width="40" height="270" fill="#e7d9e6" opacity="0.9"/>
    <!-- pendant lamp -->
    <line x1="600" y1="120" x2="600" y2="170" stroke="#8a7d86" stroke-width="3"/>
    <path d="M578 170 h44 l-8 26 h-28 z" fill="#f3e6c8"/>
    <text x="600" y="720" text-anchor="middle" font-family="sans-serif" font-size="26" fill="#8a7382" opacity="0.35">bedroom</text>`,
  roomDefs('bd', '#f5eef4', '#e9e0ea', '#b78f6f', '#e7dccd')
)

// ---------------------------------------------------------------- Home office
const office = scene(
  shell('of', { back: '#e8ecef', floorNear: '#9aa0a6', floorFar: '#d3d8dc', left: '#dfe3e6', right: '#d2d6da' }) +
    `
    <!-- wide glazing -->
    <rect x="300" y="180" width="560" height="250" rx="4" fill="#2b2b2b"/>
    <rect x="312" y="192" width="536" height="226" fill="url(#glass-of)"/>
    <line x1="490" y1="192" x2="490" y2="418" stroke="#2b2b2b" stroke-width="8"/>
    <line x1="670" y1="192" x2="670" y2="418" stroke="#2b2b2b" stroke-width="8"/>
    <!-- ceiling light bar -->
    <rect x="500" y="120" width="200" height="16" rx="4" fill="#fbfdff"/>
    <text x="600" y="720" text-anchor="middle" font-family="sans-serif" font-size="26" fill="#7a8086" opacity="0.35">home office</text>`,
  roomDefs('of', '#eef2f4', '#e2e6e9', '#9aa0a6', '#d3d8dc')
)

// ---------------------------------------------------------------- Dining hall
const dining = scene(
  shell('dn', { back: '#ece3d4', floorNear: '#b58a58', floorFar: '#e6d5b8', left: '#e0d8c8', right: '#d2c9b6' }) +
    `
    <!-- arch window -->
    <path d="M470 430 v-150 a130 130 0 0 1 260 0 v150 z" fill="#2b2b2b"/>
    <path d="M482 418 v-138 a118 118 0 0 1 236 0 v138 z" fill="url(#glass-dn)"/>
    <line x1="600" y1="162" x2="600" y2="418" stroke="#2b2b2b" stroke-width="8"/>
    <!-- chandelier -->
    <line x1="600" y1="120" x2="600" y2="160" stroke="#9a8a6a" stroke-width="3"/>
    <circle cx="600" cy="172" r="14" fill="#f6e3b0"/>
    <circle cx="572" cy="182" r="9" fill="#f6e3b0"/>
    <circle cx="628" cy="182" r="9" fill="#f6e3b0"/>
    <text x="600" y="720" text-anchor="middle" font-family="sans-serif" font-size="26" fill="#8a7350" opacity="0.35">dining hall</text>`,
  roomDefs('dn', '#f2ebdb', '#e7ddca', '#b58a58', '#e6d5b8')
)

export const ROOM_PHOTOS = [
  { id: 'living_room', label: 'Living Room', room_type: 'living_room', emoji: '🛋️', svg: livingRoom },
  { id: 'kitchen', label: 'Kitchen', room_type: 'kitchen', emoji: '🍳', svg: kitchen },
  { id: 'bedroom', label: 'Bedroom', room_type: 'bedroom', emoji: '🛏️', svg: bedroom },
  { id: 'office', label: 'Home Office', room_type: 'office', emoji: '💼', svg: office },
  { id: 'dining', label: 'Dining Hall', room_type: 'living_room', emoji: '🍽️', svg: dining },
]

// ============================================================================
// Furniture stickers — front-elevation cut-outs with a soft ground shadow so
// they "sit" naturally when dropped onto a room photo.
// ============================================================================
function sticker(inner, defs = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><defs>${defs}</defs><ellipse cx="50" cy="94" rx="40" ry="5" fill="#000" opacity="0.18"/>${inner}</svg>`
}
const grad = (id, a, b) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`

const sofa = sticker(
  `<rect x="10" y="52" width="80" height="34" rx="8" fill="url(#sf)"/>
   <rect x="6" y="44" width="18" height="42" rx="8" fill="#5b63a3"/>
   <rect x="76" y="44" width="18" height="42" rx="8" fill="#5b63a3"/>
   <rect x="20" y="40" width="60" height="26" rx="8" fill="#7b83bd"/>
   <rect x="24" y="56" width="24" height="20" rx="6" fill="#9aa0d6" opacity="0.85"/>
   <rect x="52" y="56" width="24" height="20" rx="6" fill="#9aa0d6" opacity="0.85"/>
   <rect x="14" y="84" width="8" height="8" fill="#3c4276"/><rect x="78" y="84" width="8" height="8" fill="#3c4276"/>`,
  grad('sf', '#7b83bd', '#5b63a3')
)
const armchair = sticker(
  `<rect x="26" y="50" width="48" height="36" rx="8" fill="url(#ac)"/>
   <rect x="20" y="42" width="16" height="44" rx="8" fill="#4f8f68"/>
   <rect x="64" y="42" width="16" height="44" rx="8" fill="#4f8f68"/>
   <rect x="30" y="38" width="40" height="24" rx="8" fill="#6fae86"/>
   <rect x="26" y="84" width="8" height="8" fill="#356b4c"/><rect x="66" y="84" width="8" height="8" fill="#356b4c"/>`,
  grad('ac', '#6fae86', '#4f8f68')
)
const coffeeTable = sticker(
  `<rect x="18" y="58" width="64" height="14" rx="4" fill="url(#ct)"/>
   <rect x="22" y="72" width="7" height="18" fill="#6b4f36"/><rect x="71" y="72" width="7" height="18" fill="#6b4f36"/>`,
  grad('ct', '#a97c53', '#7d5a38')
)
const diningTable = sticker(
  `<rect x="14" y="46" width="72" height="12" rx="3" fill="url(#dt)"/>
   <rect x="18" y="58" width="7" height="30" fill="#6b4f36"/><rect x="75" y="58" width="7" height="30" fill="#6b4f36"/>
   <rect x="30" y="52" width="14" height="20" rx="3" fill="#8a6a48"/><rect x="56" y="52" width="14" height="20" rx="3" fill="#8a6a48"/>`,
  grad('dt', '#b58a5c', '#8a6640')
)
const bed = sticker(
  `<rect x="12" y="42" width="20" height="46" rx="4" fill="#8a94c9"/>
   <rect x="14" y="56" width="74" height="30" rx="6" fill="url(#bd2)"/>
   <rect x="16" y="50" width="30" height="16" rx="4" fill="#fff" opacity="0.9"/>
   <rect x="50" y="50" width="30" height="16" rx="4" fill="#fff" opacity="0.9"/>`,
  grad('bd2', '#e7e2f0', '#c9c2dd')
)
const plant = sticker(
  `<path d="M50 60 q-26-10-30-40 q22 8 30 40z" fill="#4f8f68"/>
   <path d="M50 60 q20-16 40-22 q-8 24-40 22z" fill="#5fa578"/>
   <path d="M50 60 q-4-30 2-46 q10 20-2 46z" fill="#3f7a5a"/>
   <path d="M40 60 h20 l-4 30 h-12 z" fill="#b5714a"/>`
)
const floorLamp = sticker(
  `<circle cx="58" cy="30" r="26" fill="#ffe6a8" opacity="0.35"/>
   <path d="M46 30 h24 l-6-18 h-12 z" fill="#f3d98a"/>
   <rect x="55" y="30" width="4" height="58" fill="#5a4d40"/>
   <ellipse cx="57" cy="90" rx="14" ry="4" fill="#4a3f34"/>`
)
const rug = sticker(
  `<ellipse cx="50" cy="72" rx="42" ry="16" fill="#c86b6b" opacity="0.9"/>
   <ellipse cx="50" cy="72" rx="32" ry="11" fill="none" stroke="#f0d9d9" stroke-width="2.5"/>`
)
const bookshelf = sticker(
  `<rect x="26" y="16" width="48" height="72" rx="3" fill="url(#bs)"/>
   <rect x="30" y="20" width="40" height="14" fill="#c9b48f"/><rect x="30" y="38" width="40" height="14" fill="#c9b48f"/>
   <rect x="30" y="56" width="40" height="14" fill="#c9b48f"/><rect x="30" y="74" width="40" height="10" fill="#c9b48f"/>
   <rect x="34" y="21" width="4" height="12" fill="#7b93c9"/><rect x="40" y="21" width="4" height="12" fill="#c97b7b"/>
   <rect x="46" y="39" width="4" height="12" fill="#7bc98f"/><rect x="52" y="39" width="4" height="12" fill="#c9b47b"/>`,
  grad('bs', '#8a6a48', '#6b4f36')
)
const tv = sticker(
  `<rect x="16" y="30" width="68" height="40" rx="3" fill="#1b1f27"/>
   <rect x="20" y="34" width="60" height="32" rx="2" fill="#3a5a72"/>
   <rect x="46" y="70" width="8" height="10" fill="#1b1f27"/><rect x="36" y="80" width="28" height="5" rx="2" fill="#1b1f27"/>`
)
const kitchenIsland = sticker(
  `<rect x="16" y="46" width="68" height="40" rx="3" fill="url(#ki)"/>
   <rect x="16" y="42" width="68" height="10" rx="2" fill="#d8d2c6"/>
   <rect x="26" y="56" width="18" height="24" rx="2" fill="#c9c2b4"/><rect x="56" y="56" width="18" height="24" rx="2" fill="#c9c2b4"/>`,
  grad('ki', '#8a8f96', '#6b7076')
)
const fridge = sticker(
  `<rect x="30" y="14" width="40" height="74" rx="5" fill="url(#fg)"/>
   <line x1="30" y1="46" x2="70" y2="46" stroke="#b8bdc2" stroke-width="2"/>
   <rect x="62" y="24" width="4" height="14" rx="2" fill="#cfd4d8"/><rect x="62" y="52" width="4" height="14" rx="2" fill="#cfd4d8"/>`,
  grad('fg', '#dfe3e6', '#c2c7cc')
)
const desk = sticker(
  `<rect x="16" y="50" width="68" height="10" rx="2" fill="url(#dk)"/>
   <rect x="20" y="60" width="7" height="28" fill="#5a4d40"/><rect x="73" y="60" width="7" height="28" fill="#5a4d40"/>
   <rect x="58" y="34" width="26" height="16" rx="2" fill="#2b2b2b"/>`,
  grad('dk', '#a97c53', '#7d5a38')
)
const chair = sticker(
  `<rect x="36" y="30" width="26" height="30" rx="3" fill="#7b83bd"/>
   <rect x="34" y="58" width="30" height="8" rx="2" fill="#5b63a3"/>
   <rect x="36" y="66" width="6" height="22" fill="#3c4276"/><rect x="58" y="66" width="6" height="22" fill="#3c4276"/>`
)

// aspect = natural width/height ratio for sensible default placement size
export const FURNITURE_STICKERS = [
  { id: 'sofa', label: 'Sofa', svg: sofa, baseW: 220, aspect: 1.9 },
  { id: 'armchair', label: 'Armchair', svg: armchair, baseW: 140, aspect: 1.1 },
  { id: 'coffee_table', label: 'Coffee Table', svg: coffeeTable, baseW: 150, aspect: 1.7 },
  { id: 'dining_table', label: 'Dining Table', svg: diningTable, baseW: 200, aspect: 1.6 },
  { id: 'bed', label: 'Bed', svg: bed, baseW: 240, aspect: 1.5 },
  { id: 'bookshelf', label: 'Bookshelf', svg: bookshelf, baseW: 130, aspect: 1 },
  { id: 'tv', label: 'TV', svg: tv, baseW: 150, aspect: 1.2 },
  { id: 'kitchen_island', label: 'Island', svg: kitchenIsland, baseW: 180, aspect: 1.4 },
  { id: 'fridge', label: 'Fridge', svg: fridge, baseW: 120, aspect: 0.9 },
  { id: 'desk', label: 'Desk', svg: desk, baseW: 170, aspect: 1.5 },
  { id: 'chair', label: 'Chair', svg: chair, baseW: 90, aspect: 1 },
  { id: 'floor_lamp', label: 'Floor Lamp', svg: floorLamp, baseW: 100, aspect: 1 },
  { id: 'plant', label: 'Plant', svg: plant, baseW: 100, aspect: 1 },
  { id: 'rug', label: 'Rug', svg: rug, baseW: 220, aspect: 2.4 },
]

export function svgToDataUrl(svg) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

export function stickerById(id) {
  return FURNITURE_STICKERS.find((s) => s.id === id)
}
