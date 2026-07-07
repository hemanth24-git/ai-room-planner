import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import FurnitureArt from '../components/FurnitureArt'
import InteriorScene from '../components/InteriorScene'
import BeforeAfterSlider from '../components/BeforeAfterSlider'

// ---------------------------------------------------------------------------
// Content
// ---------------------------------------------------------------------------
const features = [
  { title: 'AI-generated layouts', desc: 'Describe your room and let Claude arrange furniture that actually fits the space.', icon: '✨' },
  { title: 'Drag-and-drop editor', desc: 'Fine-tune every piece on a true-to-scale floor plan — mouse or touch.', icon: '🎯' },
  { title: 'Scan a real room', desc: 'Snap a photo and get spatial suggestions based on what Claude sees.', icon: '📷' },
  { title: 'Immersive 3D preview', desc: 'Walk your plan in stunning real-time 3D before you move a thing.', icon: '🏛️' },
  { title: 'Style intelligence', desc: 'From Scandinavian to Industrial — layouts adapt to the look you love.', icon: '🎨' },
  { title: 'Save & revisit', desc: 'Every room lives in your dashboard with live floor-plan thumbnails.', icon: '💾' },
]

const steps = [
  { n: '01', title: 'Describe your room', desc: 'Enter dimensions, room type, style and any preferences — in plain English.' },
  { n: '02', title: 'AI plans the space', desc: 'Claude arranges scaled furniture that fits, with a rationale for every choice.' },
  { n: '03', title: 'Refine it live', desc: 'Drag, rotate and swap pieces on an interactive, true-to-scale floor plan.' },
  { n: '04', title: 'Preview & save', desc: 'See it in 3D, then keep it in your dashboard to revisit anytime.' },
]

const faqs = [
  { q: 'How does the AI plan my room?', a: 'You provide dimensions, room type and style. Claude places scaled furniture onto a true-to-scale floor plan, keeps everything inside the walls, avoids overlaps and explains its choices.' },
  { q: 'Can I use a photo of my real room?', a: 'Yes. Upload or snap a photo and Claude’s vision model analyses the space, then gives spatial suggestions that reference real landmarks like windows and doors.' },
  { q: 'Do I need design experience?', a: 'Not at all. Describe what you want in plain language. You can accept the AI layout as-is or fine-tune it with drag-and-drop.' },
  { q: 'Is my data private?', a: 'Your rooms are protected by row-level security — only you can read or edit them. Photos are stored in your own per-user folder.' },
  { q: 'What does the Free plan include?', a: 'Five AI generations a month, the full editor, 3D preview and up to ten saved rooms. Upgrade to Pro for unlimited generations and HD exports.' },
]

// ---------------------------------------------------------------------------
// Little top-down room illustrations for the before/after showcase
// ---------------------------------------------------------------------------
function RoomPlanSvg({ items = [] }) {
  return (
    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 p-4">
      <svg viewBox="0 0 100 92" className="h-full w-full max-h-full">
        <rect x="1" y="1" width="98" height="90" rx="3" fill="#f8fafc" stroke="#94a3b8" strokeWidth="0.6" />
        {/* subtle grid */}
        {Array.from({ length: 9 }).map((_, i) => (
          <line key={`v${i}`} x1={(i + 1) * 10} y1="1" x2={(i + 1) * 10} y2="91" stroke="#e2e8f0" strokeWidth="0.3" />
        ))}
        {Array.from({ length: 8 }).map((_, i) => (
          <line key={`h${i}`} x1="1" y1={(i + 1) * 10} x2="99" y2={(i + 1) * 10} stroke="#e2e8f0" strokeWidth="0.3" />
        ))}
        {items.map((it, i) => (
          <g key={i} transform={`translate(${it.x}, ${it.y})`}>
            <FurnitureArt type={it.type} w={it.w} h={it.h} />
          </g>
        ))}
      </svg>
    </div>
  )
}

const furnished = [
  { type: 'queen_bed', x: 6, y: 30, w: 34, h: 52 },
  { type: 'wardrobe', x: 62, y: 8, w: 30, h: 14 },
  { type: 'desk', x: 58, y: 60, w: 34, h: 22 },
  { type: 'nightstand', x: 44, y: 30, w: 12, h: 12 },
]

// A generic bedroom hero plan
const heroItems = furnished

// ---------------------------------------------------------------------------
// Sections
// ---------------------------------------------------------------------------
function SectionHeading({ eyebrow, title, subtitle }) {
  return (
    <motion.div
      className="mx-auto max-w-2xl text-center"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      {eyebrow && <p className="text-xs font-semibold uppercase tracking-widest text-brand-300">{eyebrow}</p>}
      <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{title}</h2>
      {subtitle && <p className="mt-3 text-slate-300">{subtitle}</p>}
    </motion.div>
  )
}

function Faq() {
  const [open, setOpen] = useState(0)
  return (
    <div className="mx-auto mt-10 max-w-3xl divide-y divide-slate-800 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur">
      {faqs.map((f, i) => {
        const isOpen = open === i
        return (
          <div key={i}>
            <button
              onClick={() => setOpen(isOpen ? -1 : i)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-slate-800/50"
              aria-expanded={isOpen}
            >
              <span className="font-semibold text-ink">{f.q}</span>
              <motion.span animate={{ rotate: isOpen ? 45 : 0 }} className="text-xl text-brand-300">
                +
              </motion.span>
            </button>
            <motion.div
              initial={false}
              animate={{ height: isOpen ? 'auto' : 0, opacity: isOpen ? 1 : 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <p className="px-5 pb-5 text-sm text-slate-300">{f.a}</p>
            </motion.div>
          </div>
        )
      })}
    </div>
  )
}

export default function Landing() {
  return (
    <div className="relative overflow-hidden">
      {/* cinematic interior backdrop behind the hero */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[620px] overflow-hidden">
        <InteriorScene className="h-full w-full opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/40 via-slate-950/70 to-slate-950" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        {/* ---------------------------------------------------------------- HERO */}
        <section className="grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.span
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-3 py-1 text-xs font-semibold text-brand-300"
            >
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-400" /> Powered by Claude
            </motion.span>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight text-ink sm:text-5xl">
              Design your dream room with{' '}
              <span className="bg-gradient-to-r from-brand-300 via-brand-400 to-ember-400 bg-[length:200%_auto] bg-clip-text text-transparent animate-shimmer">
                Artificial Intelligence
              </span>
            </h1>
            <p className="mt-4 text-lg text-slate-300">
              Enter your dimensions and style, and get a smart furniture layout in seconds. Rearrange it on an
              interactive floor plan, see it in <span className="font-semibold text-brand-300">stunning 3D</span>, or
              scan your actual room for tailored advice.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/signup" className="btn-primary text-base">
                Get started — it's free
              </Link>
              <a href="#how" className="btn-secondary text-base">
                Watch how it works
              </a>
            </div>
            <div className="mt-6 flex items-center gap-4 text-xs text-slate-400">
              <span className="flex -space-x-2">
                {['from-brand-300 to-brand-500', 'from-ember-400 to-brand-400', 'from-brand-400 to-ember-500'].map((g, i) => (
                  <span key={i} className={`h-6 w-6 rounded-full bg-gradient-to-br ${g} ring-2 ring-slate-950`} />
                ))}
              </span>
              Loved by renters, stagers & studio dwellers
            </div>
          </motion.div>

          {/* illustrated hero plan — gently floating */}
          <motion.div
            initial={{ opacity: 0, y: 30, rotateX: 8 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            style={{ perspective: 1000 }}
          >
            <div className="card overflow-hidden p-4 shadow-2xl shadow-brand-900/30 animate-float">
              <div className="rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 p-3">
                <svg viewBox="0 0 100 92" className="w-full">
                  <rect x="1" y="1" width="98" height="90" rx="3" fill="#f8fafc" stroke="#94a3b8" strokeWidth="0.6" />
                  {heroItems.map((it, i) => (
                    <motion.g
                      key={i}
                      initial={{ opacity: 0, scale: 0.6 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.5 + i * 0.15, type: 'spring', stiffness: 200, damping: 18 }}
                      style={{ transformOrigin: `${it.x + it.w / 2}px ${it.y + it.h / 2}px` }}
                    >
                      <g transform={`translate(${it.x}, ${it.y})`}>
                        <FurnitureArt type={it.type} w={it.w} h={it.h} />
                      </g>
                    </motion.g>
                  ))}
                </svg>
              </div>
              <p className="mt-3 text-center text-xs text-slate-400">A bedroom laid out by AI in seconds</p>
            </div>
          </motion.div>
        </section>

        {/* ------------------------------------------------------------ FEATURES */}
        <section className="py-16">
          <SectionHeading
            eyebrow="Features"
            title="Everything you need to plan a beautiful space"
            subtitle="Premium tools that make interior planning feel effortless."
          />
          <motion.div
            className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.1 } } }}
          >
            {features.map((f) => (
              <motion.div
                key={f.title}
                variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -6, scale: 1.02 }}
                className="card p-6 transition hover:border-brand-500/40 hover:shadow-2xl hover:shadow-brand-900/30"
              >
                <div className="text-2xl">{f.icon}</div>
                <h3 className="mt-3 text-base font-bold text-ink">{f.title}</h3>
                <p className="mt-2 text-sm text-slate-300">{f.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* --------------------------------------------------------- HOW IT WORKS */}
        <section id="how" className="scroll-mt-24 py-16">
          <SectionHeading eyebrow="How it works" title="From empty room to designed in four steps" />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <motion.div
                key={s.n}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.5, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="card relative overflow-hidden p-6"
              >
                <span className="text-4xl font-black text-brand-500/30">{s.n}</span>
                <h3 className="mt-2 font-bold text-ink">{s.title}</h3>
                <p className="mt-2 text-sm text-slate-300">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ---------------------------------------------- EXAMPLE TRANSFORMATIONS */}
        <section className="py-16">
          <SectionHeading
            eyebrow="See the difference"
            title="From empty to expertly arranged"
            subtitle="Drag the handle to reveal how AI furnishes a bare room."
          />
          <motion.div
            className="mx-auto mt-10 max-w-3xl"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <BeforeAfterSlider
              beforeLabel="Empty"
              afterLabel="AI-designed"
              before={<RoomPlanSvg items={[]} />}
              after={<RoomPlanSvg items={furnished} />}
            />
          </motion.div>
        </section>

        {/* ------------------------------------------------------------------ FAQ */}
        <section className="py-16">
          <SectionHeading eyebrow="FAQ" title="Questions, answered" />
          <Faq />
        </section>

        {/* ----------------------------------------------------------- FINAL CTA */}
        <section className="py-16">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="relative overflow-hidden rounded-3xl border border-brand-500/30 bg-gradient-to-br from-brand-600/20 via-slate-900 to-slate-900 p-10 text-center shadow-2xl"
          >
            <div className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full bg-brand-500/20 blur-3xl animate-drift-a" />
            <div className="pointer-events-none absolute -bottom-16 -right-16 h-64 w-64 rounded-full bg-ember-500/12 blur-3xl animate-drift-c" />
            <h2 className="relative text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              Ready to design your dream room?
            </h2>
            <p className="relative mt-3 text-slate-300">Join for free and get your first AI layout in under a minute.</p>
            <div className="relative mt-8 flex justify-center gap-3">
              <Link to="/signup" className="btn-primary text-base">
                Get started — it's free
              </Link>
              <Link to="/signin" className="btn-secondary text-base">
                Sign in
              </Link>
            </div>
          </motion.div>
        </section>
      </div>

      {/* -------------------------------------------------------------- FOOTER */}
      <footer className="border-t border-slate-800/80 bg-slate-950/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-slate-400 sm:flex-row sm:px-6">
          <div className="flex items-center gap-2 font-semibold text-slate-200">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand-600 text-white">A</span>
            AI Room Planner
          </div>
          <p>Design your dream room with Artificial Intelligence.</p>
          <p>© {new Date().getFullYear()} AI Room Planner</p>
        </div>
      </footer>
    </div>
  )
}
