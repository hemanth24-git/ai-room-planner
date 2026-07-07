// ============================================================================
// Sample "empty room" reference images for the Scan demo.
// Each is an inline SVG perspective illustration (no network needed). The Scan
// page rasterizes the chosen SVG to a PNG before sending it to Claude Vision,
// so you can demo the photo-scan flow without a real camera/photo.
// ============================================================================

const W = 900
const H = 600

function frame(inner) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${inner}</svg>`
}

// ---- Empty living room / hall ----
const hall = frame(`
  <rect width="${W}" height="${H}" fill="#e7e2da"/>
  <!-- back wall -->
  <rect x="150" y="90" width="600" height="330" fill="#efe9df"/>
  <!-- floor -->
  <polygon points="0,600 900,600 750,420 150,420" fill="#c9a97e"/>
  <polygon points="150,420 750,420 600,90 300,90" fill="#f2ede4"/>
  <!-- side walls -->
  <polygon points="0,0 150,90 150,420 0,600" fill="#ddd6ca"/>
  <polygon points="900,0 750,90 750,420 900,600" fill="#d3ccbf"/>
  <!-- window on back wall -->
  <rect x="320" y="150" width="180" height="150" fill="#bfe3f5" stroke="#fff" stroke-width="8"/>
  <line x1="410" y1="150" x2="410" y2="300" stroke="#fff" stroke-width="6"/>
  <line x1="320" y1="225" x2="500" y2="225" stroke="#fff" stroke-width="6"/>
  <!-- door on right wall -->
  <rect x="620" y="180" width="90" height="230" fill="#9c7a52"/>
  <circle cx="632" cy="300" r="5" fill="#4b3620"/>
  <!-- baseboard -->
  <rect x="150" y="405" width="600" height="15" fill="#d8ccb8"/>
  <!-- floorboards -->
  <line x1="230" y1="470" x2="180" y2="600" stroke="#b9986e" stroke-width="3"/>
  <line x1="450" y1="470" x2="450" y2="600" stroke="#b9986e" stroke-width="3"/>
  <line x1="670" y1="470" x2="720" y2="600" stroke="#b9986e" stroke-width="3"/>
  <text x="450" y="560" text-anchor="middle" font-family="sans-serif" font-size="22" fill="#7a6b52" opacity="0.5">empty living room</text>
`)

// ---- Empty office ----
const office = frame(`
  <rect width="${W}" height="${H}" fill="#dfe4e8"/>
  <rect x="150" y="80" width="600" height="340" fill="#eaeef1"/>
  <polygon points="0,600 900,600 750,420 150,420" fill="#8a8f96"/>
  <polygon points="150,420 750,420 600,80 300,80" fill="#c3c9cf"/>
  <polygon points="0,0 150,80 150,420 0,600" fill="#d3d8dc"/>
  <polygon points="900,0 750,80 750,420 900,600" fill="#c8cdd2"/>
  <!-- large office window wall -->
  <rect x="300" y="120" width="360" height="200" fill="#aee0f2" stroke="#f5f7f8" stroke-width="10"/>
  <line x1="420" y1="120" x2="420" y2="320" stroke="#f5f7f8" stroke-width="6"/>
  <line x1="540" y1="120" x2="540" y2="320" stroke="#f5f7f8" stroke-width="6"/>
  <!-- power outlet on left wall -->
  <rect x="70" y="330" width="26" height="34" rx="3" fill="#f1f3f4" stroke="#9aa0a6" stroke-width="2"/>
  <!-- ceiling light -->
  <rect x="400" y="80" width="160" height="18" rx="4" fill="#fbfdff"/>
  <text x="450" y="560" text-anchor="middle" font-family="sans-serif" font-size="22" fill="#6b7076" opacity="0.5">empty office</text>
`)

// ---- Empty kitchen ----
const kitchen = frame(`
  <rect width="${W}" height="${H}" fill="#e9e4dc"/>
  <rect x="150" y="80" width="600" height="340" fill="#f3efe8"/>
  <polygon points="0,600 900,600 750,420 150,420" fill="#b7bec4"/>
  <polygon points="150,420 750,420 600,80 300,80" fill="#efeae2"/>
  <polygon points="0,0 150,80 150,420 0,600" fill="#dcd6cc"/>
  <polygon points="900,0 750,80 750,420 900,600" fill="#d0cabf"/>
  <!-- tiled backsplash -->
  <rect x="300" y="250" width="300" height="90" fill="#dff0ef"/>
  <line x1="300" y1="280" x2="600" y2="280" stroke="#c3dad9" stroke-width="2"/>
  <line x1="300" y1="310" x2="600" y2="310" stroke="#c3dad9" stroke-width="2"/>
  <line x1="375" y1="250" x2="375" y2="340" stroke="#c3dad9" stroke-width="2"/>
  <line x1="450" y1="250" x2="450" y2="340" stroke="#c3dad9" stroke-width="2"/>
  <line x1="525" y1="250" x2="525" y2="340" stroke="#c3dad9" stroke-width="2"/>
  <!-- window -->
  <rect x="640" y="150" width="90" height="120" fill="#bfe3f5" stroke="#fff" stroke-width="6"/>
  <!-- plumbing stub on wall -->
  <circle cx="450" cy="360" r="6" fill="#9aa0a6"/>
  <text x="450" y="560" text-anchor="middle" font-family="sans-serif" font-size="22" fill="#7a6b52" opacity="0.5">empty kitchen</text>
`)

// ---- Empty bedroom ----
const bedroom = frame(`
  <rect width="${W}" height="${H}" fill="#e6e0e8"/>
  <rect x="150" y="90" width="600" height="330" fill="#efeaf1"/>
  <polygon points="0,600 900,600 750,420 150,420" fill="#c6a98f"/>
  <polygon points="150,420 750,420 600,90 300,90" fill="#f0ebf2"/>
  <polygon points="0,0 150,90 150,420 0,600" fill="#dcd3e0"/>
  <polygon points="900,0 750,90 750,420 900,600" fill="#d1c7d6"/>
  <!-- large window with soft light -->
  <rect x="330" y="150" width="220" height="160" fill="#cfeaf7" stroke="#fff" stroke-width="8"/>
  <line x1="440" y1="150" x2="440" y2="310" stroke="#fff" stroke-width="6"/>
  <line x1="330" y1="230" x2="550" y2="230" stroke="#fff" stroke-width="6"/>
  <!-- closet door on left wall -->
  <polygon points="60,200 150,175 150,360 60,400" fill="#b49a86"/>
  <text x="450" y="560" text-anchor="middle" font-family="sans-serif" font-size="22" fill="#7a6b7f" opacity="0.5">empty bedroom</text>
`)

export const SAMPLE_ROOMS = [
  { id: 'hall', label: 'Empty Hall', roomType: 'living_room', svg: hall, emoji: '🛋️' },
  { id: 'office', label: 'Empty Office', roomType: 'office', svg: office, emoji: '💼' },
  { id: 'kitchen', label: 'Empty Kitchen', roomType: 'kitchen', svg: kitchen, emoji: '🍳' },
  { id: 'bedroom', label: 'Empty Bedroom', roomType: 'bedroom', svg: bedroom, emoji: '🛏️' },
]

// SVG string -> data URL usable as an <img> src.
export function svgToDataUrl(svg) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

// Rasterize an SVG string to a PNG data URL (Claude Vision needs a raster image).
export function svgToPngDataUrl(svg, width = W, height = H) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, width, height)
      ctx.drawImage(img, 0, 0, width, height)
      resolve(canvas.toDataURL('image/png'))
    }
    img.onerror = reject
    img.src = svgToDataUrl(svg)
  })
}
