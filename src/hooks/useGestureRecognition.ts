import { useCallback, useRef, useState } from 'react';
import { GestureRecognizer } from '../services/gestureRecognition';
import type { GestureFrame, GestureType, Landmark } from '../types/gesture';

/**
 * React adapter for GestureRecognizer. `process` is called per frame from the tracking loop;
 * the returned `gesture` state only updates when the *stable* gesture changes.
 */
export function useGestureRecognition() {
  const recognizer = useRef(new GestureRecognizer());
  const [gesture, setGesture] = useState<GestureType>('none');
  const current = useRef<GestureType>('none');

  const process = useCallback((landmarks: Landmark[] | null, aspect: number, now: number): GestureFrame => {
    const frame = recognizer.current.process(landmarks, aspect, now);
    if (frame.stable !== current.current) {
      current.current = frame.stable;
      setGesture(frame.stable);
    }
    return frame;
  }, []);

  const reset = useCallback(() => {
    recognizer.current.reset();
    current.current = 'none';
    setGesture('none');
  }, []);

  return { gesture, process, reset };
}
