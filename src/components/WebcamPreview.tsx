import { AlertTriangle, Camera, CameraOff, Loader2, RefreshCw, ShieldCheck } from 'lucide-react';
import { useEffect, useImperativeHandle, useRef, useState, type Ref, type RefObject } from 'react';
import { GESTURE_BY_ID } from '../config/gestures';
import type { CameraStatus } from '../hooks/useCamera';
import type { ModelStatus } from '../hooks/useHandTracking';
import { HAND_CONNECTIONS, type HandDetection } from '../services/handTracking';
import type { GestureType } from '../types/gesture';
import { cn } from '../utils/cn';
import { StatusIndicator, type StatusTone } from './StatusIndicator';

export interface WebcamPreviewHandle {
  /** Paint (or clear) the landmark skeleton over the video. Called every tracking frame. */
  drawLandmarks: (detection: HandDetection | null, gesture: GestureType) => void;
}

interface Props {
  ref?: Ref<WebcamPreviewHandle>;
  attachVideo: (el: HTMLVideoElement | null) => void;
  cameraStatus: CameraStatus;
  cameraError: string | null;
  modelStatus: ModelStatus;
  modelError: string | null;
  handVisible: boolean;
  gesture: GestureType;
  fpsRef: RefObject<number>;
  onStart: () => void;
  onStop: () => void;
  onRetryModel: () => void;
}

const GESTURE_COLOR: Record<GestureType, string> = {
  draw: '#67E8F9',
  hover: '#A78BFA',
  fist: '#FB7185',
  palm: '#FCD34D',
  thumbsUp: '#86EFAC',
  none: '#F0ABFC',
};

export function trackingStatus(
  camera: CameraStatus,
  model: ModelStatus,
  hand: boolean,
): { tone: StatusTone; label: string } {
  if (camera === 'requesting') return { tone: 'busy', label: 'Waiting for camera…' };
  if (camera !== 'active') return camera === 'idle' ? { tone: 'idle', label: 'Camera off' } : { tone: 'error', label: 'Camera error' };
  if (model === 'loading' || model === 'idle') return { tone: 'busy', label: 'Loading hand model…' };
  if (model === 'error') return { tone: 'error', label: 'Model failed' };
  return hand ? { tone: 'ok', label: 'Hand tracked' } : { tone: 'warn', label: 'Show your hand' };
}

export function WebcamPreview(props: Props) {
  const { ref, attachVideo, cameraStatus, cameraError, modelStatus, modelError, handVisible, gesture, fpsRef } = props;
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const videoEl = useRef<HTMLVideoElement | null>(null);
  const [fps, setFps] = useState(0);

  useImperativeHandle(
    ref,
    () => ({
      drawLandmarks(detection, g) {
        const canvas = overlayRef.current;
        const video = videoEl.current;
        if (!canvas || !video) return;
        if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
        }
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (!detection) return;
        const { width: w, height: h } = canvas;
        const color = GESTURE_COLOR[g];
        const lw = Math.max(2, w / 280);
        ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(255,255,255,0.75)';
        ctx.lineWidth = lw;
        ctx.beginPath();
        for (const [a, b] of HAND_CONNECTIONS) {
          const pa = detection.landmarks[a];
          const pb = detection.landmarks[b];
          if (!pa || !pb) continue;
          ctx.moveTo(pa.x * w, pa.y * h);
          ctx.lineTo(pb.x * w, pb.y * h);
        }
        ctx.stroke();
        detection.landmarks.forEach((p, i) => {
          ctx.beginPath();
          ctx.fillStyle = i === 8 ? color : 'rgba(167,139,250,0.95)';
          ctx.arc(p.x * w, p.y * h, i === 8 ? lw * 4 : lw * 1.8, 0, Math.PI * 2);
          ctx.fill();
        });
        const tip = detection.landmarks[8];
        if (tip) {
          ctx.strokeStyle = color;
          ctx.lineWidth = lw;
          ctx.beginPath();
          ctx.arc(tip.x * w, tip.y * h, lw * 8, 0, Math.PI * 2);
          ctx.stroke();
        }
      },
    }),
    [],
  );

  useEffect(() => {
    if (cameraStatus !== 'active') return;
    const id = window.setInterval(() => setFps(fpsRef.current ?? 0), 1000);
    return () => window.clearInterval(id);
  }, [cameraStatus, fpsRef]);

  useEffect(() => {
    if (cameraStatus !== 'active') overlayRef.current?.getContext('2d')?.clearRect(0, 0, 9999, 9999);
  }, [cameraStatus]);

  const active = cameraStatus === 'active';
  const status = trackingStatus(cameraStatus, modelStatus, handVisible);
  const g = gesture !== 'none' ? GESTURE_BY_ID[gesture] : null;

  return (
    <section className="glass overflow-hidden rounded-[var(--radius-card)]" aria-label="Webcam preview">
      <div className="flex items-center justify-between gap-2 px-4 pt-3.5 pb-3">
        <StatusIndicator tone={status.tone} label={status.label} />
        <div className="flex items-center gap-2">
          {active && modelStatus === 'ready' && <span className="text-[11px] tabular-nums text-muted">{fps} fps</span>}
          <button
            onClick={active ? props.onStop : props.onStart}
            disabled={cameraStatus === 'requesting'}
            className={cn('icon-btn size-9', active && 'border-primary/40 bg-primary/15 text-white')}
            aria-label={active ? 'Turn camera off' : 'Turn camera on'}
            aria-pressed={active}
            title={active ? 'Turn camera off' : 'Turn camera on'}
          >
            {active ? <Camera className="size-4" /> : <CameraOff className="size-4" />}
          </button>
        </div>
      </div>

      <div className="relative mx-3 mb-3 aspect-video overflow-hidden rounded-2xl bg-black/60">
        {/* mirrored so it behaves like a mirror */}
        <div className="absolute inset-0 -scale-x-100">
          <video
            ref={(el) => {
              videoEl.current = el;
              attachVideo(el);
            }}
            className={cn('size-full object-cover transition-opacity duration-500', active ? 'opacity-100' : 'opacity-0')}
            playsInline
            muted
            autoPlay
            aria-label="Live camera feed (mirrored)"
          />
          <canvas ref={overlayRef} className="pointer-events-none absolute inset-0 size-full object-cover" aria-hidden="true" />
        </div>

        {active && g && (
          <div className="glass absolute bottom-2 left-2 rounded-full px-2.5 py-1 text-xs font-medium">
            <span className="mr-1">{g.emoji}</span>
            {g.name}
          </div>
        )}
        {active && modelStatus === 'loading' && (
          <div className="absolute inset-0 grid place-items-center bg-ink/60 text-sm">
            <span className="flex items-center gap-2">
              <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Loading hand tracking…
            </span>
          </div>
        )}
        {active && modelStatus === 'error' && (
          <div className="absolute inset-0 grid place-items-center bg-ink/80 p-4 text-center text-sm">
            <div>
              <p>{modelError}</p>
              <button onClick={props.onRetryModel} className="btn-ghost mt-3">
                <RefreshCw className="size-4" aria-hidden="true" /> Retry
              </button>
            </div>
          </div>
        )}

        {!active && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-5 text-center">
            {cameraStatus === 'requesting' ? (
              <>
                <Loader2 className="size-6 animate-spin text-primary" aria-hidden="true" />
                <p className="text-sm text-text/85">Allow camera access in the browser prompt…</p>
              </>
            ) : cameraError ? (
              <>
                <AlertTriangle className="size-6 text-rose-300" aria-hidden="true" />
                <p className="text-sm text-text/90" role="alert">
                  {cameraError}
                </p>
                <button onClick={props.onStart} className="btn-ghost">
                  <RefreshCw className="size-4" aria-hidden="true" /> Try again
                </button>
              </>
            ) : (
              <>
                <span className="grid size-12 place-items-center rounded-2xl bg-primary/15 text-primary">
                  <Camera className="size-6" aria-hidden="true" />
                </span>
                <button onClick={props.onStart} className="btn-primary px-5 py-2.5 text-sm">
                  Enable camera
                </button>
              </>
            )}
          </div>
        )}
      </div>
      <p className="flex items-start gap-2 px-4 pb-4 text-[11px] leading-relaxed text-muted">
        <ShieldCheck className="mt-px size-3.5 shrink-0 text-accent" aria-hidden="true" />
        Your camera is used only for real-time hand tracking, processed on this device. Nothing is recorded or uploaded.
      </p>
    </section>
  );
}
