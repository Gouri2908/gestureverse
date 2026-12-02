import { GESTURE_TIMING } from '../config/gestures';
import type { ActiveGesture, GestureFrame, GestureType, Landmark } from '../types/gesture';

/* MediaPipe hand landmark indices */
const WRIST = 0;
const THUMB = { cmc: 1, mcp: 2, ip: 3, tip: 4 } as const;
const FINGERS = {
  index: { mcp: 5, pip: 6, dip: 7, tip: 8 },
  middle: { mcp: 9, pip: 10, dip: 11, tip: 12 },
  ring: { mcp: 13, pip: 14, dip: 15, tip: 16 },
  pinky: { mcp: 17, pip: 18, dip: 19, tip: 20 },
} as const;
type FingerName = keyof typeof FINGERS;

interface Vec {
  x: number;
  y: number;
}

/**
 * Landmark x/y are normalized independently to frame width/height. Multiply x by the aspect
 * ratio so distances and angles are measured in a uniform space.
 */
const at = (lm: Landmark[], i: number, aspect: number): Vec => {
  const p = lm[i]!;
  return { x: p.x * aspect, y: p.y };
};
const sub = (a: Vec, b: Vec): Vec => ({ x: a.x - b.x, y: a.y - b.y });
const len = (v: Vec): number => Math.hypot(v.x, v.y);
const dist = (a: Vec, b: Vec): number => len(sub(a, b));
const cosBetween = (a: Vec, b: Vec): number => {
  const d = len(a) * len(b);
  return d === 0 ? 1 : (a.x * b.x + a.y * b.y) / d;
};

export interface HandPose {
  extended: Record<FingerName, boolean>;
  thumbExtended: boolean;
  thumbUp: boolean;
  palmSize: number;
}

/**
 * A finger counts as extended when it is (a) roughly straight through the PIP joint and
 * (b) its tip is farther from the wrist than its PIP joint. Both tests are rotation-invariant,
 * so the hand doesn't have to be perfectly upright.
 */
function isFingerExtended(lm: Landmark[], f: (typeof FINGERS)[FingerName], aspect: number): boolean {
  const wrist = at(lm, WRIST, aspect);
  const mcp = at(lm, f.mcp, aspect);
  const pip = at(lm, f.pip, aspect);
  const tip = at(lm, f.tip, aspect);
  const straight = cosBetween(sub(pip, mcp), sub(tip, pip)) > 0.55;
  const reaching = dist(wrist, tip) > dist(wrist, pip) * 1.12;
  return straight && reaching;
}

export function analyzePose(lm: Landmark[], aspect: number): HandPose {
  const wrist = at(lm, WRIST, aspect);
  const palmSize = dist(wrist, at(lm, FINGERS.middle.mcp, aspect)) || 1e-6;

  const extended = {
    index: isFingerExtended(lm, FINGERS.index, aspect),
    middle: isFingerExtended(lm, FINGERS.middle, aspect),
    ring: isFingerExtended(lm, FINGERS.ring, aspect),
    pinky: isFingerExtended(lm, FINGERS.pinky, aspect),
  };

  const thumbTip = at(lm, THUMB.tip, aspect);
  const thumbIp = at(lm, THUMB.ip, aspect);
  const thumbMcp = at(lm, THUMB.mcp, aspect);
  const indexMcp = at(lm, FINGERS.index.mcp, aspect);
  const thumbStraight = cosBetween(sub(thumbIp, thumbMcp), sub(thumbTip, thumbIp)) > 0.6;
  const thumbExtended = thumbStraight && dist(thumbTip, indexMcp) > palmSize * 0.55;

  // Thumbs up: thumb points upward (image y decreases), more vertical than horizontal,
  // and clearly sticks out above the curled fingers.
  const thumbDir = sub(thumbTip, thumbMcp);
  const highestKnuckle = Math.min(
    at(lm, FINGERS.index.pip, aspect).y,
    at(lm, FINGERS.middle.pip, aspect).y,
  );
  const thumbUp =
    thumbExtended &&
    thumbDir.y < 0 &&
    Math.abs(thumbDir.y) > Math.abs(thumbDir.x) * 1.1 &&
    thumbTip.y < highestKnuckle - palmSize * 0.25;

  return { extended, thumbExtended, thumbUp, palmSize };
}

/** Single-frame classification. */
export function classifyPose(pose: HandPose): GestureType {
  const { index, middle, ring, pinky } = pose.extended;
  const count = [index, middle, ring, pinky].filter(Boolean).length;

  if (count === 0) return pose.thumbUp ? 'thumbsUp' : 'fist';
  // Open palm. Allow one finger to be missed (often the pinky) when the thumb is out too.
  if (count === 4 || (count === 3 && pose.thumbExtended && middle && ring)) return 'palm';
  if (index && middle && !ring && !pinky) return 'hover';
  if (index && !middle && !ring && !pinky) return 'draw';
  return 'none';
}

const ONE_SHOT: ReadonlySet<GestureType> = new Set<GestureType>(['thumbsUp']);

/**
 * Turns noisy per-frame classifications into a stable gesture stream.
 *  - A new pose must persist for `switchDelayMs` (longer for draw) before it becomes active.
 *  - One-shot gestures (thumbs up) fire once after `triggerHoldMs`, then cool down and must be
 *    released before they can fire again.
 *  - A briefly-lost hand doesn't immediately cancel the gesture.
 */
export class GestureStabilizer {
  private stable: GestureType = 'none';
  private candidate: GestureType = 'none';
  private candidateSince = 0;
  private lastSeen = 0;
  private lastTrigger = -Infinity;
  private firedForCurrentHold = false;

  constructor(private readonly timing = GESTURE_TIMING) {}

  update(raw: GestureType, handVisible: boolean, now: number): { stable: GestureType; triggered: ActiveGesture | null } {
    if (handVisible) this.lastSeen = now;
    else if (now - this.lastSeen < this.timing.lostHandMs) raw = this.stable; // ride through dropouts

    if (raw !== this.candidate) {
      this.candidate = raw;
      this.candidateSince = now;
    }

    const held = now - this.candidateSince;
    const required =
      this.candidate === 'draw'
        ? this.timing.drawEntryDelayMs
        : ONE_SHOT.has(this.candidate)
          ? this.timing.triggerHoldMs
          : this.timing.switchDelayMs;

    if (this.candidate !== this.stable && held >= required) {
      this.stable = this.candidate;
      this.firedForCurrentHold = false;
    }

    let triggered: ActiveGesture | null = null;
    if (
      ONE_SHOT.has(this.stable) &&
      !this.firedForCurrentHold &&
      now - this.lastTrigger >= this.timing.triggerCooldownMs
    ) {
      triggered = this.stable as ActiveGesture;
      this.lastTrigger = now;
      this.firedForCurrentHold = true;
    }

    return { stable: this.stable, triggered };
  }

  reset(): void {
    this.stable = 'none';
    this.candidate = 'none';
    this.candidateSince = 0;
    this.firedForCurrentHold = false;
  }
}

/** Full recognizer: landmarks in, actionable GestureFrame out. */
export class GestureRecognizer {
  private stabilizer = new GestureStabilizer();

  process(landmarks: Landmark[] | null, aspect: number, now: number): GestureFrame {
    if (!landmarks) {
      const { stable, triggered } = this.stabilizer.update('none', false, now);
      return { stable, raw: 'none', triggered, indexTip: null, palmCenter: null, palmSize: 0 };
    }
    const pose = analyzePose(landmarks, aspect);
    const raw = classifyPose(pose);
    const { stable, triggered } = this.stabilizer.update(raw, true, now);

    const palmIdx = [WRIST, FINGERS.index.mcp, FINGERS.middle.mcp, FINGERS.ring.mcp, FINGERS.pinky.mcp];
    const palmCenter = palmIdx.reduce(
      (acc, i) => {
        const p = landmarks[i]!;
        return { x: acc.x + p.x / palmIdx.length, y: acc.y + p.y / palmIdx.length, z: 0 };
      },
      { x: 0, y: 0, z: 0 },
    );

    return {
      stable,
      raw,
      triggered,
      indexTip: landmarks[FINGERS.index.tip] ?? null,
      palmCenter,
      palmSize: pose.palmSize,
    };
  }

  reset(): void {
    this.stabilizer.reset();
  }
}
