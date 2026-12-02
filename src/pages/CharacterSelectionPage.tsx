import { motion } from 'framer-motion';
import { ArrowLeft, Camera, MonitorSmartphone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CharacterSelection } from '../components/CharacterSelection';
import { Logo } from '../components/ui/Logo';
import { useMediaQuery } from '../hooks/useMediaQuery';

export default function CharacterSelectionPage() {
  const isSmall = useMediaQuery('(max-width: 767px)');
  return (
    <div className="relative min-h-dvh overflow-x-clip">
      <div className="bg-aurora pointer-events-none absolute inset-0 -z-10 opacity-80" aria-hidden="true" />
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Logo />
        <Link to="/" className="btn-ghost">
          <ArrowLeft className="size-4" aria-hidden="true" /> Home
        </Link>
      </header>
      <main className="mx-auto max-w-6xl px-5 pt-6 pb-20">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold tracking-[0.2em] text-primary uppercase">Step 1 of 2</p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-6xl">
            Who are you <span className="text-gradient">drawing</span> today?
          </h1>
          <p className="mt-4 text-muted">Pick a character to open their studio. You’ll get a custom palette and a tracing guide to sketch over.</p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1.5 text-xs text-text/80">
            <Camera className="size-3.5 text-accent" aria-hidden="true" /> Next, we’ll ask for camera access — processed locally, never uploaded.
          </p>
        </motion.div>
        {isSmall && (
          <p className="mx-auto mt-6 flex max-w-md items-start gap-2 rounded-2xl border border-amber-300/30 bg-amber-300/10 p-3 text-sm text-text/90" role="note">
            <MonitorSmartphone className="mt-0.5 size-4 shrink-0 text-amber-300" aria-hidden="true" />
            Webcam drawing works best on a laptop, desktop or tablet with a camera and more screen space.
          </p>
        )}
        <div className="mt-14">
          <CharacterSelection />
        </div>
        <p className="mt-12 text-center text-xs text-muted">More characters coming soon.</p>
      </main>
    </div>
  );
}
