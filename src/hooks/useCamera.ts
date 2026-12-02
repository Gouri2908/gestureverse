import { useCallback, useLayoutEffect, useRef, useState } from 'react';

export type CameraStatus = 'idle' | 'requesting' | 'active' | 'denied' | 'not-found' | 'in-use' | 'unsupported' | 'error';

export interface CameraState {
  status: CameraStatus;
  error: string | null;
}

const MESSAGES: Record<Exclude<CameraStatus, 'idle' | 'requesting' | 'active'>, string> = {
  denied:
    'Camera access was blocked. Click the camera icon in your browser’s address bar, allow access, then try again.',
  'not-found': 'No camera was found. Connect a webcam (or use a device with a built-in camera) and try again.',
  'in-use': 'Your camera is being used by another app or tab. Close it there, then try again.',
  unsupported:
    'This browser can’t access a camera. Use a recent Chrome, Edge, Firefox or Safari over HTTPS (or localhost).',
  error: 'The camera could not be started. Please try again.',
};

function classify(err: unknown): Exclude<CameraStatus, 'idle' | 'requesting' | 'active'> {
  const name = err instanceof DOMException || err instanceof Error ? err.name : '';
  switch (name) {
    case 'NotAllowedError':
    case 'SecurityError':
    case 'PermissionDeniedError':
      return 'denied';
    case 'NotFoundError':
    case 'DevicesNotFoundError':
    case 'OverconstrainedError':
      return 'not-found';
    case 'NotReadableError':
    case 'TrackStartError':
    case 'AbortError':
      return 'in-use';
    case 'NotSupportedError':
    case 'TypeError':
      return 'unsupported';
    default:
      return 'error';
  }
}

/**
 * Owns the webcam MediaStream. Video frames never leave the browser — the stream is attached
 * to a local <video> element and read by the on-device hand tracker only.
 */
export function useCamera() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const requestId = useRef(0);
  const [state, setState] = useState<CameraState>({ status: 'idle', error: null });

  const stop = useCallback(() => {
    requestId.current++; // invalidate any in-flight request
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    const video = videoRef.current;
    if (video) {
      video.pause();
      video.srcObject = null;
    }
    setState({ status: 'idle', error: null });
  }, []);

  const start = useCallback(async () => {
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      setState({ status: 'unsupported', error: MESSAGES.unsupported });
      return;
    }
    const id = ++requestId.current;
    setState({ status: 'requesting', error: null });
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } },
      });
      if (id !== requestId.current) {
        stream.getTracks().forEach((t) => t.stop()); // user left / stopped meanwhile
        return;
      }
      streamRef.current = stream;
      // If the camera is unplugged or revoked mid-session, reflect it in the UI.
      stream.getVideoTracks()[0]?.addEventListener('ended', () => {
        if (streamRef.current === stream) {
          streamRef.current = null;
          setState({ status: 'error', error: 'The camera disconnected. Reconnect it and turn the camera back on.' });
        }
      });
      const video = videoRef.current;
      if (video) {
        video.srcObject = stream;
        await video.play().catch(() => undefined);
      }
      setState({ status: 'active', error: null });
    } catch (err) {
      if (id !== requestId.current) return;
      const status = classify(err);
      setState({ status, error: MESSAGES[status] });
    }
  }, []);

  // Re-attach the stream if the <video> element remounts.
  const attachVideo = useCallback((el: HTMLVideoElement | null) => {
    videoRef.current = el;
    if (el && streamRef.current && el.srcObject !== streamRef.current) {
      el.srcObject = streamRef.current;
      void el.play().catch(() => undefined);
    }
  }, []);

  // Always release the camera when the owning component unmounts or the page is closed.
  // Layout-effect cleanup runs synchronously during the unmount commit, so the camera light
  // goes off immediately even if the main thread is busy with inference.
  useLayoutEffect(() => {
    const release = () => {
      requestId.current++;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
    window.addEventListener('pagehide', release);
    return () => {
      window.removeEventListener('pagehide', release);
      release();
    };
  }, []);

  return { videoRef, attachVideo, ...state, start, stop };
}
