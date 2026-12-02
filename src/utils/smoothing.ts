/**
 * One Euro Filter (Casiez et al., CHI 2012): adaptive low-pass filter that removes jitter
 * when the hand is slow and keeps latency low when it moves fast — ideal for fingertip drawing.
 */
class LowPass {
  private y: number | null = null;
  filter(x: number, alpha: number): number {
    this.y = this.y === null ? x : alpha * x + (1 - alpha) * this.y;
    return this.y;
  }
  last(): number | null {
    return this.y;
  }
  reset(): void {
    this.y = null;
  }
}

const alphaFor = (cutoff: number, dt: number): number => {
  const tau = 1 / (2 * Math.PI * cutoff);
  return 1 / (1 + tau / dt);
};

export interface OneEuroOptions {
  /** Lower = smoother at rest (more lag at low speed). */
  minCutoff: number;
  /** Higher = less lag on fast movements. */
  beta: number;
  derivativeCutoff: number;
}

export class OneEuroFilter {
  private x = new LowPass();
  private dx = new LowPass();
  private lastTime: number | null = null;

  constructor(private readonly opts: OneEuroOptions) {}

  filter(value: number, timestampMs: number): number {
    const prevTime = this.lastTime;
    this.lastTime = timestampMs;
    const prev = this.x.last();
    if (prevTime === null || prev === null) return this.x.filter(value, 1);
    const dt = Math.max((timestampMs - prevTime) / 1000, 1 / 240);
    const derivative = (value - prev) / dt;
    const edx = this.dx.filter(derivative, alphaFor(this.opts.derivativeCutoff, dt));
    const cutoff = this.opts.minCutoff + this.opts.beta * Math.abs(edx);
    return this.x.filter(value, alphaFor(cutoff, dt));
  }

  reset(): void {
    this.x.reset();
    this.dx.reset();
    this.lastTime = null;
  }
}

/** Two independent One Euro filters for a 2D point. */
export class PointSmoother {
  private fx: OneEuroFilter;
  private fy: OneEuroFilter;

  constructor(opts: OneEuroOptions = { minCutoff: 1.4, beta: 2.5, derivativeCutoff: 1 }) {
    this.fx = new OneEuroFilter(opts);
    this.fy = new OneEuroFilter(opts);
  }

  filter(x: number, y: number, t: number): { x: number; y: number } {
    return { x: this.fx.filter(x, t), y: this.fy.filter(y, t) };
  }

  reset(): void {
    this.fx.reset();
    this.fy.reset();
  }
}

export const distance = (a: { x: number; y: number }, b: { x: number; y: number }): number =>
  Math.hypot(a.x - b.x, a.y - b.y);
