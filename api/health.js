import { MODEL } from './_lib/claude.js'

export default function handler(_req, res) {
  res.status(200).json({ ok: true, model: MODEL, hasKey: Boolean(process.env.ANTHROPIC_API_KEY) })
}
