import type { ActiveGesture, FistAction, GestureDefinition, ThumbsUpAction } from '../types/gesture';

export const GESTURES: GestureDefinition[] = [
  {
    id: 'draw',
    emoji: '☝️',
    name: 'Index finger',
    action: 'Draw',
    description: 'Point your index finger up — the brush follows your fingertip.',
    tip: 'Keep your other fingers curled in.',
  },
  {
    id: 'hover',
    emoji: '✌️',
    name: 'Two fingers',
    action: 'Move cursor',
    description: 'Raise index + middle finger to lift the pen and reposition.',
    tip: 'Use it to jump between parts of your drawing.',
  },
  {
    id: 'fist',
    emoji: '✊',
    name: 'Closed fist',
    action: 'Erase',
    description: 'Make a fist and sweep across the canvas to erase.',
    tip: 'Can be switched to “pause” in settings.',
  },
  {
    id: 'palm',
    emoji: '🖐️',
    name: 'Open palm',
    action: 'Pause',
    description: 'Show your open hand to stop everything and rest.',
    tip: 'Nothing on the canvas changes while paused.',
  },
  {
    id: 'thumbsUp',
    emoji: '👍',
    name: 'Thumbs up',
    action: 'Undo',
    description: 'Give a thumbs up to undo your last stroke.',
    tip: 'Hold briefly — it fires once, then cools down.',
  },
];

export const GESTURE_BY_ID: Record<ActiveGesture, GestureDefinition> = Object.fromEntries(
  GESTURES.map((g) => [g.id, g]),
) as Record<ActiveGesture, GestureDefinition>;

export const FIST_ACTION_LABEL: Record<FistAction, string> = { erase: 'Erase', pause: 'Pause' };
export const THUMBS_UP_ACTION_LABEL: Record<ThumbsUpAction, string> = {
  undo: 'Undo',
  redo: 'Redo',
  nextColor: 'Next colour',
};

/** Tuning for the gesture state machine. */
export const GESTURE_TIMING = {
  /** How long a new pose must be held before it becomes the active gesture. */
  switchDelayMs: 110,
  /** Entering draw mode is held a bit longer so the pen doesn't drop mid-transition. */
  drawEntryDelayMs: 160,
  /** One-shot gestures must be held this long to fire. */
  triggerHoldMs: 450,
  /** Minimum time between two one-shot triggers. */
  triggerCooldownMs: 1200,
  /** Hand missing for this long → gesture becomes `none`. */
  lostHandMs: 220,
} as const;
