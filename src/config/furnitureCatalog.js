// ============================================================================
// Room-type-specific furniture catalog.
// Each entry: { type, label, defaultWidth, defaultHeight, category, color }
// Dimensions are in feet (the app converts when the room uses meters).
// Extend freely — the palette + AI prompt both read from this config.
// ============================================================================

export const ROOM_TYPES = [
  { value: 'bedroom', label: 'Bedroom' },
  { value: 'living_room', label: 'Living Room / Hall' },
  { value: 'kitchen', label: 'Kitchen' },
  { value: 'office', label: 'Office' },
  { value: 'study', label: 'Study' },
  { value: 'dining_room', label: 'Dining Room' },
  { value: 'kids_room', label: 'Kids Room' },
]

export const STYLE_PREFERENCES = ['modern', 'minimalist', 'traditional', 'contemporary']

// Shared color palette by category so the floor plan stays readable.
export const CATEGORY_COLORS = {
  bed: '#c7d2fe',
  seating: '#bbf7d0',
  table: '#fde68a',
  storage: '#fbcfe8',
  appliance: '#bae6fd',
  decor: '#ddd6fe',
  work: '#fed7aa',
  fixture: '#e2e8f0',
}

function item(type, label, w, h, category) {
  return {
    type,
    label,
    defaultWidth: w,
    defaultHeight: h,
    category,
    color: CATEGORY_COLORS[category] || '#e2e8f0',
  }
}

export const FURNITURE_CATALOG = {
  bedroom: [
    item('single_bed', 'Single Bed', 3, 6.5, 'bed'),
    item('double_bed', 'Double Bed', 4.5, 6.5, 'bed'),
    item('queen_bed', 'Queen Bed', 5, 6.7, 'bed'),
    item('wardrobe', 'Wardrobe', 4, 2, 'storage'),
    item('study_table', 'Study Table', 4, 2, 'work'),
    item('nightstand', 'Nightstand', 1.5, 1.5, 'storage'),
    item('dresser', 'Dresser', 4, 1.7, 'storage'),
    item('chair', 'Chair', 1.6, 1.6, 'seating'),
  ],
  living_room: [
    item('sofa', 'Sofa', 7, 3, 'seating'),
    item('armchair', 'Armchair', 3, 3, 'seating'),
    item('coffee_table', 'Coffee Table', 4, 2, 'table'),
    item('tv_unit', 'TV Unit', 5, 1.5, 'storage'),
    item('bookshelf', 'Bookshelf', 3, 1, 'storage'),
    item('center_rug', 'Center Rug', 6, 4, 'decor'),
    item('side_table', 'Side Table', 1.5, 1.5, 'table'),
  ],
  kitchen: [
    item('kitchen_island', 'Kitchen Island', 5, 3, 'fixture'),
    item('counter', 'Counter', 6, 2, 'fixture'),
    item('dining_table', 'Dining Table', 5, 3, 'table'),
    item('stove', 'Stove', 2.5, 2, 'appliance'),
    item('refrigerator', 'Refrigerator', 2.5, 2.5, 'appliance'),
    item('sink', 'Sink', 2, 2, 'fixture'),
    item('cabinet', 'Cabinet', 3, 1.5, 'storage'),
  ],
  office: [
    item('desk', 'Desk', 5, 2.5, 'work'),
    item('office_chair', 'Office Chair', 2, 2, 'seating'),
    item('bookshelf', 'Bookshelf', 3, 1, 'storage'),
    item('filing_cabinet', 'Filing Cabinet', 1.5, 2, 'storage'),
    item('whiteboard', 'Whiteboard', 4, 0.5, 'work'),
    item('meeting_table', 'Meeting Table', 6, 3, 'table'),
  ],
  study: [
    item('desk', 'Desk', 5, 2.5, 'work'),
    item('study_chair', 'Study Chair', 1.8, 1.8, 'seating'),
    item('bookshelf', 'Bookshelf', 3, 1, 'storage'),
    item('reading_chair', 'Reading Chair', 2.5, 2.5, 'seating'),
    item('cabinet', 'Cabinet', 3, 1.5, 'storage'),
  ],
  dining_room: [
    item('dining_table', 'Dining Table', 6, 3.5, 'table'),
    item('dining_chair', 'Dining Chair', 1.6, 1.6, 'seating'),
    item('sideboard', 'Sideboard', 5, 1.5, 'storage'),
    item('china_cabinet', 'China Cabinet', 4, 1.5, 'storage'),
    item('bar_cart', 'Bar Cart', 2, 1.5, 'storage'),
  ],
  kids_room: [
    item('kids_bed', 'Kids Bed', 3, 6, 'bed'),
    item('bunk_bed', 'Bunk Bed', 3.5, 6.5, 'bed'),
    item('study_table', 'Study Table', 3.5, 2, 'work'),
    item('toy_storage', 'Toy Storage', 3, 1.5, 'storage'),
    item('wardrobe', 'Wardrobe', 3.5, 2, 'storage'),
    item('bookshelf', 'Bookshelf', 2.5, 1, 'storage'),
    item('play_rug', 'Play Rug', 5, 4, 'decor'),
  ],
}

export function getCatalog(roomType) {
  return FURNITURE_CATALOG[roomType] || FURNITURE_CATALOG.bedroom
}

// Look up catalog metadata for a type across ALL room types (AI may echo a type).
export function findCatalogItem(roomType, type) {
  const list = getCatalog(roomType)
  return (
    list.find((c) => c.type === type) ||
    Object.values(FURNITURE_CATALOG)
      .flat()
      .find((c) => c.type === type) ||
    null
  )
}

export function roomTypeLabel(value) {
  return ROOM_TYPES.find((r) => r.value === value)?.label || value
}
