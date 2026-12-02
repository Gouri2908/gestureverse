import { GraduationCap, Keyboard, Lightbulb, ShieldCheck } from 'lucide-react';
import { GESTURES } from '../config/gestures';
import type { GestureSettings } from '../types/gesture';
import { HandIllustration } from './HandIllustration';
import { actionLabel } from './GestureGuide';
import { Modal } from './ui/Modal';

const TIPS = [
  'Sit 50–80 cm from the camera with your whole hand in view.',
  'Face a light source — avoid strong light behind you.',
  'Use one hand. Keep fingers clearly apart for two-finger hover.',
  'Make gestures deliberately; the studio waits a beat before switching to avoid stray marks.',
];

const KEYS: Array<[string, string]> = [
  ['Ctrl/⌘ + Z', 'Undo'],
  ['Ctrl/⌘ + Shift + Z', 'Redo'],
  ['B / E', 'Brush / eraser (mouse)'],
  ['[ / ]', 'Brush size'],
  ['G', 'Toggle tracing guide'],
];

export function HelpDialog({ open, onClose, settings, onStartTutorial }: {
  open: boolean; onClose: () => void; settings: GestureSettings; onStartTutorial: () => void;
}) {
  return (
    <Modal open={open} onClose={onClose} title="Help" className="max-w-2xl">
      <h2 className="font-display text-2xl font-bold">How to use the studio</h2>
      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        {GESTURES.map((g) => (
          <div key={g.id} className="flex items-center gap-3 rounded-2xl bg-white/5 p-3">
            <HandIllustration gesture={g.id} className="h-12 w-10 shrink-0" />
            <div>
              <p className="text-sm font-semibold">{g.emoji} {actionLabel(g, settings)}</p>
              <p className="text-xs text-muted">{g.name}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold"><Lightbulb className="size-4 text-amber-300" aria-hidden="true" /> Tracking tips</h3>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-muted">
            {TIPS.map((t) => <li key={t}>{t}</li>)}
          </ul>
        </div>
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold"><Keyboard className="size-4 text-primary" aria-hidden="true" /> Shortcuts</h3>
          <dl className="mt-2 space-y-1.5 text-sm">
            {KEYS.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3">
                <dt><kbd className="rounded-md bg-white/10 px-1.5 py-0.5 text-xs">{k}</kbd></dt>
                <dd className="text-muted">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <p className="mt-6 flex items-start gap-2 rounded-2xl bg-accent/10 p-3 text-xs text-text/85">
        <ShieldCheck className="mt-px size-4 shrink-0 text-accent" aria-hidden="true" />
        Camera access is used only for real-time hand tracking. Frames are processed in your browser by an on-device model
        and are never recorded, stored or uploaded. No account is required.
      </p>
      <div className="mt-6 flex justify-end gap-3">
        <button className="btn-ghost" onClick={() => { onClose(); onStartTutorial(); }}>
          <GraduationCap className="size-4" aria-hidden="true" /> Replay tutorial
        </button>
        <button className="btn-primary px-5 py-2 text-sm" onClick={onClose}>Got it</button>
      </div>
    </Modal>
  );
}
