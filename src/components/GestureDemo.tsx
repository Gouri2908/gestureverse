import { useEffect, useRef, useState } from 'react';

type Phase = { label: string; emoji: string };
const PHASES: Record<'draw' | 'hover' | 'undo' | 'pause' | 'you', Phase> = {
  draw: { emoji: '☝️', label: 'Index finger · Drawing' },
  hover: { emoji: '✌️', label: 'Two fingers · Moving' },
  undo: { emoji: '👍', label: 'Thumbs up · Undo' },
  pause: { emoji: '🖐️', label: 'Open palm · Paused' },
  you: { emoji: '🖱️', label: 'Your turn · move to draw' },
};

const W = 560;
const H = 360;

const heart = (t: number) => {
  const a = Math.PI * 2 * t;
  const x = 16 * Math.sin(a) ** 3;
  const y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
  return { x: 180 + x * 7.5, y: 170 - y * 7.5 };
};
const star = (t: number) => {
  const pts = 5;
  const seg = t * pts * 2;
  const i = Math.floor(seg) % (pts * 2);
  const f = seg - Math.floor(seg);
  const pt = (k: number) => {
    const r = k % 2 === 0 ? 78 : 32;
    const ang = -Math.PI / 2 + (k * Math.PI) / pts;
    return { x: 400 + Math.cos(ang) * r, y: 185 + Math.sin(ang) * r };
  };
  const a = pt(i);
  const b = pt(i + 1);
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
};

/**
 * Landing-page demo: an animated "virtual hand" draws on a mini canvas, cycling through the
 * gestures. Hover with a mouse (or drag on touch) to take over and draw yourself.
 */
export function GestureDemo() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<Phase>(PHASES.draw);
  const pointer = useRef<{ x: number; y: number; t: number } | null>(null);
  const trail = useRef<Array<{ x: number; y: number; t: number }>>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let start = performance.now();
    let currentLabel = '';
    const CYCLE = 9;

    const strokePath = (fn: (t: number) => { x: number; y: number }, upTo: number, color: string, alpha = 1) => {
      if (upTo <= 0) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = color;
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.shadowColor = color;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      const steps = Math.max(2, Math.floor(160 * upTo));
      for (let i = 0; i <= steps; i++) {
        const p = fn((i / steps) * upTo);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
      ctx.restore();
    };

    const drawCursor = (x: number, y: number, emoji: string, ink: boolean) => {
      ctx.save();
      ctx.fillStyle = ink ? '#67E8F9' : 'rgba(167,139,250,0.9)';
      ctx.beginPath();
      ctx.arc(x, y, ink ? 6 : 9, 0, Math.PI * 2);
      ctx.fill();
      if (!ink) {
        ctx.strokeStyle = 'rgba(167,139,250,0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, 16, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.font = '34px system-ui, "Apple Color Emoji", "Segoe UI Emoji"';
      ctx.fillText(emoji, x + 8, y + 40);
      ctx.restore();
    };

    const setLabel = (p: Phase) => {
      if (p.label !== currentLabel) {
        currentLabel = p.label;
        setPhase(p);
      }
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      ctx.clearRect(0, 0, W, H);
      const ptr = pointer.current;

      // ---- interactive mode
      if (ptr && now - ptr.t < 2200) {
        setLabel(PHASES.you);
        trail.current = trail.current.filter((p) => now - p.t < 1400);
        const pts = trail.current;
        for (let i = 1; i < pts.length; i++) {
          const a = pts[i - 1]!;
          const b = pts[i]!;
          const age = (now - b.t) / 1400;
          ctx.strokeStyle = `hsla(${280 - i * 1.5}, 90%, 75%, ${1 - age})`;
          ctx.lineWidth = 8 * (1 - age) + 1;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
        drawCursor(ptr.x, ptr.y, '☝️', true);
        start = now; // restart the story when the user leaves
        return;
      }

      // ---- scripted story
      const t = reduced ? 6.2 : ((now - start) / 1000) % CYCLE;
      if (t < 3) {
        setLabel(PHASES.draw);
        const k = t / 3;
        strokePath(heart, k, '#F0ABFC');
        const p = heart(k);
        drawCursor(p.x, p.y, '☝️', true);
      } else if (t < 3.9) {
        setLabel(PHASES.hover);
        strokePath(heart, 1, '#F0ABFC');
        const k = (t - 3) / 0.9;
        const a = heart(1);
        const b = star(0);
        const e = k * k * (3 - 2 * k);
        drawCursor(a.x + (b.x - a.x) * e, a.y + (b.y - a.y) * e - Math.sin(Math.PI * k) * 40, '✌️', false);
      } else if (t < 6.4) {
        setLabel(PHASES.draw);
        strokePath(heart, 1, '#F0ABFC');
        const k = (t - 3.9) / 2.5;
        strokePath(star, k, '#67E8F9');
        const p = star(k);
        drawCursor(p.x, p.y, '☝️', true);
      } else if (t < 7.6) {
        setLabel(PHASES.undo);
        const k = Math.min(1, (t - 6.4) / 0.6);
        strokePath(heart, 1, '#F0ABFC');
        strokePath(star, 1, '#67E8F9', 1 - k);
        drawCursor(400, 200, '👍', false);
      } else {
        setLabel(PHASES.pause);
        const k = (t - 7.6) / 1.4;
        strokePath(heart, 1, '#F0ABFC', 1 - Math.max(0, k - 0.5) * 2);
        drawCursor(300, 230, '🖐️', false);
      }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const p = { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H, t: performance.now() };
    pointer.current = p;
    trail.current.push(p);
  };

  return (
    <div className="glass relative overflow-hidden rounded-[var(--radius-card)] p-3 shadow-[0_30px_80px_-30px_rgb(167_139_250/0.55)]">
      <div className="flex items-center justify-between px-2 pt-1 pb-3">
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-rose-400/80" />
          <span className="size-2.5 rounded-full bg-amber-300/80" />
          <span className="size-2.5 rounded-full bg-emerald-400/80" />
        </div>
        <span className="rounded-full bg-white/8 px-3 py-1 text-xs font-medium text-text/85" aria-live="polite">
          <span className="mr-1.5">{phase.emoji}</span>
          {phase.label}
        </span>
      </div>
      <canvas
        ref={canvasRef}
        onPointerMove={onMove}
        className="aspect-[14/9] w-full touch-none rounded-2xl bg-[radial-gradient(circle_at_30%_20%,#241d45,#14122a)]"
        aria-label="Interactive demo: move your pointer over this area to draw"
        role="img"
      />
    </div>
  );
}
