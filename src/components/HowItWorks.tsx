import { motion } from 'framer-motion';
import { Camera, Hand, Palette, Download } from 'lucide-react';
import { GESTURES } from '../config/gestures';
import { HandIllustration } from './HandIllustration';

const STEPS = [
  { icon: Palette, title: 'Pick a muse', text: 'Choose Lucia or Jason. Each studio comes with a signature palette and a tracing guide.' },
  { icon: Camera, title: 'Allow your camera', text: 'Your webcam feed is analysed on-device by a hand-tracking model. Nothing is uploaded.' },
  { icon: Hand, title: 'Raise a finger', text: 'Point your index finger to draw. Switch gestures to hover, erase, pause or undo.' },
  { icon: Download, title: 'Save your art', text: 'Export a crisp PNG of your masterpiece with one click.' },
];

export function HowItWorks() {
  return (
    <section id="how" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-24">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold tracking-[0.2em] text-accent uppercase">How it works</p>
        <h2 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">From wave to masterpiece in four steps.</h2>
      </div>
      <ol className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((s, i) => (
          <motion.li
            key={s.title}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ delay: i * 0.08, duration: 0.5 }}
            className="glass group rounded-[var(--radius-card)] p-6 transition hover:-translate-y-1 hover:border-primary/30"
          >
            <div className="flex items-center justify-between">
              <span className="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-primary/30 to-secondary/20 text-white">
                <s.icon className="size-5" aria-hidden="true" />
              </span>
              <span className="font-display text-4xl font-bold text-white/10">0{i + 1}</span>
            </div>
            <h3 className="mt-6 font-display text-xl font-semibold">{s.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{s.text}</p>
          </motion.li>
        ))}
      </ol>

      <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {GESTURES.map((g) => (
          <div key={g.id} className="flex items-center gap-3 rounded-2xl border border-white/8 bg-white/[0.03] p-3">
            <HandIllustration gesture={g.id} className="h-14 w-12 shrink-0" />
            <div>
              <p className="text-sm font-semibold">{g.action}</p>
              <p className="text-xs text-muted">{g.name}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
