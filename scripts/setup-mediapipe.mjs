// Copies the MediaPipe WASM runtime out of node_modules and downloads the
// official Hand Landmarker model into /public so the app has no runtime
// dependency on a third-party CDN. Runs automatically on `npm install`.
import { cpSync, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const wasmSrc = join(root, 'node_modules/@mediapipe/tasks-vision/wasm');
const outDir = join(root, 'public/mediapipe');
const wasmOut = join(outDir, 'wasm');
const modelOut = join(outDir, 'hand_landmarker.task');
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

mkdirSync(wasmOut, { recursive: true });
if (existsSync(wasmSrc)) {
  cpSync(wasmSrc, wasmOut, { recursive: true });
  console.log('[mediapipe] WASM runtime copied to public/mediapipe/wasm');
} else {
  console.warn('[mediapipe] tasks-vision not installed yet; skipping WASM copy');
}

if (existsSync(modelOut) && statSync(modelOut).size > 1_000_000) {
  console.log('[mediapipe] hand_landmarker.task already present');
} else {
  try {
    const res = await fetch(MODEL_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    writeFileSync(modelOut, Buffer.from(await res.arrayBuffer()));
    console.log('[mediapipe] hand_landmarker.task downloaded');
  } catch (err) {
    console.warn(
      `[mediapipe] Could not download the model (${err.message}). ` +
        'The app will fall back to loading it from Google storage at runtime.',
    );
  }
}
