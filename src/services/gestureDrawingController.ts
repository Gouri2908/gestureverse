import { ERASER_SCALE } from '../config/brush';
import type { Point, Tool } from '../types/drawing';
import type { GestureFrame, GestureSettings, ThumbsUpAction } from '../types/gesture';
import { normalizedToView, DEFAULT_MAPPING, type MappingOptions } from '../utils/coordinateMapping';
import { PointSmoother } from '../utils/smoothing';
import type { DrawingEngine } from './drawingEngine';

export type CursorMode = 'draw' | 'hover' | 'erase' | 'pause';

export interface CursorState {
  /** 0..1 position across the canvas. */
  x: number;
  y: number;
  mode: CursorMode;
  /** Brush/eraser diameter in canvas logical px. */
  size: number;
  /** True while the pose is changing — drawing is frozen. */
  transitioning: boolean;
}

export interface ControllerOutput {
  cursor: CursorState | null;
  action: ThumbsUpAction | null;
}

export interface BrushState {
  color: string;
  size: number;
}

type PointerSource = 'tip' | 'palm';

/**
 * Glue between gesture frames and the drawing engine. Pure logic (no React, no DOM), so the
 * interaction rules live in one place:
 *  - Draw only while the *stable* gesture is "draw" AND the current frame still agrees
 *    (frames where the pose is mid-change are skipped, so switching gestures never leaves marks).
 *  - Strokes end as soon as the stable gesture leaves draw/erase.
 *  - The pointer is One-Euro smoothed in screen space; the filter resets when the hand is lost
 *    or the pointer source changes (fingertip ↔ palm) so the cursor never "sweeps" across.
 */
export class GestureDrawingController {
  private smoother = new PointSmoother({ minCutoff: 1.4, beta: 2.5, derivativeCutoff: 1 });
  private source: PointerSource | null = null;
  private strokeTool: Tool | null = null;

  constructor(
    private readonly engine: DrawingEngine,
    private readonly mapping: MappingOptions = DEFAULT_MAPPING,
  ) {}

  update(frame: GestureFrame, now: number, brush: BrushState, settings: GestureSettings): ControllerOutput {
    const action = frame.triggered === 'thumbsUp' ? settings.thumbsUpAction : null;

    const mode: CursorMode | null =
      frame.stable === 'draw'
        ? 'draw'
        : frame.stable === 'hover'
          ? 'hover'
          : frame.stable === 'fist'
            ? settings.fistAction === 'erase'
              ? 'erase'
              : 'pause'
            : frame.stable === 'palm' || frame.stable === 'thumbsUp'
              ? 'pause'
              : null;

    // Leaving a drawing mode ends the stroke immediately.
    const wantTool: Tool | null = mode === 'draw' ? 'brush' : mode === 'erase' ? 'eraser' : null;
    if (this.strokeTool && this.strokeTool !== wantTool) this.finishStroke();

    if (!mode) {
      this.smoother.reset();
      this.source = null;
      return { cursor: null, action };
    }

    const source: PointerSource = mode === 'erase' || mode === 'pause' ? 'palm' : 'tip';
    const raw = source === 'tip' ? frame.indexTip : frame.palmCenter;
    if (!raw) {
      // Hand momentarily lost while the gesture rides through — hold position, don't draw.
      return { cursor: null, action };
    }
    if (source !== this.source) {
      this.smoother.reset();
      this.source = source;
    }

    const view = normalizedToView(raw.x, raw.y, this.mapping);
    const smooth = this.smoother.filter(view.x, view.y, now);
    const point: Point = { x: smooth.x * this.engine.width, y: smooth.y * this.engine.height };

    // Frame disagrees with the stable gesture → the user is changing pose. Freeze ink.
    const transitioning = frame.raw !== frame.stable;
    const size = mode === 'erase' ? Math.max(28, brush.size * ERASER_SCALE) : brush.size;

    if (wantTool && !transitioning) {
      if (this.strokeTool !== wantTool || !this.engine.isDrawing) {
        this.engine.beginStroke(point, wantTool, brush.color, size);
        this.strokeTool = wantTool;
      } else {
        this.engine.addPoint(point);
      }
    }

    return { cursor: { x: smooth.x, y: smooth.y, mode, size, transitioning }, action };
  }

  /** Call when tracking stops (camera off, leaving the studio). */
  release(): void {
    this.finishStroke();
    this.smoother.reset();
    this.source = null;
  }

  private finishStroke(): void {
    if (this.strokeTool) this.engine.endStroke();
    this.strokeTool = null;
  }
}
