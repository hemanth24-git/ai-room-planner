import { motion } from 'framer-motion'
import InteriorScene from './InteriorScene'

// Split-screen auth layout: a cinematic interior scene on the left (desktop),
// the form on the right. On mobile the scene sits softly behind the form.
export default function AuthShell({ children }) {
  const bullets = [
    { icon: '✨', text: 'AI arranges your furniture in seconds' },
    { icon: '🧊', text: 'See it in true-to-life 3D' },
    { icon: '📷', text: 'Scan a real room for smart advice' },
  ]

  return (
    <div className="relative mx-auto grid min-h-[85vh] max-w-6xl items-stretch gap-8 px-4 py-8 sm:px-6 lg:grid-cols-2">
      {/* showcase panel */}
      <motion.div
        initial={{ opacity: 0, x: -24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative hidden overflow-hidden rounded-3xl border border-white/10 shadow-2xl shadow-black/40 lg:block"
      >
        <InteriorScene className="absolute inset-0 h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-900/95 via-brand-900/45 to-brand-900/5" />
        <div className="relative flex h-full flex-col justify-end p-8">
          <h2 className="text-3xl font-extrabold leading-tight text-white">
            Design spaces you'll{' '}
            <span className="bg-gradient-to-r from-brand-200 to-ember-400 bg-clip-text text-transparent">love</span>
          </h2>
          <p className="mt-2 max-w-sm text-sm text-white/75">
            From a blank room to a beautifully arranged space — powered by Claude.
          </p>
          <ul className="mt-5 space-y-2.5">
            {bullets.map((b, i) => (
              <motion.li
                key={b.text}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.12 }}
                className="flex items-center gap-3 text-sm text-white/90"
              >
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/10 backdrop-blur">{b.icon}</span>
                {b.text}
              </motion.li>
            ))}
          </ul>
        </div>
      </motion.div>

      {/* form panel */}
      <div className="relative flex items-center justify-center">
        {/* soft scene behind the form on mobile */}
        <InteriorScene className="absolute inset-0 h-full w-full rounded-3xl opacity-20 blur-sm lg:hidden" />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-full max-w-md"
        >
          {children}
        </motion.div>
      </div>
    </div>
  )
}
