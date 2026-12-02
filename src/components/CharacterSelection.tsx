import { useNavigate } from 'react-router-dom';
import { CHARACTERS } from '../data/characters';
import type { Character } from '../types/character';
import { CharacterCard } from './CharacterCard';

export function CharacterSelection({ compact = false }: { compact?: boolean }) {
  const navigate = useNavigate();
  const select = (c: Character) => navigate(`/studio/${c.id}`);
  return (
    <div className="mx-auto grid max-w-4xl gap-8 md:grid-cols-2">
      {CHARACTERS.map((c, i) => (
        <CharacterCard key={c.id} character={c} onSelect={select} index={i} compact={compact} />
      ))}
    </div>
  );
}
