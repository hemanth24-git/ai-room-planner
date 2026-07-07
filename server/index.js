// ============================================================================
// AI Room Planner — server-side proxy for the Anthropic Claude API.
// The ANTHROPIC_API_KEY lives ONLY here and is never sent to the browser.
// Exposes:
//   POST /api/ai/layout  -> text-based furniture layout generation
//   POST /api/ai/scan    -> vision-based room photo analysis
//   GET  /api/health
// ============================================================================
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import Anthropic from '@anthropic-ai/sdk'

dotenv.config()

const PORT = process.env.PORT || 8787
const MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6'
const API_KEY = process.env.ANTHROPIC_API_KEY

if (!API_KEY) {
  console.warn(
    '\n[warn] ANTHROPIC_API_KEY is not set. AI endpoints will return 500 until you add it to .env\n'
  )
}

const anthropic = new Anthropic({ apiKey: API_KEY })

const app = express()
app.use(cors())
app.use(express.json({ limit: '25mb' })) // room photos are sent as base64

// --- Helpers ---------------------------------------------------------------

// Pull the first {...} or [...] JSON block out of a possibly chatty response.
function extractJson(text) {
  if (!text) return null
  // Prefer fenced ```json blocks
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i)
  const candidate = fence ? fence[1] : text
  const start = candidate.search(/[[{]/)
  if (start === -1) return null
  // Walk to the matching closing bracket.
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

function requireKey(res) {
  if (!API_KEY) {
    res.status(500).json({ error: 'Server missing ANTHROPIC_API_KEY. Add it to .env and restart.' })
    return false
  }
  return true
}

// --- Health ----------------------------------------------------------------
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, model: MODEL, hasKey: Boolean(API_KEY) })
})

// --- Text layout generation ------------------------------------------------
app.post('/api/ai/layout', async (req, res) => {
  if (!requireKey(res)) return
  try {
    const { room, catalog } = req.body || {}
    if (!room || !room.length || !room.width) {
      return res.status(400).json({ error: 'Missing room dimensions.' })
    }

    const allowed = (catalog || [])
      .map((c) => `- ${c.type} (label "${c.label}", default ${c.defaultWidth}x${c.defaultHeight} ${room.unit})`)
      .join('\n')

    const system = `You are an expert interior designer. You lay out furniture on a top-down 2D floor plan.
Coordinates: origin (0,0) is the TOP-LEFT corner of the room. x increases to the right, y increases downward.
Units are the same as the room (${room.unit}). x,y is the TOP-LEFT corner of each furniture item's bounding box.
Rules:
1. Use ONLY furniture types from the provided catalog list.
2. Every item must fit fully inside the room: 0 <= x, x+width <= roomLength, 0 <= y, y+height <= roomWidth.
3. Avoid overlaps between items. Leave sensible walking clearance.
4. rotation is one of 0, 90, 180, 270 (degrees). Width/height are the UN-rotated footprint.
5. Choose a realistic, functional arrangement for the room type and style.
6. SCALE FURNITURE TO THE ROOM. The catalog "default" sizes assume a small ~12x12 room. For larger rooms, increase each item's width/height proportionally so the space feels furnished, not empty — a large hall should have a generously sized sofa, a big rug, wide media units, etc. As a rule of thumb, no single primary piece should occupy less than ~8-12% of the shorter wall, and large rooms should use multiple/large pieces to fill the floor comfortably (aim to cover roughly 40-60% of the floor area in total). Never leave furniture looking tiny in a big room.`

    const user = `Room to design:
- name: ${room.name}
- type: ${room.room_type}
- dimensions (length x width): ${room.length} x ${room.width} ${room.unit}
- style: ${room.style_preference || 'unspecified'}
- extra preferences: ${room.preferences || 'none'}

Available furniture catalog (type -> default size):
${allowed}

Return ONLY valid JSON (no prose) in exactly this shape:
{
  "items": [
    { "type": "<catalog type>", "label": "<short label>", "x": <number>, "y": <number>, "width": <number>, "height": <number>, "rotation": 0 }
  ],
  "rationale": "<2-4 sentence explanation of the key placement decisions>"
}`

    const msg = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 2000,
      system,
      messages: [{ role: 'user', content: user }],
    })

    const text = msg.content.map((b) => (b.type === 'text' ? b.text : '')).join('')
    const parsed = extractJson(text)
    if (!parsed || !Array.isArray(parsed.items)) {
      return res.status(502).json({ error: 'AI returned malformed layout JSON.', raw: text })
    }
    res.json({ items: parsed.items, rationale: parsed.rationale || '' })
  } catch (err) {
    console.error('layout error', err?.message)
    res.status(500).json({ error: err?.message || 'AI layout generation failed.' })
  }
})

// --- Vision-based room scan -------------------------------------------------
app.post('/api/ai/scan', async (req, res) => {
  if (!requireKey(res)) return
  try {
    const { imageBase64, mediaType, roomType } = req.body || {}
    if (!imageBase64) return res.status(400).json({ error: 'Missing image data.' })

    const system = `You are an expert interior designer analyzing a photograph of a real room.
Identify the room, existing furniture, and give practical, spatial rearrangement / addition advice
that references visible landmarks (windows, doors, walls, corners).`

    const user = `The user says this room is a "${roomType || 'unknown'}".
Analyze the photo and return ONLY valid JSON in this shape:
{
  "detected_room_type": "<your best guess>",
  "existing_furniture": ["<item>", "..."],
  "suggestions": [
    { "title": "<short action>", "detail": "<1-2 sentences referencing a visible landmark>", "landmark": "<e.g. 'left of window'>" }
  ],
  "summary": "<2-3 sentence overall assessment>"
}`

    const msg = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 1500,
      system,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: { type: 'base64', media_type: mediaType || 'image/jpeg', data: imageBase64 },
            },
            { type: 'text', text: user },
          ],
        },
      ],
    })

    const text = msg.content.map((b) => (b.type === 'text' ? b.text : '')).join('')
    const parsed = extractJson(text)
    if (!parsed) {
      return res.status(502).json({ error: 'AI returned malformed scan JSON.', raw: text })
    }
    res.json(parsed)
  } catch (err) {
    console.error('scan error', err?.message)
    res.status(500).json({ error: err?.message || 'AI room scan failed.' })
  }
})

// --- Vision-based redesign brief -------------------------------------------
// Takes a photo of a real room + the user's style preferences and returns a
// structured redesign "design brief": palette (with hex), key changes,
// furniture / lighting / decor recommendations, and an enhanced prompt that a
// downstream image model (OpenAI gpt-image-1, Imagen, etc.) could consume to
// render actual pixels. Claude does not produce images, so this endpoint is the
// text/analysis half of the redesign pipeline.
app.post('/api/ai/redesign', async (req, res) => {
  if (!requireKey(res)) return
  try {
    const { imageBase64, mediaType, prefs } = req.body || {}
    if (!imageBase64) return res.status(400).json({ error: 'Missing image data.' })
    const p = prefs || {}

    const system = `You are a world-class interior designer producing a concrete redesign brief from a photo of a real room.
You understand the existing room from the image, respect its architecture (windows, doors, walls, dimensions), and honour the user's stated preferences.
Return ONLY valid JSON. Every color MUST include a real hex code. Be specific and realistic — reference visible landmarks in the photo where relevant.`

    const user = `The user wants to redesign this room with these preferences:
- room type: ${p.roomType || 'infer from photo'}
- design style: ${p.style || 'your choice'}
- color palette direction: ${p.palette || 'your choice'}
- furniture preference: ${p.furniture || 'balanced'}
- budget: ${p.budget || 'medium'}
- extra requirements: ${p.extra || 'none'}

Analyse the photo and return ONLY valid JSON in exactly this shape:
{
  "detected_room_type": "<your best guess>",
  "style": "<the design style you're applying>",
  "summary": "<2-3 sentence vision for the redesigned space>",
  "palette": [ { "name": "<color name>", "hex": "#RRGGBB", "use": "<where it's used, e.g. walls, accent>" } ],
  "key_changes": [ { "title": "<short change>", "detail": "<1-2 sentences referencing the photo>" } ],
  "furniture": [ { "item": "<piece>", "detail": "<material / style / placement>", "est_cost": "<rough $ range for the budget tier>" } ],
  "lighting": [ "<lighting recommendation>" ],
  "decor": [ "<plants / art / textiles recommendation>" ],
  "enhanced_prompt": "<a single richly-detailed prompt (50-90 words) an image model could use to render this exact redesign photorealistically, describing style, palette, materials, furniture, lighting and mood>"
}`

    const msg = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 2500,
      system,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: { type: 'base64', media_type: mediaType || 'image/jpeg', data: imageBase64 },
            },
            { type: 'text', text: user },
          ],
        },
      ],
    })

    const text = msg.content.map((b) => (b.type === 'text' ? b.text : '')).join('')
    const parsed = extractJson(text)
    if (!parsed || !Array.isArray(parsed.palette)) {
      return res.status(502).json({ error: 'AI returned malformed redesign JSON.', raw: text })
    }
    res.json(parsed)
  } catch (err) {
    console.error('redesign error', err?.message)
    res.status(500).json({ error: err?.message || 'AI redesign failed.' })
  }
})

app.listen(PORT, () => {
  console.log(`[ai-room-planner] proxy listening on http://localhost:${PORT}  (model: ${MODEL})`)
})
