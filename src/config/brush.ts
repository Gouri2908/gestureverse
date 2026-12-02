export const BASE_PALETTE = [
  '#1E1B4B', // ink
  '#7C3AED', // violet
  '#EC4899', // pink
  '#F97316', // sunset
  '#FACC15', // sun
  '#22C55E', // palm
  '#06B6D4', // ocean
] as const;

export const BRUSH = { min: 2, max: 48, default: 8 } as const;

/** Logical canvas resolution. Strokes are stored in these units, so they survive resizes. */
export const CANVAS_SIZE = { width: 1600, height: 1000 } as const;

/** Fist-eraser radius relative to brush size. */
export const ERASER_SCALE = 3;
