// ============================================================================
// Shared Claude logic for the Vercel serverless functions in /api.
// The ANTHROPIC_API_KEY lives ONLY on the server (Vercel env var) and is never
// sent to the browser. Mirrors the local Express proxy in server/index.js.
// ============================================================================
import Anthropic from '@anthropic-ai/sdk'

export const MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6'
const API_KEY = process.env.ANTHROPIC_API_KEY

export const anthropic = new Anthropic({ apiKey: API_KEY })

// Pull the first {...} or [...] JSON block out of a possibly chatty response.
export function extractJson(text) {
  if (!text) return null
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i)
  const candidate = fence ? fence[1] : text
  const start = candidate.search(/[[{]/)
  if (start === -1) return null
  const open = candidate[start]
  const close = open === '{' ? '}' : ']'
  let depth = 0
  for (let i = start; i < candidate.length; i++) {
    const ch = candidate[i]
    if (ch === open) depth++
    else if (ch === close) {
      depth--
      if (depth === 0) {
        try {
          return JSON.parse(candidate.slice(start, i + 1))
        } catch {
          return null
        }
      }
    }
  }
  return null
}

// Guard: serverless functions return 500 if the key isn't configured.
export function requireKey(res) {
  if (!API_KEY) {
    res.status(500).json({ error: 'Server missing ANTHROPIC_API_KEY. Set it in your Vercel project env vars.' })
    return false
  }
  return true
}

export function textFrom(msg) {
  return msg.content.map((b) => (b.type === 'text' ? b.text : '')).join('')
}
