import { motion } from 'framer-motion';
import { ArrowRight, Hand, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { GestureDemo } from './GestureDemo';

export function Hero() {
  return (
    <section className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pt-32 pb-20 lg:grid-cols-[1.05fr_1fr] lg:pt-40">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: 'easeOut' }}>
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium tracking-wide text-primary">
          <Hand className="size-3.5" aria-hidden="true" /> Your hands are the controller
        </span>
        <h1 className="mt-6 font-display text-5xl leading-[1.02] font-bold tracking-tight sm:text-6xl lg:text-7xl">
          Create Art.
          <br />
          <span className="text-gradient">Without Touching</span>
          <br />a Thing.
        </h1>
        <p className="mt-6 max-w-md text-lg text-muted">
          Turn your hand movements into digital artwork. Raise a finger, wave it in the air, and watch it paint — live, in your browser.
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-4">
          <Link to="/characters" className="btn-primary px-7 py-3.5 text-base">
            Start Creating <ArrowRight className="size-5" aria-hidden="true" />
          </Link>
          <a href="#how" className="btn-ghost px-5 py-3.5">
            See how it works
          </a>
        </div>
        <p className="mt-6 flex items-center gap-2 text-xs text-muted">
          <ShieldCheck className="size-4 text-accent" aria-hidden="true" /> Runs 100% on your device. No sign-up. No uploads.
        </p>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 30, rotate: 1.5 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        transition={{ duration: 0.8, delay: 0.15, ease: 'easeOut' }}
        className="relative"
      >
        <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-gradient-to-tr from-primary/25 via-secondary/15 to-accent/20 blur-3xl" aria-hidden="true" />
        <GestureDemo />
        <p className="mt-3 text-center text-xs text-muted">Hover over the demo to take control ✨</p>
      </motion.div>
    </section>
  );
}
