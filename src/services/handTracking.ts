import { FilesetResolver, HandLandmarker, type HandLandmarkerResult } from '@mediapipe/tasks-vision';
import type { Landmark } from '../types/gesture';

/**
 * Thin wrapper around MediaPipe Tasks Vision HandLandmarker.
 *
 * Assets are served from /public/mediapipe (copied/downloaded by scripts/setup-mediapipe.mjs),
 * so the app does not depend on a CDN at runtime. If the local model is missing we fall back
 * to Google's official model bucket.
 */
const BASE = import.meta.env.BASE_URL;
const WASM_PATH = `${BASE}mediapipe/wasm`;
const LOCAL_MODEL = `${BASE}mediapipe/hand_landmarker.task`;
const REMOTE_MODEL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

export const HAND_CONNECTIONS: ReadonlyArray<readonly [number, number]> = HandLandmarker.HAND_CONNECTIONS.map(
  (c) => [c.start, c.end] as const,
);

export interface HandDetection {
  landmarks: Landmark[];
  handedness: 'Left' | 'Right' | 'Unknown';
  score: number;
}

let landmarkerPromise: Promise<HandLandmarker> | null = null;

async function create(delegate: 'GPU' | 'CPU', modelAssetPath: string): Promise<HandLandmarker> {
  const vision = await FilesetResolver.forVisionTasks(WASM_PATH);
  return HandLandmarker.createFromOptions(vision, {
    baseOptions: { modelAssetPath, delegate },
    runningMode: 'VIDEO',
    numHands: 1,
    minHandDetectionConfidence: 0.6,
    minHandPresenceConfidence: 0.6,
    minTrackingConfidence: 0.5,
  });
}

async function resolveModelPath(): Promise<string> {
  try {
    const res = await fetch(LOCAL_MODEL, { method: 'HEAD' });
    const type = res.headers.get('content-type') ?? '';
    // Dev servers answer unknown paths with index.html — make sure we really got the model.
    if (res.ok && !type.includes('text/html')) return LOCAL_MODEL;
  } catch {
    /* fall through to remote */
  }
  return REMOTE_MODEL;
}

/** Loads (once) and returns the shared HandLandmarker. GPU first, CPU fallback. */
export function loadHandLandmarker(): Promise<HandLandmarker> {
  if (!landmarkerPromise) {
    landmarkerPromise = (async () => {
      const model = await resolveModelPath();
      try {
        return await create('GPU', model);
      } catch (gpuError) {
        console.warn('[GESTUREVERSE] GPU delegate unavailable, using CPU.', gpuError);
        return create('CPU', model);
      }
    })().catch((err: unknown) => {
      landmarkerPromise = null; // allow retry
      throw err;
    });
  }
  return landmarkerPromise;
}

export function toDetection(result: HandLandmarkerResult): HandDetection | null {
  const landmarks = result.landmarks[0];
  if (!landmarks || landmarks.length < 21) return null;
  const category = result.handedness[0]?.[0];
  const name = category?.categoryName;
  return {
    landmarks,
    handedness: name === 'Left' || name === 'Right' ? name : 'Unknown',
    score: category?.score ?? 0,
  };
}
