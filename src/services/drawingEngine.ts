import { CANVAS_SIZE } from '../config/brush';
import type { DrawingSnapshot, Point, Stroke, Tool } from '../types/drawing';

const MAX_HISTORY = 100;
/** Ignore points closer than this to the previous one (logical px) — removes micro-jitter. */
const MIN_POINT_DISTANCE = 1.5;

type Listener = () => void;

/**
 * Vector-backed canvas drawing engine.
 *
 * Every stroke is stored as a list of points, so undo/redo/clear are exact and the artwork is
 * resolution-independent. Live strokes are painted incrementally (one smoothed curve segment per
 * point); a full repaint only happens on history changes.
 *
 * The canvas is transparent — the paper colour lives behind it — so the eraser can use
 * `destination-out` and exports composite onto the paper colour.
 */
export class DrawingEngine {
  readonly width = CANVAS_SIZE.width;
  readonly height = CANVAS_SIZE.height;

  private ctx: CanvasRenderingContext2D | null = null;
  private strokes: Stroke[] = [];
  private undoStack: Stroke[][] = [];
  private redoStack: Stroke[][] = [];
  private active: Stroke | null = null;
  private nextId = 1;
  private listeners = new Set<Listener>();
  private snapshot: DrawingSnapshot = { canUndo: false, canRedo: false, strokeCount: 0, isDrawing: false };

  attach(canvas: HTMLCanvasElement): void {
    canvas.width = this.width;
    canvas.height = this.height;
    this.ctx = canvas.getContext('2d');
    this.repaint();
  }

  detach(): void {
    this.ctx = null;
  }

  /* ---------------------------------------------------------------- strokes */

  beginStroke(point: Point, tool: Tool, color: string, size: number): void {
    if (this.active) this.endStroke();
    this.active = { id: this.nextId++, tool, color, size, points: [point] };
    this.paintDot(this.active, point);
    this.emit();
  }

  addPoint(point: Point): void {
    const s = this.active;
    if (!s) return;
    const last = s.points[s.points.length - 1]!;
    if (Math.hypot(point.x - last.x, point.y - last.y) < MIN_POINT_DISTANCE) return;
    s.points.push(point);
    this.paintLatestSegment(s);
  }

  endStroke(): void {
    const s = this.active;
    if (!s) return;
    this.active = null;
    this.paintTail(s);
    this.pushHistory();
    this.strokes = [...this.strokes, s];
    this.emit();
  }

  /** Abandon the in-progress stroke (e.g. hand lost mid-gesture with a single dot). */
  cancelStroke(): void {
    if (!this.active) return;
    this.active = null;
    this.repaint();
    this.emit();
  }

  get isDrawing(): boolean {
    return this.active !== null;
  }

  /* ---------------------------------------------------------------- history */

  undo(): boolean {
    if (this.active) this.endStroke();
    const prev = this.undoStack.pop();
    if (!prev) return false;
    this.redoStack.push(this.strokes);
    this.strokes = prev;
    this.repaint();
    this.emit();
    return true;
  }

  redo(): boolean {
    const next = this.redoStack.pop();
    if (!next) return false;
    this.undoStack.push(this.strokes);
    this.strokes = next;
    this.repaint();
    this.emit();
    return true;
  }

  /** Clears the canvas. Undoable. */
  clear(): void {
    if (this.active) this.active = null;
    if (this.strokes.length === 0) return;
    this.pushHistory();
    this.strokes = [];
    this.repaint();
    this.emit();
  }

  /** Clears canvas and wipes all history. Not undoable. */
  reset(): void {
    this.active = null;
    this.strokes = [];
    this.undoStack = [];
    this.redoStack = [];
    this.repaint();
    this.emit();
  }

  private pushHistory(): void {
    this.undoStack.push(this.strokes);
    if (this.undoStack.length > MAX_HISTORY) this.undoStack.shift();
    this.redoStack = [];
  }

  /* ---------------------------------------------------------------- export */

  /** Renders the artwork onto a paper-coloured background and returns a PNG blob. */
  exportPng(background: string): Promise<Blob> {
    const out = document.createElement('canvas');
    out.width = this.width;
    out.height = this.height;
    const octx = out.getContext('2d');
    if (!octx) return Promise.reject(new Error('Canvas 2D context unavailable'));
    // Render strokes on a transparent layer first so the eraser only removes ink, not paper.
    const layer = document.createElement('canvas');
    layer.width = this.width;
    layer.height = this.height;
    const lctx = layer.getContext('2d');
    if (!lctx) return Promise.reject(new Error('Canvas 2D context unavailable'));
    for (const s of this.strokes) this.paintStroke(lctx, s);
    octx.fillStyle = background;
    octx.fillRect(0, 0, this.width, this.height);
    octx.drawImage(layer, 0, 0);
    return new Promise((resolve, reject) =>
      out.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG export failed'))), 'image/png'),
    );
  }

  /* ---------------------------------------------------------------- subscription (useSyncExternalStore) */

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getSnapshot = (): DrawingSnapshot => this.snapshot;

  private emit(): void {
    const next: DrawingSnapshot = {
      canUndo: this.undoStack.length > 0 || this.active !== null,
      canRedo: this.redoStack.length > 0,
      strokeCount: this.strokes.length,
      isDrawing: this.active !== null,
    };
    const prev = this.snapshot;
    if (
      prev.canUndo === next.canUndo &&
      prev.canRedo === next.canRedo &&
      prev.strokeCount === next.strokeCount &&
      prev.isDrawing === next.isDrawing
    ) {
      return;
    }
    this.snapshot = next;
    this.listeners.forEach((l) => l());
  }

  /* ---------------------------------------------------------------- painting */

  private repaint(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    ctx.clearRect(0, 0, this.width, this.height);
    for (const s of this.strokes) this.paintStroke(ctx, s);
    if (this.active) this.paintStroke(ctx, this.active);
  }

  private applyStyle(ctx: CanvasRenderingContext2D, s: Stroke): void {
    ctx.globalCompositeOperation = s.tool === 'eraser' ? 'destination-out' : 'source-over';
    ctx.strokeStyle = s.color;
    ctx.fillStyle = s.color;
    ctx.lineWidth = s.size;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }

  private paintDot(s: Stroke, p: Point): void {
    const ctx = this.ctx;
    if (!ctx) return;
    this.applyStyle(ctx, s);
    ctx.beginPath();
    ctx.arc(p.x, p.y, s.size / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  }

  /**
   * Paints the newest segment using the midpoint quadratic technique: each segment runs from the
   * midpoint of (p[n-2], p[n-1]) to the midpoint of (p[n-1], p[n]) with p[n-1] as the control
   * point. Consecutive segments share tangents, giving a continuous smooth curve.
   */
  private paintLatestSegment(s: Stroke): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const pts = s.points;
    const n = pts.length;
    if (n < 2) return;
    this.applyStyle(ctx, s);
    ctx.beginPath();
    if (n === 2) {
      const a = pts[0]!;
      const b = pts[1]!;
      ctx.moveTo(a.x, a.y);
      ctx.lineTo((a.x + b.x) / 2, (a.y + b.y) / 2);
    } else {
      const a = pts[n - 3]!;
      const b = pts[n - 2]!;
      const c = pts[n - 1]!;
      ctx.moveTo((a.x + b.x) / 2, (a.y + b.y) / 2);
      ctx.quadraticCurveTo(b.x, b.y, (b.x + c.x) / 2, (b.y + c.y) / 2);
    }
    ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
  }

  /** Incremental painting stops at the last midpoint; finish the curve to the final point. */
  private paintTail(s: Stroke): void {
    const ctx = this.ctx;
    const n = s.points.length;
    if (!ctx || n < 2) return;
    const b = s.points[n - 2]!;
    const c = s.points[n - 1]!;
    this.applyStyle(ctx, s);
    ctx.beginPath();
    ctx.moveTo((b.x + c.x) / 2, (b.y + c.y) / 2);
    ctx.lineTo(c.x, c.y);
    ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
  }

  private paintStroke(ctx: CanvasRenderingContext2D, s: Stroke): void {
    const pts = s.points;
    this.applyStyle(ctx, s);
    const first = pts[0];
    if (!first) return;
    if (pts.length === 1) {
      ctx.beginPath();
      ctx.arc(first.x, first.y, s.size / 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(first.x, first.y);
      for (let i = 1; i < pts.length - 1; i++) {
        const b = pts[i]!;
        const c = pts[i + 1]!;
        ctx.quadraticCurveTo(b.x, b.y, (b.x + c.x) / 2, (b.y + c.y) / 2);
      }
      const last = pts[pts.length - 1]!;
      ctx.lineTo(last.x, last.y);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
  }
}
