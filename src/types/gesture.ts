/** A single normalized landmark as produced by MediaPipe (x/y in 0..1, z relative depth). */
export interface Landmark {
  x: number;
  y: number;
  z: number;
}

/** The gestures GESTUREVERSE understands. `none` = no hand or an unrecognized pose. */
export type GestureType = 'draw' | 'hover' | 'fist' | 'palm' | 'thumbsUp' | 'none';

/** Gestures that can be performed (everything except `none`). */
export type ActiveGesture = Exclude<GestureType, 'none'>;

export type FistAction = 'erase' | 'pause';
export type ThumbsUpAction = 'undo' | 'redo' | 'nextColor';

export interface GestureSettings {
  fistAction: FistAction;
  thumbsUpAction: ThumbsUpAction;
}

/** Output of one recognition step: the debounced gesture plus where the hand is pointing. */
export interface GestureFrame {
  /** Debounced gesture the app acts on. */
  stable: GestureType;
  /** Per-frame raw classification (used to freeze drawing during transitions). */
  raw: GestureType;
  /** True for exactly one frame when a one-shot gesture (thumbs up) fires. */
  triggered: ActiveGesture | null;
  /** Index finger tip, normalized video coords. */
  indexTip: Landmark | null;
  /** Palm centre, normalized video coords (eraser position). */
  palmCenter: Landmark | null;
  /** Normalized palm size, used to scale the eraser. */
  palmSize: number;
}

export interface GestureDefinition {
  id: ActiveGesture;
  emoji: string;
  name: string;
  action: string;
  description: string;
  tip: string;
}
