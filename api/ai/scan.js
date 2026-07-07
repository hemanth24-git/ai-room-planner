import { anthropic, MODEL, extractJson, requireKey, textFrom } from '../_lib/claude.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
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

    const text = textFrom(msg)
    const parsed = extractJson(text)
    if (!parsed) {
      return res.status(502).json({ error: 'AI returned malformed scan JSON.', raw: text })
    }
    res.status(200).json(parsed)
  } catch (err) {
    console.error('scan error', err?.message)
    res.status(500).json({ error: err?.message || 'AI room scan failed.' })
  }
}
