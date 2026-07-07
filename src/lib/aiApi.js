// Thin client wrappers around the server-side proxy (never talks to Anthropic directly).

async function postJson(path, body) {
  const res = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  let data = null
  try {
    data = await res.json()
  } catch {
    // ignore parse error, handled below
  }
  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`)
  }
  return data
}

// room: { name, room_type, length, width, unit, style_preference, preferences }
// catalog: array from getCatalog(room_type)
export function generateLayout(room, catalog) {
  return postJson('/api/ai/layout', { room, catalog })
}

// imageBase64: raw base64 (no data: prefix), mediaType: e.g. 'image/jpeg'
export function scanRoomPhoto({ imageBase64, mediaType, roomType }) {
  return postJson('/api/ai/scan', { imageBase64, mediaType, roomType })
}

// Vision-based redesign brief. prefs: { roomType, style, palette, furniture, budget, extra }
// Returns { detected_room_type, style, summary, palette[], key_changes[], furniture[],
// lighting[], decor[], enhanced_prompt }. This is the text half of the redesign
// pipeline — feed enhanced_prompt to an image model later for photorealistic pixels.
export function redesignRoomPhoto({ imageBase64, mediaType, prefs }) {
  return postJson('/api/ai/redesign', { imageBase64, mediaType, prefs })
}
