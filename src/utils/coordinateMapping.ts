import type { Point } from '../types/drawing';

export interface MappingOptions {
  /** Mirror horizontally so moving your hand right moves the cursor right (selfie view). */
  mirror: boolean;
  /**
   * Fraction of the camera frame ignored on each edge. The fingertip rarely reaches the very
   * edge of the frame (the hand would leave it), so the usable zone is stretched to fill the canvas.
   */
  margin: number;
}

export const DEFAULT_MAPPING: MappingOptions = { mirror: true, margin: 0.12 };

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Normalized camera coordinate → 0..1 "screen" coordinate (mirrored + margin-stretched). */
export function normalizedToView(nx: number, ny: number, opts: MappingOptions = DEFAULT_MAPPING): Point {
  const x = opts.mirror ? 1 - nx : nx;
  const span = 1 - opts.margin * 2;
  return { x: clamp01((x - opts.margin) / span), y: clamp01((ny - opts.margin) / span) };
}

/** Normalized camera coordinate → canvas pixel coordinate in the canvas's logical space. */
export function normalizedToCanvas(
  nx: number,
  ny: number,
  size: { width: number; height: number },
  opts: MappingOptions = DEFAULT_MAPPING,
): Point {
  const v = normalizedToView(nx, ny, opts);
  return { x: v.x * size.width, y: v.y * size.height };
}

/** Client (DOM) coordinates → canvas logical coordinates, for mouse / pen input. */
export function clientToCanvas(
  clientX: number,
  clientY: number,
  rect: DOMRect,
  size: { width: number; height: number },
): Point {
  return {
    x: ((clientX - rect.left) / rect.width) * size.width,
    y: ((clientY - rect.top) / rect.height) * size.height,
  };
}
