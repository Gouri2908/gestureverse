import { useRef, useSyncExternalStore } from 'react';
import { DrawingEngine } from '../services/drawingEngine';

/** Creates a DrawingEngine for the component's lifetime and subscribes to its history state. */
export function useDrawingEngine() {
  const ref = useRef<DrawingEngine | null>(null);
  if (!ref.current) ref.current = new DrawingEngine();
  const engine = ref.current;
  const snapshot = useSyncExternalStore(engine.subscribe, engine.getSnapshot);
  return { engine, snapshot };
}
