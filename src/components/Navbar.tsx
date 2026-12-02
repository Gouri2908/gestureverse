import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { Logo } from './ui/Logo';

export function Navbar() {
  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <nav className="mx-auto mt-3 flex max-w-6xl items-center justify-between rounded-full px-4 py-2.5 sm:mx-4 lg:mx-auto glass" aria-label="Main">
        <Logo />
        <div className="hidden items-center gap-7 text-sm text-text/75 md:flex">
          <a href="#how" className="transition hover:text-white">How it works</a>
          <a href="#characters" className="transition hover:text-white">Characters</a>
          <a href="#privacy" className="transition hover:text-white">Privacy</a>
        </div>
        <Link to="/characters" className="btn-primary px-4 py-2 text-sm">
          <Sparkles className="size-4" aria-hidden="true" /> Start
        </Link>
      </nav>
    </header>
  );
}
