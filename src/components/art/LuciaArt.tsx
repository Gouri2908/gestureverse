import { useId } from 'react';
import type { CharacterArtProps } from '../../types/character';
import { painter } from './artPaint';

/** Original stylized illustration (fan tribute, not official artwork). */
export function LuciaArt({ className, variant = 'portrait' }: CharacterArtProps) {
  const id = useId().replace(/:/g, '');
  const p = painter(variant);
  const guide = variant === 'guide';
  return (
    <svg viewBox="0 0 400 500" className={className} role="img" aria-label="Illustration of Lucia Caminos" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3B1A6B" />
          <stop offset="0.55" stopColor="#C2417F" />
          <stop offset="1" stopColor="#FDA769" />
        </linearGradient>
        <linearGradient id={`${id}sun`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FDE68A" />
          <stop offset="1" stopColor="#F472B6" />
        </linearGradient>
        <linearGradient id={`${id}hair`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3A2340" />
          <stop offset="1" stopColor="#170E1F" />
        </linearGradient>
        <linearGradient id={`${id}top`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F0ABFC" />
          <stop offset="1" stopColor="#A78BFA" />
        </linearGradient>
      </defs>
      {!guide && (
        <>
          <rect width="400" height="500" fill={`url(#${id}sky)`} />
          <circle cx="200" cy="230" r="125" fill={`url(#${id}sun)`} opacity="0.9" />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x="60" y={262 + i * 22} width="280" height={4 + i * 2} fill="#C2417F" opacity="0.55" />
          ))}
          {/* palms */}
          <g fill="#1B0F2E" opacity="0.85">
            <path d="M42 500 C48 400 56 330 70 270 L76 272 C64 330 58 410 56 500Z" />
            <path d="M72 268 C40 250 18 262 4 280 C30 262 52 262 72 274Z M72 268 C64 236 40 226 16 232 C44 238 58 250 70 272Z M72 268 C92 240 120 236 140 246 C114 246 94 256 76 274Z M74 270 C104 262 126 276 136 296 C116 280 96 276 76 276Z" />
            <path d="M352 500 C348 420 342 360 330 300 L336 298 C350 360 358 420 364 500Z" />
            <path d="M332 298 C352 272 380 270 400 282 C378 280 356 288 336 304Z M332 298 C322 270 300 260 276 266 C302 270 318 282 330 304Z M334 300 C320 316 314 336 318 356 C326 334 332 318 338 304Z" />
          </g>
        </>
      )}
      {/* hair back */}
      <path d="M118 220 C104 130 160 78 212 80 C282 82 318 140 302 228 C296 290 330 350 312 430 L104 430 C78 360 128 300 118 220Z" {...p(`url(#${id}hair)`)} />
      {/* torso */}
      <path d="M62 500 C70 432 120 400 200 396 C280 400 330 432 338 500Z" {...p('#C98A6B')} />
      <path d="M118 500 C118 456 140 430 150 420 C172 438 228 438 250 420 C262 432 282 456 282 500Z" {...p(`url(#${id}top)`)} />
      {/* neck */}
      <path d="M176 300 L176 352 C176 372 224 372 224 352 L224 300Z" {...p('#B97A5D')} />
      {/* face */}
      <path d="M140 214 C140 160 172 128 206 128 C244 128 270 162 268 214 C266 268 236 310 204 312 C172 310 142 270 140 214Z" {...p('#D9A07F')} />
      {/* hair front swoop */}
      <path d="M134 214 C130 150 168 106 214 108 C258 110 286 150 280 206 C268 168 244 146 206 150 C178 154 160 176 150 230 C144 228 138 222 134 214Z" {...p(`url(#${id}hair)`)} />
      <path d="M150 230 C140 290 150 340 128 400" {...p('none', { detail: true })} stroke={guide ? '#6B6890' : '#2A1730'} strokeWidth="6" fill="none" />
      {/* brows */}
      <path d="M170 196 C180 189 192 189 200 194" {...p('none', { detail: true })} stroke={guide ? '#6B6890' : '#2B1A24'} strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M218 194 C228 188 240 189 250 196" {...p('none', { detail: true })} stroke={guide ? '#6B6890' : '#2B1A24'} strokeWidth="4" fill="none" strokeLinecap="round" />
      {/* eyes */}
      <path d="M172 214 C180 206 194 206 200 214 C192 220 180 220 172 214Z" {...p('#2B1A24', { detail: true })} />
      <path d="M218 214 C226 206 240 206 248 214 C240 220 226 220 218 214Z" {...p('#2B1A24', { detail: true })} />
      {/* nose + lips */}
      <path d="M208 222 C206 238 202 248 210 252" {...p('none', { detail: true })} stroke={guide ? '#6B6890' : '#A86E55'} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M186 274 C196 266 206 268 210 270 C214 268 224 266 234 274 C222 286 198 286 186 274Z" {...p('#B4325C', { detail: true })} />
      {/* hoop earrings */}
      <circle cx="142" cy="250" r="14" fill="none" stroke={guide ? '#6B6890' : '#FCD34D'} strokeWidth="3.5" />
      <circle cx="270" cy="250" r="14" fill="none" stroke={guide ? '#6B6890' : '#FCD34D'} strokeWidth="3.5" />
      {/* sunglasses on head */}
      <path d="M160 138 C176 124 196 126 204 136 C214 126 236 124 252 138 C246 150 226 152 214 146 L196 146 C186 152 166 152 160 138Z" {...p('#1E1B4B', { detail: true })} />
      {/* necklace */}
      <path d="M170 380 C186 400 216 400 232 380" fill="none" stroke={guide ? '#6B6890' : '#FCD34D'} strokeWidth="2.5" strokeDasharray={guide ? '4 5' : undefined} />
    </svg>
  );
}
