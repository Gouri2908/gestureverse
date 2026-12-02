import { useEffect, useRef, useState, type RefObject } from 'react';
import type { HandLandmarker } from '@mediapipe/tasks-vision';
import { loadHandLandmarker, toDetection, type HandDetection } from '../services/handTracking';

export type ModelStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface TrackingFrame {
  detection: HandDetection | null;
  /** Video width / height — needed to measure hand geometry in uniform units. */
  aspect: number;
  timestamp: number;
}

/**
 * Runs MediaPipe HandLandmarker on every new video frame inside a requestAnimationFrame loop.
 * Per-frame results go to `onFrame` (a ref'd callback — no React state per frame); React state
 * only changes when the model status or hand presence changes.
 */
export function useHandTracking(
  videoRef: RefObject<HTMLVideoElement | null>,
  enabled: boolean,
  onFrame: (frame: TrackingFrame) => void,
) {
  const [modelStatus, setModelStatus] = useState<ModelStatus>('idle');
  const [modelError, setModelError] = useState<string | null>(null);
  const [handVisible, setHandVisible] = useState(false);
  const [retryToken, setRetryToken] = useState(0);
  const fpsRef = useRef(0);
  const landmarkerRef = useRef<HandLandmarker | null>(null);
  const onFrameRef = useRef(onFrame);
  onFrameRef.current = onFrame;

  // Load the model as soon as the tracker is needed (it's cached for the session).
  useEffect(() => {
    if (!enabled || landmarkerRef.current) return;
    let cancelled = false;
    setModelStatus('loading');
    setModelError(null);
    loadHandLandmarker()
      .then((lm) => {
        if (cancelled) return;
        landmarkerRef.current = lm;
        setModelStatus('ready');
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        console.error('[GESTUREVERSE] Hand model failed to load', err);
        setModelStatus('error');
        setModelError('The hand-tracking model could not be loaded. Check your connection and retry.');
      });
    return () => {
      cancelled = true;
    };
  }, [enabled, retryToken]);

  // Detection loop.
  useEffect(() => {
    if (!enabled || modelStatus !== 'ready') return;
    const landmarker = landmarkerRef.current;
    if (!landmarker) return;

    let raf = 0;
    let lastVideoTime = -1;
    let lastTimestamp = 0;
    let visible = false;
    let frames = 0;
    let fpsWindowStart = performance.now();

    const loop = () => {
      raf = requestAnimationFrame(loop);
      const video = videoRef.current;
      if (!video || video.readyState < 2 || video.videoWidth === 0) return;
      if (video.currentTime === lastVideoTime) return; // no new frame — skip inference
      lastVideoTime = video.currentTime;

      // MediaPipe requires strictly increasing timestamps.
      const now = performance.now();
      const ts = Math.max(now, lastTimestamp + 1);
      lastTimestamp = ts;

      let detection: HandDetection | null = null;
      try {
        detection = toDetection(landmarker.detectForVideo(video, ts));
      } catch (err) {
        console.warn('[GESTUREVERSE] detection error', err);
        return;
      }

      frames++;
      if (now - fpsWindowStart >= 1000) {
        fpsRef.current = Math.round((frames * 1000) / (now - fpsWindowStart));
        frames = 0;
        fpsWindowStart = now;
      }

      const nowVisible = detection !== null;
      if (nowVisible !== visible) {
        visible = nowVisible;
        setHandVisible(nowVisible);
      }
      onFrameRef.current({ detection, aspect: video.videoWidth / video.videoHeight, timestamp: now });
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      setHandVisible(false);
    };
  }, [enabled, modelStatus, videoRef]);

  return {
    modelStatus,
    modelError,
    handVisible,
    fpsRef,
    retry: () => setRetryToken((t) => t + 1),
  };
}
