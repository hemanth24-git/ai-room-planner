import { anthropic, MODEL, extractJson, requireKey, textFrom } from '../_lib/claude.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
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

    const text = textFrom(msg)
    const parsed = extractJson(text)
    if (!parsed || !Array.isArray(parsed.palette)) {
      return res.status(502).json({ error: 'AI returned malformed redesign JSON.', raw: text })
    }
    res.status(200).json(parsed)
  } catch (err) {
    console.error('redesign error', err?.message)
    res.status(500).json({ error: err?.message || 'AI redesign failed.' })
  }
}
