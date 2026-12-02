import { Pause } from 'lucide-react';
import { useEffect, useImperativeHandle, useRef, type ComponentType, type Ref } from 'react';
import { ERASER_SCALE } from '../config/brush';
import type { DrawingEngine } from '../services/drawingEngine';
import type { CursorState } from '../services/gestureDrawingController';
import type { CharacterArtProps } from '../types/character';
import type { Tool } from '../types/drawing';
import { clientToCanvas } from '../utils/coordinateMapping';
import { cn } from '../utils/cn';

export interface DrawingCanvasHandle {
  setCursor: (cursor: CursorState | null, color: string) => void;
  getElement: () => HTMLCanvasElement | null;
}

interface Props {
  ref?: Ref<DrawingCanvasHandle>;
  engine: DrawingEngine;
  tool: Tool;
  color: string;
  size: number;
  Guide?: ComponentType<CharacterArtProps>;
  showGuide: boolean;
  /** Shown when nothing has been drawn yet. */
  emptyHint?: string;
  isEmpty: boolean;
}

/**
 * The paper. Hosts the engine's <canvas>, an optional tracing guide underneath, the gesture
 * cursor on top, and mouse / pen / touch drawing as an alternative input.
 */
export function DrawingCanvas({ ref, engine, tool, color, size, Guide, showGuide, emptyHint, isEmpty }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const pointerDown = useRef(false);
  const brush = useRef({ tool, color, size });
  brush.current = { tool, color, size };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    engine.attach(canvas);
    return () => engine.detach();
  }, [engine]);

  useImperativeHandle(
    ref,
    () => ({
      getElement: () => canvasRef.current,
      setCursor(cursor, inkColor) {
        const el = cursorRef.current;
        if (!el) return;
        if (!cursor) {
          el.style.opacity = '0';
          return;
        }
        const pct = (cursor.size / engine.width) * 100;
        el.style.opacity = cursor.transitioning ? '0.45' : '1';
        el.style.left = `${cursor.x * 100}%`;
        el.style.top = `${cursor.y * 100}%`;
        el.style.width = `max(${pct}%, ${cursor.mode === 'draw' ? 10 : 22}px)`;
        el.dataset.mode = cursor.mode;
        el.style.setProperty('--ink', inkColor);
      },
    }),
    [engine],
  );

  const toPoint = (e: React.PointerEvent<HTMLCanvasElement>) =>
    clientToCanvas(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect(), engine);

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointerDown.current = true;
    const b = brush.current;
    engine.beginStroke(toPoint(e), b.tool, b.color, b.tool === 'eraser' ? b.size * ERASER_SCALE : b.size);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!pointerDown.current) return;
    const events = e.nativeEvent.getCoalescedEvents?.() ?? [e.nativeEvent];
    const rect = e.currentTarget.getBoundingClientRect();
    for (const ev of events) engine.addPoint(clientToCanvas(ev.clientX, ev.clientY, rect, engine));
  };
  const onPointerUp = () => {
    if (!pointerDown.current) return;
    pointerDown.current = false;
    engine.endStroke();
  };

  return (
    <div className="relative w-full overflow-hidden rounded-[var(--radius-card)] shadow-[0_30px_80px_-35px_rgb(0_0_0/0.8)] ring-1 ring-white/10">
      <div className="paper relative aspect-[16/10] w-full">
        {Guide && (
          <div
            className={cn('pointer-events-none absolute inset-0 flex justify-center transition-opacity duration-500', showGuide ? 'opacity-40' : 'opacity-0')}
            aria-hidden="true"
          >
            <Guide variant="guide" className="h-full" />
          </div>
        )}
        {isEmpty && emptyHint && (
          <p className="pointer-events-none absolute inset-x-0 bottom-5 text-center text-sm font-medium text-ink/35">{emptyHint}</p>
        )}
        <canvas
          ref={canvasRef}
          className={cn('absolute inset-0 size-full touch-none', tool === 'eraser' ? 'cursor-cell' : 'cursor-crosshair')}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          aria-label="Drawing canvas. Draw with your index finger via the webcam, or with a mouse, pen or touch."
          role="img"
        />
        <div
          ref={cursorRef}
          data-mode="hover"
          className="gv-cursor pointer-events-none absolute aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 transition-[opacity,width] duration-150"
          aria-hidden="true"
        >
          <Pause className="gv-cursor-pause absolute inset-0 m-auto size-3 text-ink/60" />
        </div>
      </div>
      <style>{`
        .gv-cursor { will-change: left, top; }
        .gv-cursor[data-mode="draw"] { background: var(--ink); box-shadow: 0 0 0 3px rgb(255 255 255 / .9), 0 0 0 5px rgb(103 232 249 / .9), 0 0 18px rgb(103 232 249 / .8); }
        .gv-cursor[data-mode="hover"] { border: 2.5px solid #8B5CF6; background: rgb(167 139 250 / .15); box-shadow: 0 0 14px rgb(139 92 246 / .45); }
        .gv-cursor[data-mode="erase"] { border: 2.5px dashed #E11D48; background: rgb(255 255 255 / .55); }
        .gv-cursor[data-mode="pause"] { border: 2px solid rgb(16 15 29 / .35); background: rgb(16 15 29 / .06); }
        .gv-cursor-pause { display: none; }
        .gv-cursor[data-mode="pause"] .gv-cursor-pause { display: block; }
      `}</style>
    </div>
  );
}
