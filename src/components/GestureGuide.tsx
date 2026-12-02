import { GraduationCap } from 'lucide-react';
import { FIST_ACTION_LABEL, GESTURES, THUMBS_UP_ACTION_LABEL } from '../config/gestures';
import type { GestureDefinition, GestureSettings, GestureType } from '../types/gesture';
import { cn } from '../utils/cn';
import { AnimatedHand } from './AnimatedHand';

/** Resolve the action label for a gesture given the user's configuration. */
export function actionLabel(g: GestureDefinition, settings: GestureSettings): string {
  if (g.id === 'fist') return FIST_ACTION_LABEL[settings.fistAction];
  if (g.id === 'thumbsUp') return THUMBS_UP_ACTION_LABEL[settings.thumbsUpAction];
  return g.action;
}

interface Props {
  active: GestureType;
  settings: GestureSettings;
  onStartTutorial: () => void;
}

export function GestureGuide({ active, settings, onStartTutorial }: Props) {
  return (
    <section className="glass rounded-[var(--radius-card)] p-4" aria-labelledby="controls-title">
      <div className="flex items-center justify-between">
        <h2 id="controls-title" className="font-display text-sm font-bold tracking-[0.18em] text-text/90">
          LEARN YOUR CONTROLS
        </h2>
        <button onClick={onStartTutorial} className="btn-ghost px-3 py-1.5 text-xs">
          <GraduationCap className="size-3.5" aria-hidden="true" /> Tutorial
        </button>
      </div>
      <ul className="mt-3 grid gap-2">
        {GESTURES.map((g) => {
          const isActive = active === g.id;
          return (
            <li
              key={g.id}
              className={cn(
                'flex items-center gap-3 rounded-2xl border p-2.5 transition duration-300',
                isActive ? 'border-accent/60 bg-accent/10 shadow-[0_0_24px_-6px_rgb(103_232_249/0.6)]' : 'border-white/6 bg-white/[0.025]',
              )}
              aria-current={isActive ? 'true' : undefined}
            >
              <div className="grid size-14 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary/20 to-secondary/10">
                <AnimatedHand gesture={g.id} className="h-12 w-10" still={!isActive} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold">{actionLabel(g, settings)}</span>
                  <span className="text-base leading-none" aria-hidden="true">{g.emoji}</span>
                  {isActive && <span className="ml-auto rounded-full bg-accent/20 px-2 py-0.5 text-[10px] font-semibold text-accent">ACTIVE</span>}
                </div>
                <p className="text-xs text-muted">{g.name}</p>
                <p className="mt-0.5 text-[11px] leading-snug text-text/60">{g.tip}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
