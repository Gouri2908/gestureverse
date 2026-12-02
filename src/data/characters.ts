import { JasonArt } from '../components/art/JasonArt';
import { LuciaArt } from '../components/art/LuciaArt';
import type { Character } from '../types/character';

/**
 * Character registry. To add a character: create an art component (or drop licensed art into
 * /public/characters and set `imageUrl`), then add an entry here — routing, cards and the
 * studio pick it up automatically.
 */
export const CHARACTERS: Character[] = [
  {
    id: 'lucia',
    name: 'Lucia Caminos',
    role: 'Protagonist',
    tagline: 'Sunset-soaked, fearless, unforgettable.',
    description:
      'Bold lines and warm sunset tones. Sketch Lucia with hot pinks, golds and Leonida-sky purples.',
    gradient: ['#F472B6', '#C084FC', '#FDBA74'],
    palette: ['#C2417F', '#FDA769', '#FCD34D', '#3A2340'],
    Art: LuciaArt,
    traits: ['Sunset palette', 'Hoops & attitude', 'Tracing guide'],
  },
  {
    id: 'jason',
    name: 'Jason Duval',
    role: 'Protagonist',
    tagline: 'Cool-headed, neon-lit, always a step ahead.',
    description:
      'Midnight blues and neon teals. Capture Jason’s calm-before-the-storm energy under the city lights.',
    gradient: ['#67E8F9', '#818CF8', '#0E7490'],
    palette: ['#0E7490', '#1E3A8A', '#5EEAD4', '#1F1713'],
    Art: JasonArt,
    traits: ['Neon night palette', 'Sharp jawline', 'Tracing guide'],
  },
];

export const getCharacter = (id: string | undefined): Character | undefined =>
  CHARACTERS.find((c) => c.id === id);
