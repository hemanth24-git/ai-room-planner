// ============================================================================
// A rich, self-contained SVG illustration of a modern living room in soft
// daylight — sage walls, warm oak floor, a sage sofa, terracotta accents, a
// floor lamp and wall art. Tuned to the light editorial ("Maison") UI theme.
// No external image files, so it always loads instantly and scales crisply.
// ============================================================================
export default function InteriorScene({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 1200 800"
      preserveAspectRatio="xMidYMid slice"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#eef2ea" />
          <stop offset="1" stopColor="#dde6d6" />
        </linearGradient>
        <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e6d8bf" />
          <stop offset="1" stopColor="#d3c1a1" />
        </linearGradient>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe6bf" />
          <stop offset="0.5" stopColor="#ffbf9a" />
          <stop offset="1" stopColor="#e79b83" />
        </linearGradient>
        <linearGradient id="sofa" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a9c19d" />
          <stop offset="1" stopColor="#83a476" />
        </linearGradient>
        <radialGradient id="lampGlow" cx="0.5" cy="0.4" r="0.6">
          <stop offset="0" stopColor="#ffedc2" stopOpacity="0.85" />
          <stop offset="1" stopColor="#ffedc2" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="beam" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff0d2" stopOpacity="0.6" />
          <stop offset="1" stopColor="#fff0d2" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="vignette" cx="0.5" cy="0.45" r="0.75">
          <stop offset="0.55" stopColor="#e8e1cf" stopOpacity="0" />
          <stop offset="1" stopColor="#d8cfb8" stopOpacity="0.35" />
        </radialGradient>
      </defs>

      {/* room shell */}
      <rect x="0" y="0" width="1200" height="520" fill="url(#wall)" />
      <rect x="0" y="500" width="1200" height="300" fill="url(#floor)" />

      {/* window with soft daylight view */}
      <g>
        <rect x="770" y="70" width="360" height="380" rx="6" fill="#4a4436" />
        <rect x="784" y="84" width="332" height="352" rx="3" fill="url(#sky)" />
        {/* distant skyline silhouettes */}
        <g fill="#c98a6b" opacity="0.5">
          <rect x="812" y="300" width="40" height="136" />
          <rect x="864" y="260" width="52" height="176" />
          <rect x="928" y="320" width="34" height="116" />
          <rect x="974" y="280" width="48" height="156" />
          <rect x="1034" y="330" width="40" height="106" />
        </g>
        {/* sun */}
        <circle cx="900" cy="200" r="46" fill="#fff6dd" opacity="0.95" />
        {/* window mullions */}
        <rect x="946" y="84" width="6" height="352" fill="#4a4436" opacity="0.85" />
        <rect x="784" y="256" width="332" height="6" fill="#4a4436" opacity="0.85" />
      </g>

      {/* warm light beams pouring into the room */}
      <g className="beam-pulse" style={{ mixBlendMode: 'screen' }}>
        <polygon points="784,120 1060,120 640,620 400,620" fill="url(#beam)" />
        <polygon points="820,160 980,160 560,640 420,640" fill="url(#beam)" opacity="0.6" />
      </g>

      {/* framed wall art (left) */}
      <g>
        <rect x="150" y="120" width="150" height="120" rx="4" fill="#4a4436" />
        <rect x="162" y="132" width="126" height="96" fill="#cdd9c6" />
        <circle cx="205" cy="180" r="20" fill="#d1795a" opacity="0.8" />
        <path d="M162 210 L210 170 L250 200 L288 175 L288 228 L162 228 Z" fill="#86a67a" opacity="0.8" />
      </g>

      {/* rug */}
      <ellipse cx="470" cy="640" rx="300" ry="70" fill="#e6dbc4" opacity="0.9" />
      <ellipse cx="470" cy="640" rx="252" ry="54" fill="none" stroke="#c0916b" strokeWidth="3" opacity="0.7" />

      {/* sofa */}
      <g>
        <rect x="250" y="470" width="360" height="120" rx="26" fill="url(#sofa)" />
        <rect x="250" y="420" width="360" height="90" rx="24" fill="#96b389" />
        <rect x="262" y="474" width="160" height="70" rx="18" fill="#bcd0b1" opacity="0.9" />
        <rect x="436" y="474" width="160" height="70" rx="18" fill="#bcd0b1" opacity="0.9" />
        <rect x="234" y="452" width="52" height="150" rx="22" fill="#6f9063" />
        <rect x="574" y="452" width="52" height="150" rx="22" fill="#6f9063" />
        {/* throw pillow */}
        <rect x="300" y="470" width="66" height="66" rx="14" fill="#c05f3c" opacity="0.92" transform="rotate(-8 333 503)" />
      </g>

      {/* coffee table */}
      <g>
        <ellipse cx="470" cy="690" rx="120" ry="26" fill="#b79a72" />
        <ellipse cx="470" cy="678" rx="120" ry="26" fill="#cdb79a" />
        <ellipse cx="470" cy="678" rx="120" ry="26" fill="none" stroke="#9c8460" strokeWidth="2" />
      </g>

      {/* floor lamp with glow (right of sofa) */}
      <g>
        <ellipse cx="690" cy="360" rx="120" ry="120" fill="url(#lampGlow)" className="lamp-glow" />
        <rect x="686" y="300" width="8" height="300" fill="#6b5c48" />
        <path d="M655 300 L725 300 L712 250 L668 250 Z" fill="#f4dca0" opacity="0.95" />
        <ellipse cx="690" cy="600" rx="34" ry="10" fill="#c3b596" />
      </g>

      {/* potted plant (left of sofa) */}
      <g>
        <path d="M150 600 q -40 -120 -6 -190 q 20 60 6 190 z" fill="#4f8f68" />
        <path d="M150 600 q 30 -140 60 -180 q -10 70 -60 180 z" fill="#5ea076" />
        <path d="M150 600 q -30 -90 -50 -120 q 40 40 50 120 z" fill="#3f7a5a" />
        <path d="M118 600 h64 l-10 70 h-44 z" fill="#b0714a" />
      </g>

      {/* soft warm edge for a gentle finish */}
      <rect x="0" y="0" width="1200" height="800" fill="url(#vignette)" />
    </svg>
  )
}
