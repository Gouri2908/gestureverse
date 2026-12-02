import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CharacterSelection } from '../components/CharacterSelection';
import { Footer } from '../components/Footer';
import { Hero } from '../components/Hero';
import { HowItWorks } from '../components/HowItWorks';
import { Navbar } from '../components/Navbar';

export default function Home() {
  return (
    <div className="relative overflow-x-clip">
      <div className="bg-aurora pointer-events-none absolute inset-x-0 top-0 -z-10 h-[1100px]" aria-hidden="true" />
      <div className="grid-fade pointer-events-none absolute inset-x-0 top-0 -z-10 h-[900px]" aria-hidden="true" />
      <Navbar />
      <main>
        <Hero />
        <HowItWorks />
        <section id="characters" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-24">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold tracking-[0.2em] text-secondary uppercase">Character showcase</p>
            <h2 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">Choose your muse.</h2>
            <p className="mt-4 text-muted">
              Each studio comes with a signature palette and a tracing guide inspired by the character. More muses are on the way.
            </p>
          </div>
          <div className="mt-14">
            <CharacterSelection compact />
          </div>
        </section>
        <section className="mx-auto max-w-6xl px-5 pb-28">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary/30 via-secondary/20 to-accent/20 p-10 text-center sm:p-16"
          >
            <div className="grid-fade absolute inset-0 -z-10" aria-hidden="true" />
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">Your hands are the controller.</h2>
            <p className="mt-3 text-lg text-text/80">Your imagination is the canvas.</p>
            <Link to="/characters" className="btn-primary mt-8 px-7 py-3.5 text-base">
              Start Creating <ArrowRight className="size-5" aria-hidden="true" />
            </Link>
          </motion.div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
