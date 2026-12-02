import type { CharacterArtProps } from '../../types/character';

/** Returns SVG paint props: full colour for portraits, thin outlines for the tracing guide. */
export function painter(variant: CharacterArtProps['variant']) {
  const guide = variant === 'guide';
  return (fill: string, opts: { stroke?: string; detail?: boolean } = {}) =>
    guide
      ? { fill: 'none', stroke: '#6B6890', strokeWidth: opts.detail ? 1.5 : 2.5, strokeDasharray: opts.detail ? '4 5' : undefined }
      : { fill, stroke: opts.stroke ?? 'none' };
}
