import { Brush, Download, Eraser, Ghost, Plus, Redo2, RotateCcw, Trash2, Undo2 } from 'lucide-react';
import { BRUSH } from '../config/brush';
import type { Tool } from '../types/drawing';
import { cn } from '../utils/cn';

interface Props {
  tool: Tool;
  onTool: (t: Tool) => void;
  color: string;
  onColor: (c: string) => void;
  palette: string[];
  size: number;
  onSize: (s: number) => void;
  canUndo: boolean;
  canRedo: boolean;
  hasContent: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onClear: () => void;
  onDownload: () => void;
  onReset: () => void;
  showGuide: boolean;
  onToggleGuide: () => void;
}

function ToolButton({ label, active, onClick, children, disabled, shortcut }: {
  label: string; active?: boolean; onClick: () => void; children: React.ReactNode; disabled?: boolean; shortcut?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-pressed={active}
      title={shortcut ? `${label} (${shortcut})` : label}
      className={cn('icon-btn', active && 'border-primary/50 bg-primary/20 text-white')}
    >
      {children}
    </button>
  );
}

export function DrawingToolbar(p: Props) {
  const fill = ((p.size - BRUSH.min) / (BRUSH.max - BRUSH.min)) * 100;
  return (
    <div className="glass flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl px-3 py-2.5" role="toolbar" aria-label="Drawing tools">
      <div className="flex items-center gap-1.5">
        <ToolButton label="Brush" shortcut="B" active={p.tool === 'brush'} onClick={() => p.onTool('brush')}>
          <Brush className="size-4" />
        </ToolButton>
        <ToolButton label="Eraser" shortcut="E" active={p.tool === 'eraser'} onClick={() => p.onTool('eraser')}>
          <Eraser className="size-4" />
        </ToolButton>
      </div>

      <div className="flex items-center gap-3">
        <span
          className="grid size-8 place-items-center rounded-full bg-white/5"
          aria-hidden="true"
        >
          <span className="rounded-full" style={{ width: Math.max(3, p.size / 2), height: Math.max(3, p.size / 2), background: p.tool === 'eraser' ? '#fff' : p.color }} />
        </span>
        <label className="flex items-center gap-2 text-xs text-muted">
          <span className="sr-only sm:not-sr-only">Size</span>
          <input
            type="range"
            className="slider w-24 sm:w-28"
            min={BRUSH.min}
            max={BRUSH.max}
            value={p.size}
            style={{ ['--fill' as string]: `${fill}%` }}
            onChange={(e) => p.onSize(Number(e.target.value))}
            aria-label="Brush size"
          />
          <span className="w-6 tabular-nums text-text/80">{p.size}</span>
        </label>
      </div>

      <div className="order-last flex w-full flex-wrap items-center gap-1.5 border-t border-white/6 pt-2.5 2xl:order-none 2xl:w-auto 2xl:border-0 2xl:pt-0" role="radiogroup" aria-label="Colour palette">
        {p.palette.map((c) => (
          <button
            key={c}
            role="radio"
            aria-checked={p.color === c}
            aria-label={`Colour ${c}`}
            onClick={() => p.onColor(c)}
            className={cn(
              'size-6 rounded-full ring-2 ring-offset-2 ring-offset-ink-2 transition hover:scale-110',
              p.color === c ? 'scale-110 ring-white' : 'ring-transparent',
            )}
            style={{ background: c }}
          />
        ))}
        <label
          className="relative grid size-6 cursor-pointer place-items-center rounded-full bg-[conic-gradient(#f87171,#facc15,#4ade80,#22d3ee,#a78bfa,#f472b6,#f87171)] transition hover:scale-110"
          title="Custom colour"
        >
          <Plus className="size-3.5 text-white drop-shadow" aria-hidden="true" />
          <input
            type="color"
            className="absolute inset-0 cursor-pointer opacity-0"
            value={p.color}
            onChange={(e) => p.onColor(e.target.value)}
            aria-label="Pick a custom colour"
          />
        </label>
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        <ToolButton label="Tracing guide" active={p.showGuide} onClick={p.onToggleGuide} shortcut="G">
          <Ghost className="size-4" />
        </ToolButton>
        <span className="mx-1 h-6 w-px bg-white/10" aria-hidden="true" />
        <ToolButton label="Undo" shortcut="Ctrl+Z" onClick={p.onUndo} disabled={!p.canUndo}>
          <Undo2 className="size-4" />
        </ToolButton>
        <ToolButton label="Redo" shortcut="Ctrl+Shift+Z" onClick={p.onRedo} disabled={!p.canRedo}>
          <Redo2 className="size-4" />
        </ToolButton>
        <ToolButton label="Clear canvas" onClick={p.onClear} disabled={!p.hasContent}>
          <Trash2 className="size-4" />
        </ToolButton>
        <ToolButton label="Reset session" onClick={p.onReset}>
          <RotateCcw className="size-4" />
        </ToolButton>
        <button onClick={p.onDownload} className="btn-primary ml-1 px-4 py-2 text-sm" disabled={!p.hasContent} aria-label="Download artwork as PNG">
          <Download className="size-4" aria-hidden="true" /> <span className="hidden sm:inline">Download</span>
        </button>
      </div>
    </div>
  );
}
