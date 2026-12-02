import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import type { Character } from '../types/character';
import { CharacterArtwork } from './CharacterArtwork';

interface Props {
  character: Character;
  onSelect: (c: Character) => void;
  index?: number;
  compact?: boolean;
}

export function CharacterCard({ character, onSelect, index = 0, compact = false }: Props) {
  const [a, b, c] = character.gradient;
  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 + index * 0.12, duration: 0.6, ease: 'easeOut' }}
      whileHover={{ y: -8 }}
      className="group relative isolate cursor-pointer"
      onClick={() => onSelect(character)}
    >
      <div
        className="absolute -inset-px -z-10 rounded-[calc(var(--radius-card)+1px)] opacity-50 blur-[1px] transition duration-500 group-hover:opacity-100"
        style={{ background: `linear-gradient(140deg, ${a}, ${b}, ${c})` }}
        aria-hidden="true"
      />
      <div
        className="absolute -inset-4 -z-20 rounded-[2.5rem] opacity-0 blur-3xl transition duration-500 group-hover:opacity-50"
        style={{ background: `linear-gradient(140deg, ${a}, ${c})` }}
        aria-hidden="true"
      />
      <div className="overflow-hidden rounded-[var(--radius-card)] bg-ink-2">
        <div className={`relative overflow-hidden ${compact ? 'h-64' : 'h-80 sm:h-[26rem]'}`}>
          <CharacterArtwork
            character={character}
            className="size-full transition duration-700 ease-out group-hover:scale-[1.06]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-2 via-ink-2/10 to-transparent" aria-hidden="true" />
          <span className="glass absolute top-4 left-4 rounded-full px-3 py-1 text-xs font-medium">{character.role}</span>
        </div>
        <div className="relative -mt-14 p-6">
          <h3 className="font-display text-3xl font-bold tracking-tight">{character.name}</h3>
          <p className="mt-1 text-sm font-medium" style={{ color: a }}>
            {character.tagline}
          </p>
          {!compact && <p className="mt-3 text-sm leading-relaxed text-muted">{character.description}</p>}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {character.palette.map((col) => (
              <span key={col} className="size-5 rounded-full ring-2 ring-white/10" style={{ background: col }} aria-hidden="true" />
            ))}
            {!compact &&
              character.traits.map((t) => (
                <span key={t} className="rounded-full bg-white/6 px-2.5 py-1 text-[11px] text-text/75">
                  {t}
                </span>
              ))}
          </div>
          <button
            className="btn-primary mt-6 w-full"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(character);
            }}
            aria-label={`Select ${character.name} and open the drawing studio`}
          >
            Select Character <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden="true" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
