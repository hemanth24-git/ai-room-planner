import InteriorScene from './InteriorScene'

// ============================================================================
// App-wide animated backdrop. Sits fixed behind all content:
//   - a cinematic interior scene (golden-hour living room), softly dimmed
//   - three slowly drifting colored glow blobs (aurora feel)
//   - a whisper-faint moving grid for a touch of "architect's plan" texture
//   - a dark overlay so foreground text always stays readable
// Purely decorative + pointer-events-none so it never blocks the UI.
// ============================================================================
export default function AppBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      {/* cinematic interior image, gently drifting for a parallax feel */}
      <div className="absolute inset-0 scale-110 animate-drift-b">
        <InteriorScene className="h-full w-full opacity-[0.12]" />
      </div>

      {/* drifting aurora glows */}
      <div className="absolute -left-32 -top-24 h-[38rem] w-[38rem] rounded-full bg-brand-600/25 blur-[120px] animate-drift-a" />
      <div className="absolute right-[-10rem] top-24 h-[34rem] w-[34rem] rounded-full bg-brand-400/15 blur-[120px] animate-drift-b" />
      <div className="absolute bottom-[-12rem] left-1/3 h-[36rem] w-[36rem] rounded-full bg-ember-600/12 blur-[130px] animate-drift-c" />

      {/* whisper-faint architect grid */}
      <div
        className="absolute inset-0 opacity-[0.03] animate-pan-grid"
        style={{
          backgroundImage:
            'linear-gradient(to right, #94a3b8 1px, transparent 1px), linear-gradient(to bottom, #94a3b8 1px, transparent 1px)',
          backgroundSize: '56px 56px',
        }}
      />

      {/* readability wash: keep the center clear, softly fade edges to warm cream */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(120% 90% at 50% 10%, rgba(243,240,231,0.10) 0%, rgba(243,240,231,0.55) 60%, rgba(243,240,231,0.85) 100%)',
        }}
      />
    </div>
  )
}
