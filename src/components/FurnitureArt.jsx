// ============================================================================
// Top-down furniture illustrations.
// Every drawing is authored in a normalized 100 x 100 box, then scaled to fit
// the real furniture footprint (w x h in px). Used in the floor plan, the
// palette, and thumbnails so items look like real furniture, not blank boxes.
// ============================================================================

const P = {
  wood: '#b08968',
  woodDark: '#7f5539',
  fabric: '#6366f1',
  fabricDark: '#4338ca',
  metal: '#94a3b8',
  metalDark: '#64748b',
  white: '#f8fafc',
  line: '#334155',
  glass: '#bae6fd',
  green: '#34d399',
  cushion: '#a5b4fc',
  dark: '#1e293b',
}

// helper stroke
const S = { stroke: P.line, strokeWidth: 1.5, vectorEffect: 'non-scaling-stroke' }

// Each entry returns SVG children drawn in a 0..100 x 0..100 box.
const ART = {
  // ---------- Beds ----------
  bed: (accent = P.fabric) => (
    <>
      <rect x="4" y="4" width="92" height="92" rx="6" fill={P.wood} {...S} />
      <rect x="8" y="26" width="84" height="66" rx="4" fill={P.white} {...S} />
      {/* pillows */}
      <rect x="12" y="10" width="34" height="16" rx="3" fill={accent} {...S} />
      <rect x="54" y="10" width="34" height="16" rx="3" fill={accent} {...S} />
      {/* blanket fold line */}
      <line x1="8" y1="60" x2="92" y2="60" {...S} />
    </>
  ),
  single_bed: null, // filled below
  double_bed: null,
  queen_bed: null,
  kids_bed: null,
  bunk_bed: (
    <>
      <rect x="4" y="4" width="92" height="92" rx="6" fill={P.wood} {...S} />
      <rect x="8" y="8" width="84" height="40" rx="3" fill={P.white} {...S} />
      <rect x="12" y="12" width="30" height="14" rx="3" fill={P.green} {...S} />
      <rect x="8" y="52" width="84" height="40" rx="3" fill={P.white} {...S} />
      <rect x="12" y="56" width="30" height="14" rx="3" fill={P.cushion} {...S} />
      <text x="80" y="30" fontSize="10" fill={P.line}>▲</text>
    </>
  ),

  // ---------- Seating ----------
  sofa: (
    <>
      <rect x="4" y="20" width="92" height="72" rx="10" fill={P.fabric} {...S} />
      <rect x="4" y="8" width="92" height="26" rx="8" fill={P.fabricDark} {...S} />
      <rect x="2" y="18" width="18" height="70" rx="8" fill={P.fabricDark} {...S} />
      <rect x="80" y="18" width="18" height="70" rx="8" fill={P.fabricDark} {...S} />
      <rect x="24" y="40" width="24" height="46" rx="6" fill={P.cushion} {...S} />
      <rect x="52" y="40" width="24" height="46" rx="6" fill={P.cushion} {...S} />
    </>
  ),
  armchair: (
    <>
      <rect x="10" y="24" width="80" height="70" rx="12" fill={P.fabric} {...S} />
      <rect x="10" y="10" width="80" height="26" rx="10" fill={P.fabricDark} {...S} />
      <rect x="6" y="24" width="18" height="60" rx="8" fill={P.fabricDark} {...S} />
      <rect x="76" y="24" width="18" height="60" rx="8" fill={P.fabricDark} {...S} />
      <rect x="28" y="42" width="44" height="46" rx="8" fill={P.cushion} {...S} />
    </>
  ),
  chair: (
    <>
      <rect x="22" y="22" width="56" height="56" rx="8" fill={P.wood} {...S} />
      <rect x="22" y="10" width="56" height="16" rx="5" fill={P.woodDark} {...S} />
      <rect x="30" y="30" width="40" height="40" rx="6" fill={P.cushion} {...S} />
    </>
  ),
  office_chair: (
    <>
      <circle cx="50" cy="50" r="30" fill={P.dark} {...S} />
      <rect x="30" y="14" width="40" height="26" rx="8" fill={P.metalDark} {...S} />
      <rect x="34" y="46" width="32" height="30" rx="8" fill={P.metal} {...S} />
      <line x1="20" y1="50" x2="80" y2="50" {...S} />
      <line x1="50" y1="20" x2="50" y2="80" {...S} />
    </>
  ),
  study_chair: null,
  reading_chair: null,
  dining_chair: (
    <>
      <rect x="26" y="24" width="48" height="52" rx="6" fill={P.wood} {...S} />
      <rect x="26" y="12" width="48" height="14" rx="4" fill={P.woodDark} {...S} />
      <rect x="32" y="30" width="36" height="40" rx="5" fill={P.cushion} {...S} />
    </>
  ),

  // ---------- Tables ----------
  coffee_table: (
    <>
      <rect x="10" y="20" width="80" height="60" rx="8" fill={P.glass} opacity="0.85" {...S} />
      <rect x="18" y="28" width="64" height="44" rx="5" fill="none" {...S} />
      <circle cx="20" cy="30" r="3" fill={P.woodDark} />
      <circle cx="80" cy="30" r="3" fill={P.woodDark} />
      <circle cx="20" cy="70" r="3" fill={P.woodDark} />
      <circle cx="80" cy="70" r="3" fill={P.woodDark} />
    </>
  ),
  side_table: (
    <>
      <rect x="24" y="24" width="52" height="52" rx="8" fill={P.wood} {...S} />
      <rect x="34" y="34" width="32" height="32" rx="5" fill={P.woodDark} {...S} />
    </>
  ),
  dining_table: (
    <>
      <rect x="8" y="20" width="84" height="60" rx="10" fill={P.wood} {...S} />
      <rect x="16" y="28" width="68" height="44" rx="6" fill={P.woodDark} {...S} />
    </>
  ),
  meeting_table: (
    <>
      <ellipse cx="50" cy="50" rx="46" ry="34" fill={P.wood} {...S} />
      <ellipse cx="50" cy="50" rx="38" ry="26" fill={P.woodDark} {...S} />
    </>
  ),

  // ---------- Storage ----------
  wardrobe: (
    <>
      <rect x="6" y="10" width="88" height="80" rx="5" fill={P.wood} {...S} />
      <line x1="50" y1="10" x2="50" y2="90" {...S} />
      <circle cx="44" cy="50" r="3" fill={P.dark} />
      <circle cx="56" cy="50" r="3" fill={P.dark} />
    </>
  ),
  nightstand: (
    <>
      <rect x="18" y="18" width="64" height="64" rx="6" fill={P.wood} {...S} />
      <rect x="26" y="30" width="48" height="18" rx="3" fill={P.woodDark} {...S} />
      <rect x="26" y="54" width="48" height="18" rx="3" fill={P.woodDark} {...S} />
    </>
  ),
  dresser: (
    <>
      <rect x="6" y="24" width="88" height="52" rx="5" fill={P.wood} {...S} />
      <rect x="12" y="32" width="36" height="16" rx="3" fill={P.woodDark} {...S} />
      <rect x="52" y="32" width="36" height="16" rx="3" fill={P.woodDark} {...S} />
      <rect x="12" y="52" width="76" height="16" rx="3" fill={P.woodDark} {...S} />
    </>
  ),
  bookshelf: (
    <>
      <rect x="8" y="8" width="84" height="84" rx="4" fill={P.woodDark} {...S} />
      <rect x="14" y="14" width="72" height="20" fill={P.wood} {...S} />
      <rect x="14" y="40" width="72" height="20" fill={P.wood} {...S} />
      <rect x="14" y="66" width="72" height="20" fill={P.wood} {...S} />
      <rect x="18" y="16" width="6" height="16" fill={P.green} />
      <rect x="26" y="16" width="6" height="16" fill={P.fabric} />
      <rect x="34" y="16" width="6" height="16" fill={P.woodDark} />
      <rect x="18" y="42" width="6" height="16" fill={P.fabricDark} />
      <rect x="26" y="42" width="6" height="16" fill={P.green} />
    </>
  ),
  tv_unit: (
    <>
      <rect x="6" y="30" width="88" height="40" rx="5" fill={P.dark} {...S} />
      <rect x="30" y="8" width="40" height="20" rx="3" fill={P.metalDark} {...S} />
      <rect x="34" y="11" width="32" height="14" rx="1" fill={P.glass} />
      <rect x="14" y="40" width="30" height="20" rx="2" fill={P.metalDark} {...S} />
      <rect x="56" y="40" width="30" height="20" rx="2" fill={P.metalDark} {...S} />
    </>
  ),
  filing_cabinet: (
    <>
      <rect x="24" y="10" width="52" height="80" rx="4" fill={P.metal} {...S} />
      <rect x="30" y="18" width="40" height="20" rx="2" fill={P.metalDark} {...S} />
      <rect x="30" y="42" width="40" height="20" rx="2" fill={P.metalDark} {...S} />
      <rect x="30" y="66" width="40" height="16" rx="2" fill={P.metalDark} {...S} />
    </>
  ),
  cabinet: (
    <>
      <rect x="8" y="14" width="84" height="72" rx="4" fill={P.wood} {...S} />
      <line x1="50" y1="14" x2="50" y2="86" {...S} />
      <circle cx="44" cy="50" r="2.5" fill={P.dark} />
      <circle cx="56" cy="50" r="2.5" fill={P.dark} />
    </>
  ),
  sideboard: (
    <>
      <rect x="4" y="26" width="92" height="48" rx="5" fill={P.wood} {...S} />
      <line x1="35" y1="26" x2="35" y2="74" {...S} />
      <line x1="65" y1="26" x2="65" y2="74" {...S} />
      <circle cx="30" cy="50" r="2.5" fill={P.dark} />
      <circle cx="40" cy="50" r="2.5" fill={P.dark} />
      <circle cx="60" cy="50" r="2.5" fill={P.dark} />
      <circle cx="70" cy="50" r="2.5" fill={P.dark} />
    </>
  ),
  china_cabinet: (
    <>
      <rect x="8" y="10" width="84" height="80" rx="4" fill={P.woodDark} {...S} />
      <rect x="14" y="16" width="72" height="40" rx="2" fill={P.glass} opacity="0.7" {...S} />
      <line x1="50" y1="16" x2="50" y2="56" {...S} />
      <rect x="14" y="62" width="72" height="22" rx="2" fill={P.wood} {...S} />
    </>
  ),
  toy_storage: (
    <>
      <rect x="8" y="20" width="84" height="66" rx="6" fill={P.green} {...S} />
      <rect x="14" y="28" width="34" height="24" rx="3" fill="#fbbf24" {...S} />
      <rect x="52" y="28" width="34" height="24" rx="3" fill="#f472b6" {...S} />
      <rect x="14" y="56" width="34" height="24" rx="3" fill="#60a5fa" {...S} />
      <rect x="52" y="56" width="34" height="24" rx="3" fill="#a78bfa" {...S} />
    </>
  ),
  bar_cart: (
    <>
      <rect x="16" y="20" width="68" height="60" rx="6" fill={P.metal} {...S} />
      <rect x="24" y="28" width="52" height="20" rx="3" fill={P.glass} opacity="0.7" {...S} />
      <circle cx="24" cy="74" r="6" fill={P.dark} {...S} />
      <circle cx="76" cy="74" r="6" fill={P.dark} {...S} />
    </>
  ),

  // ---------- Work ----------
  desk: (
    <>
      <rect x="6" y="16" width="88" height="68" rx="5" fill={P.wood} {...S} />
      <rect x="12" y="22" width="52" height="40" rx="3" fill={P.woodDark} {...S} />
      {/* monitor + keyboard hint */}
      <rect x="70" y="24" width="18" height="12" rx="2" fill={P.dark} {...S} />
      <rect x="16" y="66" width="40" height="12" rx="2" fill={P.metal} {...S} />
    </>
  ),
  study_table: (
    <>
      <rect x="8" y="20" width="84" height="60" rx="5" fill={P.wood} {...S} />
      <rect x="14" y="26" width="48" height="34" rx="3" fill={P.woodDark} {...S} />
      <rect x="68" y="26" width="18" height="24" rx="2" fill={P.green} {...S} />
    </>
  ),
  whiteboard: (
    <>
      <rect x="4" y="30" width="92" height="40" rx="4" fill={P.white} {...S} />
      <rect x="4" y="30" width="92" height="40" rx="4" fill="none" stroke={P.metalDark} strokeWidth="3" vectorEffect="non-scaling-stroke" />
      <line x1="16" y1="44" x2="50" y2="44" stroke={P.fabric} strokeWidth="2" vectorEffect="non-scaling-stroke" />
      <line x1="16" y1="54" x2="40" y2="54" stroke={P.green} strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </>
  ),

  // ---------- Appliances / fixtures ----------
  refrigerator: (
    <>
      <rect x="20" y="8" width="60" height="84" rx="6" fill={P.metal} {...S} />
      <line x1="20" y1="46" x2="80" y2="46" {...S} />
      <rect x="68" y="18" width="5" height="18" rx="2" fill={P.dark} />
      <rect x="68" y="56" width="5" height="18" rx="2" fill={P.dark} />
    </>
  ),
  stove: (
    <>
      <rect x="10" y="10" width="80" height="80" rx="6" fill={P.dark} {...S} />
      <circle cx="34" cy="34" r="12" fill="none" stroke={P.metal} strokeWidth="3" vectorEffect="non-scaling-stroke" />
      <circle cx="66" cy="34" r="12" fill="none" stroke={P.metal} strokeWidth="3" vectorEffect="non-scaling-stroke" />
      <circle cx="34" cy="66" r="12" fill="none" stroke={P.metal} strokeWidth="3" vectorEffect="non-scaling-stroke" />
      <circle cx="66" cy="66" r="12" fill="none" stroke={P.metal} strokeWidth="3" vectorEffect="non-scaling-stroke" />
    </>
  ),
  sink: (
    <>
      <rect x="10" y="14" width="80" height="72" rx="6" fill={P.metal} {...S} />
      <rect x="20" y="30" width="60" height="46" rx="8" fill={P.metalDark} {...S} />
      <circle cx="50" cy="53" r="5" fill={P.dark} />
      <rect x="46" y="18" width="8" height="12" rx="3" fill={P.metalDark} {...S} />
    </>
  ),
  counter: (
    <>
      <rect x="4" y="20" width="92" height="60" rx="4" fill={P.woodDark} {...S} />
      <rect x="4" y="20" width="92" height="14" rx="4" fill={P.metal} {...S} />
    </>
  ),
  kitchen_island: (
    <>
      <rect x="10" y="18" width="80" height="64" rx="6" fill={P.wood} {...S} />
      <rect x="16" y="24" width="68" height="34" rx="4" fill={P.metal} {...S} />
      <circle cx="34" cy="70" r="4" fill={P.dark} />
      <circle cx="50" cy="70" r="4" fill={P.dark} />
      <circle cx="66" cy="70" r="4" fill={P.dark} />
    </>
  ),

  // ---------- Decor ----------
  center_rug: (accent = P.fabric) => (
    <>
      <rect x="6" y="6" width="88" height="88" rx="8" fill={accent} opacity="0.5" {...S} />
      <rect x="16" y="16" width="68" height="68" rx="5" fill="none" stroke={P.white} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeDasharray="4 4" />
      <rect x="30" y="30" width="40" height="40" rx="4" fill={accent} opacity="0.4" />
    </>
  ),
  play_rug: (
    <>
      <rect x="6" y="6" width="88" height="88" rx="8" fill="#34d399" opacity="0.45" {...S} />
      <path d="M10 70 h80" stroke="#60a5fa" strokeWidth="5" vectorEffect="non-scaling-stroke" />
      <circle cx="30" cy="30" r="8" fill="#fbbf24" />
      <rect x="58" y="22" width="16" height="16" rx="3" fill="#f472b6" />
    </>
  ),
}

// Alias beds/chairs/rugs that reuse a base drawing with a tint.
ART.single_bed = ART.bed('#818cf8')
ART.double_bed = ART.bed('#6366f1')
ART.queen_bed = ART.bed('#4f46e5')
ART.kids_bed = ART.bed('#34d399')
ART.study_chair = ART.chair
ART.reading_chair = ART.armchair

function resolve(type) {
  const a = ART[type]
  if (typeof a === 'function') return a() // beds default handled above; safety
  return a || null
}

// Renders furniture art scaled into a w x h pixel box at origin (0,0).
// Wrap the returned group and translate it to the item position in the parent.
export default function FurnitureArt({ type, w, h }) {
  const art = resolve(type)
  if (!art) return null
  return (
    <g transform={`scale(${w / 100}, ${h / 100})`} style={{ pointerEvents: 'none' }}>
      {art}
    </g>
  )
}

export function hasArt(type) {
  return Boolean(ART[type])
}
