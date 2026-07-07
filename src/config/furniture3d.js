// ============================================================================
// 3D metadata for furniture: how tall each piece stands (in the same units as
// the floor plan — feet by default) and how it should be modeled.
//   shape: 'box' (default) | 'flat' (rugs) | 'seat' (has a backrest) | 'legs'
// The Room3D component reads this to extrude the 2D footprint into 3D.
// ============================================================================

// Per-type overrides.
const HEIGHTS = {
  // beds
  single_bed: 2, double_bed: 2, queen_bed: 2, kids_bed: 1.9, bunk_bed: 5.2,
  // seating
  sofa: 2.8, armchair: 2.8, chair: 3, office_chair: 3.2, study_chair: 3,
  reading_chair: 2.9, dining_chair: 3,
  // tables
  coffee_table: 1.4, side_table: 2, dining_table: 2.5, meeting_table: 2.5, study_table: 2.5,
  // storage
  wardrobe: 6.5, nightstand: 2, dresser: 3, bookshelf: 5.5, tv_unit: 1.8,
  filing_cabinet: 4, cabinet: 5, sideboard: 3, china_cabinet: 6, toy_storage: 3, bar_cart: 3,
  // work
  desk: 2.5, whiteboard: 4,
  // appliances / fixtures
  refrigerator: 5.8, stove: 3, sink: 3, counter: 3, kitchen_island: 3,
  // decor
  center_rug: 0.06, play_rug: 0.06,
}

const CATEGORY_HEIGHTS = {
  bed: 2, seating: 3, table: 2.4, storage: 4.5, appliance: 4, work: 2.5, fixture: 3, decor: 0.06,
}

const SHAPES = {
  center_rug: 'flat', play_rug: 'flat',
  sofa: 'seat', armchair: 'seat', chair: 'seat', office_chair: 'seat',
  study_chair: 'seat', reading_chair: 'seat', dining_chair: 'seat',
  coffee_table: 'legs', side_table: 'legs', dining_table: 'legs',
  meeting_table: 'legs', study_table: 'legs', desk: 'legs',
}

export function furnitureHeight(type, category) {
  return HEIGHTS[type] ?? CATEGORY_HEIGHTS[category] ?? 2.5
}

export function furnitureShape(type) {
  return SHAPES[type] || 'box'
}
