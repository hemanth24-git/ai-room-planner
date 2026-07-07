// ============================================================================
// Starter room presets. Drag one onto the form (or click) to instantly fill in
// dimensions, room type, and style — no manual typing needed. Images reuse the
// illustrated empty-room art from sampleRooms.
// ============================================================================
import { SAMPLE_ROOMS, svgToDataUrl } from './sampleRooms'

const svgOf = (id) => SAMPLE_ROOMS.find((s) => s.id === id)?.svg

export const ROOM_PRESETS = [
  {
    id: 'cozy_bedroom',
    name: 'Cozy Bedroom',
    room_type: 'bedroom',
    length: 12,
    width: 11,
    unit: 'ft',
    style_preference: 'modern',
    preferences: 'Bed facing the window, nightstands on both sides, reading corner.',
    image: svgToDataUrl(svgOf('bedroom')),
  },
  {
    id: 'family_hall',
    name: 'Family Living Hall',
    room_type: 'living_room',
    length: 18,
    width: 14,
    unit: 'ft',
    style_preference: 'contemporary',
    preferences: 'Sofa facing the TV unit, coffee table centered on a rug.',
    image: svgToDataUrl(svgOf('hall')),
  },
  {
    id: 'modern_kitchen',
    name: 'Modern Kitchen',
    room_type: 'kitchen',
    length: 14,
    width: 12,
    unit: 'ft',
    style_preference: 'minimalist',
    preferences: 'Island in the center, work triangle between sink, stove and fridge.',
    image: svgToDataUrl(svgOf('kitchen')),
  },
  {
    id: 'home_office',
    name: 'Home Office',
    room_type: 'office',
    length: 12,
    width: 10,
    unit: 'ft',
    style_preference: 'modern',
    preferences: 'Desk by the window for natural light, bookshelf on the back wall.',
    image: svgToDataUrl(svgOf('office')),
  },
]
