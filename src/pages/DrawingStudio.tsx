import { AnimatePresence, motion, useIsPresent } from 'framer-motion';
import { MonitorSmartphone, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { DrawingCanvas, type DrawingCanvasHandle } from '../components/DrawingCanvas';
import { DrawingToolbar } from '../components/DrawingToolbar';
import { GestureGuide, actionLabel } from '../components/GestureGuide';
import { GestureTutorial } from '../components/GestureTutorial';
import { HelpDialog } from '../components/HelpDialog';
import { StudioSettings } from '../components/StudioSettings';
import { StudioTopBar } from '../components/StudioTopBar';
import { WebcamPreview, trackingStatus, type WebcamPreviewHandle } from '../components/WebcamPreview';
import { ConfirmDialog } from '../components/ui/Modal';
import { BASE_PALETTE, BRUSH } from '../config/brush';
import { GESTURE_BY_ID, THUMBS_UP_ACTION_LABEL } from '../config/gestures';
import { getCharacter } from '../data/characters';
import { useCamera } from '../hooks/useCamera';
import { useDrawingEngine } from '../hooks/useDrawingEngine';
import { useGestureRecognition } from '../hooks/useGestureRecognition';
import { useHandTracking, type TrackingFrame } from '../hooks/useHandTracking';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { GestureDrawingController } from '../services/gestureDrawingController';
import { loadHandLandmarker } from '../services/handTracking';
import type { Character } from '../types/character';
import type { Tool } from '../types/drawing';
import type { GestureSettings, ThumbsUpAction } from '../types/gesture';
import { STORAGE_KEYS, storage } from '../utils/storage';

const PAPER = '#FFFDF8';
const DEFAULT_SETTINGS: GestureSettings = { fistAction: 'erase', thumbsUpAction: 'undo' };

export default function DrawingStudioRoute() {
  const { characterId } = useParams();
  const character = getCharacter(characterId);
  if (!character) return <Navigate to="/characters" replace />;
  // key: a fresh studio (and canvas) per character
  return <DrawingStudio key={character.id} character={character} />;
}

function DrawingStudio({ character }: { character: Character }) {
  const palette = useMemo(() => [...character.palette, ...BASE_PALETTE.filter((c) => !character.palette.includes(c))], [character]);

  const [tool, setTool] = useState<Tool>('brush');
  const [color, setColor] = useState<string>(palette[0] ?? '#7C3AED');
  const [size, setSize] = useState<number>(BRUSH.default);
  const [showGuide, setShowGuide] = useState(true);
  const [settings, setSettingsState] = useState<GestureSettings>(() => ({ ...DEFAULT_SETTINGS, ...storage.get(STORAGE_KEYS.settings, {}) }));
  const [helpOpen, setHelpOpen] = useState(false);
  const [tutorialOpen, setTutorialOpen] = useState(() => !storage.get(STORAGE_KEYS.tutorialDone, false));
  const [confirm, setConfirm] = useState<'clear' | 'reset' | null>(null);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const [mobileNoticeDismissed, setMobileNoticeDismissed] = useState(false);
  const isSmall = useMediaQuery('(max-width: 767px)');

  const { engine, snapshot } = useDrawingEngine();
  const camera = useCamera();
  const gestures = useGestureRecognition();
  const canvasRef = useRef<DrawingCanvasHandle>(null);
  const webcamRef = useRef<WebcamPreviewHandle>(null);
  const controllerRef = useRef<GestureDrawingController | null>(null);
  if (!controllerRef.current) controllerRef.current = new GestureDrawingController(engine);

  // Latest values for the per-frame callback (avoids re-creating the tracking loop).
  const live = useRef({ color, size, settings, palette });
  live.current = { color, size, settings, palette };

  const setSettings = (s: GestureSettings) => {
    setSettingsState(s);
    storage.set(STORAGE_KEYS.settings, s);
  };

  const showToast = useCallback((text: string) => {
    setToast({ id: Date.now(), text });
  }, []);
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 1400);
    return () => window.clearTimeout(t);
  }, [toast]);

  const runAction = useCallback(
    (action: ThumbsUpAction) => {
      if (action === 'undo') showToast(engine.undo() ? '↩︎ Undo' : 'Nothing to undo');
      else if (action === 'redo') showToast(engine.redo() ? '↪︎ Redo' : 'Nothing to redo');
      else {
        const { palette: pal, color: cur } = live.current;
        const next = pal[(pal.indexOf(cur) + 1) % pal.length] ?? cur;
        setColor(next);
        setTool('brush');
        showToast('🎨 Next colour');
      }
    },
    [engine, showToast],
  );

  /* ------------------------------------------------------------- per-frame pipeline */
  const onFrame = useCallback(
    (f: TrackingFrame) => {
      const frame = gestures.process(f.detection?.landmarks ?? null, f.aspect, f.timestamp);
      const { color: c, size: s, settings: st } = live.current;
      const out = controllerRef.current!.update(frame, f.timestamp, { color: c, size: s }, st);
      canvasRef.current?.setCursor(out.cursor, c);
      webcamRef.current?.drawLandmarks(f.detection, frame.stable);
      if (out.action) runAction(out.action);
    },
    [gestures, runAction],
  );

  const cameraActive = camera.status === 'active';
  const tracking = useHandTracking(camera.videoRef, cameraActive, onFrame);

  // Warm up the model as soon as the studio opens so tracking starts instantly.
  useEffect(() => {
    loadHandLandmarker().catch(() => undefined);
  }, []);

  // Returning users go straight in; first-timers get the permission explainer first.
  const { start: startCamera } = camera;
  useEffect(() => {
    if (storage.get(STORAGE_KEYS.tutorialDone, false)) void startCamera();
  }, [startCamera]);

  // Camera stopped → end any stroke and hide the cursor.
  const { reset: resetGestures } = gestures;
  useEffect(() => {
    if (cameraActive) return;
    controllerRef.current?.release();
    resetGestures();
    canvasRef.current?.setCursor(null, '');
  }, [cameraActive, resetGestures]);

  useEffect(() => () => controllerRef.current?.release(), []);

  // Release the camera the moment the user navigates away (before the exit transition ends).
  const isPresent = useIsPresent();
  const { stop: stopCamera } = camera;
  useEffect(() => {
    if (!isPresent) stopCamera();
  }, [isPresent, stopCamera]);

  /* ------------------------------------------------------------- actions */
  const download = useCallback(async () => {
    try {
      const blob = await engine.exportPng(PAPER);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `gestureverse-${character.id}-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 2000);
      showToast('✨ Artwork saved');
    } catch (err) {
      console.error(err);
      showToast('Export failed — please try again');
    }
  }, [engine, character.id, showToast]);

  const doConfirm = () => {
    if (confirm === 'clear') engine.clear();
    if (confirm === 'reset') {
      engine.reset();
      setTool('brush');
      setSize(BRUSH.default);
      setColor(palette[0] ?? '#7C3AED');
      setShowGuide(true);
      showToast('Fresh session');
    }
    setConfirm(null);
  };

  const closeTutorial = (completed: boolean) => {
    setTutorialOpen(false);
    storage.set(STORAGE_KEYS.tutorialDone, true);
    if (completed) showToast('Have fun creating!');
  };

  /* ------------------------------------------------------------- keyboard shortcuts */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      const mod = e.metaKey || e.ctrlKey;
      const k = e.key.toLowerCase();
      if (mod && k === 'z') {
        e.preventDefault();
        if (e.shiftKey) engine.redo();
        else engine.undo();
      } else if (mod && k === 'y') {
        e.preventDefault();
        engine.redo();
      } else if (!mod && !e.altKey) {
        if (k === 'b') setTool('brush');
        else if (k === 'e') setTool('eraser');
        else if (k === 'g') setShowGuide((v) => !v);
        else if (k === '[') setSize((s) => Math.max(BRUSH.min, s - 2));
        else if (k === ']') setSize((s) => Math.min(BRUSH.max, s + 2));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [engine]);

  const status = trackingStatus(camera.status, tracking.modelStatus, tracking.handVisible);
  const g = gestures.gesture !== 'none' ? GESTURE_BY_ID[gestures.gesture] : null;
  const hint = !cameraActive
    ? 'Turn on your camera to draw with your hand — or use a mouse, pen or touch.'
    : 'Raise your index finger ☝️ to start drawing';

  return (
    <div className="min-h-dvh bg-ink bg-[radial-gradient(60%_40%_at_20%_0%,rgb(167_139_250/0.12),transparent),radial-gradient(40%_30%_at_100%_100%,rgb(240_171_252/0.08),transparent)]">
      <StudioTopBar character={character} status={status} onHelp={() => setHelpOpen(true)} />

      {isSmall && !mobileNoticeDismissed && (
        <div className="mx-4 mt-3 flex items-start gap-3 rounded-2xl border border-amber-300/30 bg-amber-300/10 p-3 text-sm" role="note">
          <MonitorSmartphone className="mt-0.5 size-5 shrink-0 text-amber-300" aria-hidden="true" />
          <p className="flex-1 text-text/90">
            Gesture drawing works best on a laptop, desktop or tablet with a webcam and a larger screen. You can still draw here with touch.
          </p>
          <button className="icon-btn size-8" onClick={() => setMobileNoticeDismissed(true)} aria-label="Dismiss notice">
            <X className="size-4" />
          </button>
        </div>
      )}

      <main className="mx-auto grid max-w-[1500px] gap-5 p-4 md:grid-cols-[minmax(0,1fr)_290px] lg:grid-cols-[minmax(0,1fr)_350px] lg:p-5">
        <div className="flex min-w-0 flex-col gap-4">
          <DrawingToolbar
            tool={tool}
            onTool={setTool}
            color={color}
            onColor={(c) => {
              setColor(c);
              setTool('brush');
            }}
            palette={palette}
            size={size}
            onSize={setSize}
            canUndo={snapshot.canUndo}
            canRedo={snapshot.canRedo}
            hasContent={snapshot.strokeCount > 0}
            onUndo={() => engine.undo()}
            onRedo={() => engine.redo()}
            onClear={() => setConfirm('clear')}
            onDownload={download}
            onReset={() => setConfirm('reset')}
            showGuide={showGuide}
            onToggleGuide={() => setShowGuide((v) => !v)}
          />

          <div className="relative">
            <DrawingCanvas
              ref={canvasRef}
              engine={engine}
              tool={tool}
              color={color}
              size={size}
              Guide={character.Art}
              showGuide={showGuide}
              isEmpty={snapshot.strokeCount === 0 && !snapshot.isDrawing}
              emptyHint={hint}
            />
            <AnimatePresence>
              {toast && (
                <motion.div
                  key={toast.id}
                  initial={{ opacity: 0, y: -10, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 rounded-full bg-ink/85 px-4 py-2 text-sm font-medium shadow-lg"
                  role="status"
                >
                  {toast.text}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-sm">
            <div className="flex items-center gap-2" aria-live="polite">
              <span className="text-muted">Gesture:</span>
              <span className="font-semibold">
                {g ? (
                  <>
                    {g.emoji} {g.name} · <span className="text-accent">{actionLabel(g, settings)}</span>
                  </>
                ) : (
                  <span className="text-muted">{cameraActive ? (tracking.handVisible ? 'Unrecognised pose' : 'No hand detected') : 'Camera off'}</span>
                )}
              </span>
            </div>
            <span className="text-xs text-muted">
              {snapshot.strokeCount} stroke{snapshot.strokeCount === 1 ? '' : 's'} · {THUMBS_UP_ACTION_LABEL[settings.thumbsUpAction]} with 👍
            </span>
          </div>
        </div>

        <aside className="flex flex-col gap-4 md:sticky md:top-20 md:self-start" aria-label="Camera and controls">
          <WebcamPreview
            ref={webcamRef}
            attachVideo={camera.attachVideo}
            cameraStatus={camera.status}
            cameraError={camera.error}
            modelStatus={tracking.modelStatus}
            modelError={tracking.modelError}
            handVisible={tracking.handVisible}
            gesture={gestures.gesture}
            fpsRef={tracking.fpsRef}
            onStart={camera.start}
            onStop={camera.stop}
            onRetryModel={tracking.retry}
          />
          <GestureGuide active={gestures.gesture} settings={settings} onStartTutorial={() => setTutorialOpen(true)} />
          <StudioSettings settings={settings} onChange={setSettings} />
        </aside>
      </main>

      <GestureTutorial
        open={tutorialOpen}
        gesture={gestures.gesture}
        cameraStatus={camera.status}
        modelStatus={tracking.modelStatus}
        settings={settings}
        onEnableCamera={camera.start}
        onClose={closeTutorial}
      />
      <HelpDialog open={helpOpen} onClose={() => setHelpOpen(false)} settings={settings} onStartTutorial={() => setTutorialOpen(true)} />
      <ConfirmDialog
        open={confirm === 'clear'}
        title="Clear the canvas?"
        message="This removes everything you’ve drawn. You can still undo it afterwards."
        confirmLabel="Clear canvas"
        onConfirm={doConfirm}
        onCancel={() => setConfirm(null)}
      />
      <ConfirmDialog
        open={confirm === 'reset'}
        title="Reset this session?"
        message="Clears the artwork and undo history and restores default brush settings. This can’t be undone."
        confirmLabel="Reset session"
        onConfirm={doConfirm}
        onCancel={() => setConfirm(null)}
      />
    </div>
  );
}
