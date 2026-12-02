import { Settings2 } from 'lucide-react';
import { FIST_ACTION_LABEL, THUMBS_UP_ACTION_LABEL } from '../config/gestures';
import type { FistAction, GestureSettings, ThumbsUpAction } from '../types/gesture';
import { cn } from '../utils/cn';

function Segmented<T extends string>({ label, value, options, onChange }: {
  label: string; value: T; options: Record<T, string>; onChange: (v: T) => void;
}) {
  return (
    <div>
      <p className="mb-1.5 text-xs text-muted">{label}</p>
      <div className="flex rounded-xl bg-white/5 p-1" role="radiogroup" aria-label={label}>
        {(Object.keys(options) as T[]).map((k) => (
          <button
            key={k}
            role="radio"
            aria-checked={value === k}
            onClick={() => onChange(k)}
            className={cn('flex-1 rounded-lg px-2 py-1.5 text-xs font-medium transition', value === k ? 'bg-primary/25 text-white shadow' : 'text-text/65 hover:text-white')}
          >
            {options[k]}
          </button>
        ))}
      </div>
    </div>
  );
}

export function StudioSettings({ settings, onChange }: { settings: GestureSettings; onChange: (s: GestureSettings) => void }) {
  return (
    <section className="glass rounded-[var(--radius-card)] p-4" aria-labelledby="settings-title">
      <h2 id="settings-title" className="flex items-center gap-2 font-display text-sm font-bold tracking-[0.18em] text-text/90">
        <Settings2 className="size-4" aria-hidden="true" /> GESTURE ACTIONS
      </h2>
      <div className="mt-3 grid gap-3">
        <Segmented<FistAction> label="✊ Closed fist" value={settings.fistAction} options={FIST_ACTION_LABEL} onChange={(fistAction) => onChange({ ...settings, fistAction })} />
        <Segmented<ThumbsUpAction> label="👍 Thumbs up" value={settings.thumbsUpAction} options={THUMBS_UP_ACTION_LABEL} onChange={(thumbsUpAction) => onChange({ ...settings, thumbsUpAction })} />
      </div>
    </section>
  );
}
