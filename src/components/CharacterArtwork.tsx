import { useState } from 'react';
import type { Character } from '../types/character';

/** Shows licensed/user-provided art if configured and loadable, otherwise the original vector art. */
export function CharacterArtwork({ character, className }: { character: Character; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (character.imageUrl && !failed) {
    return (
      <img
        src={character.imageUrl}
        alt={`Artwork of ${character.name}`}
        className={`${className ?? ''} object-cover`}
        onError={() => setFailed(true)}
        loading="lazy"
      />
    );
  }
  const Art = character.Art;
  return <Art className={className} />;
}
