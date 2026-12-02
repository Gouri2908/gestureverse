import type { ComponentType } from 'react';

export interface CharacterArtProps {
  className?: string;
  /** Render as a faint line-art tracing guide instead of a full-colour portrait. */
  variant?: 'portrait' | 'guide';
}

export interface Character {
  /** URL-safe id, used in /studio/:characterId */
  id: string;
  name: string;
  role: string;
  tagline: string;
  description: string;
  /** Gradient used on the card and studio accents. */
  gradient: [string, string, string];
  /** Signature colours added to the studio palette. */
  palette: string[];
  /** Original vector artwork (always available). */
  Art: ComponentType<CharacterArtProps>;
  /**
   * Optional licensed/user-provided artwork in /public (e.g. "/characters/lucia.webp").
   * If set and it loads, it replaces the vector art on cards. Falls back automatically.
   */
  imageUrl?: string;
  traits: string[];
}
