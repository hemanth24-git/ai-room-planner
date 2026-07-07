import { anthropic, MODEL, extractJson, requireKey, textFrom } from '../_lib/claude.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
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

    const text = textFrom(msg)
    const parsed = extractJson(text)
    if (!parsed || !Array.isArray(parsed.items)) {
      return res.status(502).json({ error: 'AI returned malformed layout JSON.', raw: text })
    }
    res.status(200).json({ items: parsed.items, rationale: parsed.rationale || '' })
  } catch (err) {
    console.error('layout error', err?.message)
    res.status(500).json({ error: err?.message || 'AI layout generation failed.' })
  }
}
