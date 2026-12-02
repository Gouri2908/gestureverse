import { ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Logo } from './ui/Logo';

export function Footer() {
  return (
    <footer className="border-t border-white/8 bg-ink-2/60">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm text-muted">
            A gesture-controlled drawing studio. Your hands are the controller. Your imagination is the canvas.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold">Product</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li><Link to="/characters" className="hover:text-white">Drawing studio</Link></li>
            <li><a href="#how" className="hover:text-white">How it works</a></li>
            <li><a href="#characters" className="hover:text-white">Characters</a></li>
          </ul>
        </div>
        <div id="privacy" className="scroll-mt-24">
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <ShieldCheck className="size-4 text-accent" aria-hidden="true" /> Privacy
          </h3>
          <p className="mt-3 text-sm text-muted">
            Camera frames are processed locally in your browser by an on-device model. Video is never recorded, uploaded or
            stored, and no account is needed.
          </p>
        </div>
      </div>
      <div className="border-t border-white/6 px-5 py-6 text-center text-xs text-muted/80">
        © {new Date().getFullYear()} GESTUREVERSE. Fan-made creative tool — not affiliated with or endorsed by Rockstar Games or
        Take-Two Interactive. Character names belong to their respective owners; artwork shown is original illustration.
      </div>
    </footer>
  );
}
