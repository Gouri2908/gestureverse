import { ArrowLeft, HelpCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Character } from '../types/character';
import { CharacterArtwork } from './CharacterArtwork';
import { StatusIndicator, type StatusTone } from './StatusIndicator';
import { Logo } from './ui/Logo';

export function StudioTopBar({ character, status, onHelp }: {
  character: Character; status: { tone: StatusTone; label: string }; onHelp: () => void;
}) {
  return (
    <header className="glass sticky top-0 z-30 border-x-0 border-t-0">
      <div className="mx-auto flex max-w-[1500px] items-center gap-3 px-4 py-2.5">
        <Logo className="shrink-0 [&>span]:hidden sm:[&>span]:inline" />
        <span className="mx-1 hidden h-6 w-px bg-white/10 sm:block" aria-hidden="true" />
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="size-9 shrink-0 overflow-hidden rounded-full ring-2 ring-primary/40">
            <CharacterArtwork character={character} className="size-full" />
          </span>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-sm font-semibold">{character.name}</p>
            <p className="text-[11px] text-muted">Drawing studio</p>
          </div>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <StatusIndicator tone={status.tone} label={status.label} className="hidden md:inline-flex" />
          <Link to="/characters" className="btn-ghost" aria-label="Back to character selection">
            <ArrowLeft className="size-4" aria-hidden="true" /> <span className="hidden sm:inline">Characters</span>
          </Link>
          <button onClick={onHelp} className="icon-btn" aria-label="Help">
            <HelpCircle className="size-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
