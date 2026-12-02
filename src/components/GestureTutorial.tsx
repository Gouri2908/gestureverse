import { AnimatePresence, motion } from 'framer-motion';
import { Camera, Check, ChevronRight, RotateCcw, ShieldCheck, Sparkles, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { GESTURES } from '../config/gestures';
import type { CameraStatus } from '../hooks/useCamera';
import type { ModelStatus } from '../hooks/useHandTracking';
import type { GestureSettings, GestureType } from '../types/gesture';
import { AnimatedHand } from './AnimatedHand';
import { actionLabel } from './GestureGuide';

const HOLD_MS = 600;

interface Props {
  open: boolean;
  gesture: GestureType;
  cameraStatus: CameraStatus;
  modelStatus: ModelStatus;
  settings: GestureSettings;
  onEnableCamera: () => void;
  onClose: (completed: boolean) => void;
}

/**
 * Guided first-run tutorial. Step 0 explains camera permission; each following step demos a
 * gesture, waits until the tracker *actually* sees it held, celebrates, and advances.
 */
export function GestureTutorial({ open, gesture, cameraStatus, modelStatus, settings, onEnableCamera, onClose }: Props) {
  const [step, setStep] = useState(0); // 0 = intro, 1..N = gestures, N+1 = done
  const [success, setSuccess] = useState(false);
  const total = GESTURES.length;
  const current = step >= 1 && step <= total ? GESTURES[step - 1]! : null;
  const ready = cameraStatus === 'active' && modelStatus === 'ready';
  const holding = !!current && ready && !success && gesture === current.id;

  useEffect(() => {
    if (open) {
      setStep(0);
      setSuccess(false);
    }
  }, [open]);

  // Detect the gesture being held for HOLD_MS.
  useEffect(() => {
    if (!holding) return;
    const t = window.setTimeout(() => setSuccess(true), HOLD_MS);
    return () => window.clearTimeout(t);
  }, [holding]);

  // Celebrate, then advance.
  useEffect(() => {
    if (!success) return;
    const t = window.setTimeout(() => {
      setSuccess(false);
      setStep((s) => s + 1);
    }, 1100);
    return () => window.clearTimeout(t);
  }, [success]);

  const next = () => {
    setSuccess(false);
    setStep((s) => s + 1);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          initial={{ opacity: 0, y: 30, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 260, damping: 26 }}
          className="fixed right-4 bottom-4 left-4 z-40 sm:left-auto sm:w-[400px]"
          role="dialog"
          aria-label="Gesture tutorial"
        >
          <div className="glass relative overflow-hidden rounded-[var(--radius-card)] bg-ink-2/90 p-5 shadow-[0_30px_80px_-20px_rgb(0_0_0/0.8)]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold tracking-[0.18em] text-primary">
                TUTORIAL {step >= 1 && step <= total ? `· ${step}/${total}` : ''}
              </span>
              <div className="flex gap-1">
                <button className="icon-btn size-8" onClick={() => setStep(0)} aria-label="Restart tutorial" title="Restart">
                  <RotateCcw className="size-3.5" />
                </button>
                <button className="icon-btn size-8" onClick={() => onClose(false)} aria-label="Skip tutorial" title="Skip tutorial">
                  <X className="size-4" />
                </button>
              </div>
            </div>
            <div className="mt-3 flex gap-1" aria-hidden="true">
              {GESTURES.map((g, i) => (
                <span key={g.id} className={`h-1 flex-1 rounded-full transition-colors duration-500 ${i < step - 1 || (i === step - 1 && success) || step > total ? 'bg-accent' : i === step - 1 ? 'bg-primary/60' : 'bg-white/10'}`} />
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.25 }}
                className="mt-4"
              >
                {step === 0 && (
                  <div>
                    <h2 className="font-display text-2xl font-bold">Welcome to your studio ✨</h2>
                    <p className="mt-2 text-sm text-muted">
                      GESTUREVERSE uses your webcam to follow your hand so you can draw in the air. Let’s learn the five moves —
                      it takes about a minute.
                    </p>
                    <p className="mt-3 flex items-start gap-2 rounded-xl bg-white/5 p-3 text-xs text-text/80">
                      <ShieldCheck className="mt-px size-4 shrink-0 text-accent" aria-hidden="true" />
                      Your browser will ask for camera permission. Video is processed locally on this device and is never
                      recorded or uploaded.
                    </p>
                    <div className="mt-5 flex items-center justify-between gap-3">
                      <button className="text-sm text-muted hover:text-white" onClick={() => onClose(false)}>
                        Skip tutorial
                      </button>
                      {cameraStatus === 'active' ? (
                        <button className="btn-primary px-5 py-2.5 text-sm" onClick={next}>
                          Let’s go <ChevronRight className="size-4" aria-hidden="true" />
                        </button>
                      ) : (
                        <button className="btn-primary px-5 py-2.5 text-sm" onClick={() => { onEnableCamera(); next(); }}>
                          <Camera className="size-4" aria-hidden="true" /> Enable camera
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {current && (
                  <div className="flex gap-4">
                    <div className="relative grid size-28 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-primary/25 to-secondary/15">
                      <AnimatedHand gesture={current.id} className="h-24 w-20" />
                      <AnimatePresence>
                        {success && (
                          <motion.div
                            initial={{ scale: 0.3, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                            className="absolute inset-0 grid place-items-center rounded-2xl bg-emerald-400/90"
                          >
                            <Check className="size-12 text-ink" strokeWidth={3} aria-hidden="true" />
                            {[...Array(8)].map((_, i) => (
                              <motion.span
                                key={i}
                                className="absolute size-2 rounded-full bg-secondary"
                                initial={{ x: 0, y: 0, opacity: 1 }}
                                animate={{ x: Math.cos((i / 8) * Math.PI * 2) * 60, y: Math.sin((i / 8) * Math.PI * 2) * 60, opacity: 0 }}
                                transition={{ duration: 0.7 }}
                              />
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-muted">{current.name} {current.emoji}</p>
                      <h2 className="font-display text-xl font-bold">{actionLabel(current, settings)}</h2>
                      <p className="mt-1 text-sm text-text/80">{current.description}</p>
                      <div className="mt-3" aria-live="polite">
                        {success ? (
                          <p className="text-sm font-semibold text-emerald-300">Nailed it!</p>
                        ) : !ready ? (
                          cameraStatus === 'active' ? (
                            <p className="text-xs text-muted">Loading hand tracking…</p>
                          ) : (
                            <button className="btn-ghost px-3 py-1.5 text-xs" onClick={onEnableCamera}>
                              <Camera className="size-3.5" aria-hidden="true" /> Turn on camera to try it
                            </button>
                          )
                        ) : (
                          <>
                            <p className="text-xs text-text/70">{holding ? 'Hold it…' : 'Your turn — try it now!'}</p>
                            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
                                style={{ width: holding ? '100%' : '0%', transition: holding ? `width ${HOLD_MS}ms linear` : 'width 150ms' }}
                              />
                            </div>
                          </>
                        )}
                      </div>
                      {!success && (
                        <button className="mt-2 text-xs text-muted underline-offset-2 hover:text-white hover:underline" onClick={next}>
                          Skip this step
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {step > total && (
                  <div className="text-center">
                    <motion.div initial={{ rotate: -20, scale: 0.6 }} animate={{ rotate: 0, scale: 1 }} className="mx-auto grid size-16 place-items-center rounded-2xl bg-gradient-to-br from-primary to-secondary text-ink">
                      <Sparkles className="size-8" aria-hidden="true" />
                    </motion.div>
                    <h2 className="mt-4 font-display text-2xl font-bold">You’re ready to create!</h2>
                    <p className="mt-1 text-sm text-muted">Raise your index finger and start drawing. The controls stay in the sidebar.</p>
                    <button className="btn-primary mt-5 w-full" onClick={() => onClose(true)}>
                      Start drawing
                    </button>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
