# GESTUREVERSE

[![CI](https://github.com/Gouri2908/gestureverse/actions/workflows/ci.yml/badge.svg)](https://github.com/Gouri2908/gestureverse/actions/workflows/ci.yml)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![MediaPipe](https://img.shields.io/badge/MediaPipe-Hand%20Landmarker-0097A7)
![License: MIT](https://img.shields.io/badge/License-MIT-A78BFA)

> Your hands are the controller. Your imagination is the canvas.

**Live demo:** https://monumental-licorice-50bd3f.netlify.app

A browser-based drawing studio where you draw with your index finger in front of a webcam.
Real-time hand tracking runs **entirely on-device** with MediaPipe Tasks Vision; no footage is uploaded or stored.

## Quick start

```bash
npm install      # also copies the MediaPipe WASM runtime + downloads the hand model into public/mediapipe
npm run dev      # http://localhost:5173
npm run build    # type-check + production build into dist/
```

The camera needs a secure context: `localhost` or HTTPS.

## MediaPipe setup

`scripts/setup-mediapipe.mjs` (run automatically on `npm install`, or with `npm run setup:mediapipe`):

- copies `node_modules/@mediapipe/tasks-vision/wasm` → `public/mediapipe/wasm`
- downloads the official model
  `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`
  → `public/mediapipe/hand_landmarker.task`

The app therefore serves everything itself. If the local model is missing it falls back to the Google URL above.
The model tries the GPU delegate first and falls back to CPU.

## Gestures

| Gesture | Default action |
|---|---|
| ☝️ Index finger | Draw |
| ✌️ Index + middle | Move cursor (pen up) |
| ✊ Fist | Erase (configurable: pause) |
| 🖐️ Open palm | Pause |
| 👍 Thumbs up | Undo (configurable: redo / next colour) |

Stability: a pose must be held 110 ms (160 ms to start drawing) before it becomes active, ink freezes on
any frame where the pose disagrees with the active gesture, thumbs-up fires once per hold with a 1.2 s
cooldown, and brief tracking drop-outs (<220 ms) are ridden through. The fingertip is smoothed with a
One Euro filter. Timing lives in `src/config/gestures.ts`.

## Architecture

```
src/
  config/      gestures, brush & canvas constants
  data/        characters.ts – character registry (add characters here)
  services/    framework-free logic
    handTracking.ts              MediaPipe loader + result mapping
    gestureRecognition.ts        pose analysis, classifier, debouncing state machine
    gestureDrawingController.ts  gestures → strokes (pure, no DOM)
    drawingEngine.ts             vector stroke model, undo/redo, PNG export
  hooks/       useCamera, useHandTracking (rAF loop), useGestureRecognition, useDrawingEngine
  components/  UI (studio, landing, tutorial, guide, art/)
  pages/       Home, CharacterSelectionPage, DrawingStudio
  utils/       coordinate mapping (mirroring), smoothing, storage
```

Per-frame data never touches React state. Only gesture changes, hand presence and history flags re-render.

### Adding a character
Add an entry to `src/data/characters.ts` with an art component (see `components/art/`), or put licensed
artwork in `public/characters/` and set `imageUrl`. Routing, cards and the studio pick it up automatically.

## Privacy
Camera frames go only to a local `<video>` element and the on-device model. Nothing is recorded,
uploaded or stored, and no account is required. The camera is stopped when you turn it off, leave the studio, or close the page.

## Deployment
`netlify.toml` and `public/_redirects` are included: connect the repo in Netlify (build `npm run build`,
publish `dist`) and every push to `main` deploys automatically. Any static host with HTTPS works.

## License
[MIT](LICENSE)

## Disclaimer
Fan-made creative tool, not affiliated with Rockstar Games or Take-Two Interactive. Character names
belong to their owners; the included artwork is original illustration.
