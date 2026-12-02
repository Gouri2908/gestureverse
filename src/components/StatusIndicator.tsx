import { cn } from '../utils/cn';

export type StatusTone = 'ok' | 'warn' | 'error' | 'idle' | 'busy';

const TONE: Record<StatusTone, string> = {
  ok: 'bg-emerald-400 shadow-[0_0_12px_rgb(52_211_153)]',
  warn: 'bg-amber-300 shadow-[0_0_12px_rgb(252_211_77)]',
  error: 'bg-rose-400 shadow-[0_0_12px_rgb(251_113_133)]',
  idle: 'bg-slate-500',
  busy: 'bg-primary shadow-[0_0_12px_rgb(167_139_250)]',
};

export function StatusIndicator({ tone, label, className }: { tone: StatusTone; label: string; className?: string }) {
  return (
    <span
      role="status"
      aria-live="polite"
      className={cn('inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1 text-xs font-medium text-text/90', className)}
    >
      <span className={cn('size-2 rounded-full', TONE[tone], (tone === 'busy' || tone === 'ok') && 'animate-pulse-soft')} />
      {label}
    </span>
  );
}
