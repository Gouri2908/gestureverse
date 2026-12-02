import { useId } from 'react';
import type { CharacterArtProps } from '../../types/character';
import { painter } from './artPaint';

/** Original stylized illustration (fan tribute, not official artwork). */
export function JasonArt({ className, variant = 'portrait' }: CharacterArtProps) {
  const id = useId().replace(/:/g, '');
  const p = painter(variant);
  const guide = variant === 'guide';
  const line = (c: string) => (guide ? '#6B6890' : c);
  return (
    <svg viewBox="0 0 400 500" className={className} role="img" aria-label="Illustration of Jason Duval" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0B1030" />
          <stop offset="0.5" stopColor="#1E3A8A" />
          <stop offset="1" stopColor="#0E7490" />
        </linearGradient>
        <radialGradient id={`${id}moon`}>
          <stop offset="0" stopColor="#CFFAFE" />
          <stop offset="1" stopColor="#67E8F9" stopOpacity="0.2" />
        </radialGradient>
        <linearGradient id={`${id}shirt`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#134E4A" />
          <stop offset="1" stopColor="#0F2A3D" />
        </linearGradient>
      </defs>
      {!guide && (
        <>
          <rect width="400" height="500" fill={`url(#${id}sky)`} />
          <circle cx="285" cy="130" r="80" fill={`url(#${id}moon)`} opacity="0.8" />
          {/* skyline */}
          <g fill="#0A0F26" opacity="0.9">
            <path d="M0 360 L0 300 L26 300 L26 250 L52 250 L52 320 L74 320 L74 230 L96 222 L118 230 L118 340 L0 340Z" />
            <path d="M282 340 L282 260 L304 260 L304 210 L330 200 L356 210 L356 280 L380 280 L380 240 L400 240 L400 360Z" />
          </g>
          <g stroke="#F0ABFC" strokeWidth="2" opacity="0.6">
            <path d="M310 230 H340 M310 250 H340 M84 250 H108 M84 270 H108" />
          </g>
          <g fill="#0A0F26" opacity="0.95">
            <path d="M360 500 C356 420 350 370 338 320 L344 318 C358 370 366 420 372 500Z" />
            <path d="M340 318 C362 296 388 296 400 306 C380 304 362 310 344 324Z M340 318 C326 292 302 286 282 294 C306 296 324 306 338 324Z" />
          </g>
        </>
      )}
      {/* torso + open shirt */}
      <path d="M54 500 C62 430 120 396 200 392 C280 396 338 430 346 500Z" {...p(`url(#${id}shirt)`)} />
      <path d="M160 398 L200 470 L240 398 C226 392 174 392 160 398Z" {...p('#E5E7EB')} />
      <path d="M160 398 L182 500 M240 398 L218 500" fill="none" stroke={line('#5EEAD4')} strokeWidth="3" strokeDasharray={guide ? '4 5' : undefined} />
      {/* neck */}
      <path d="M172 300 L170 360 C176 384 224 384 230 360 L228 300Z" {...p('#B07B5E')} />
      {/* face (squarer jaw) */}
      <path d="M138 200 C138 148 168 122 204 122 C242 122 270 150 270 200 L268 250 C266 290 238 318 204 320 C170 318 142 290 140 250Z" {...p('#C99272')} />
      {/* ears */}
      <path d="M140 214 C126 210 124 240 142 248Z M268 214 C282 210 284 240 266 248Z" {...p('#B98263')} />
      {/* stubble */}
      {!guide && <path d="M146 250 C150 296 180 318 204 318 C230 318 260 296 264 250 C252 284 230 292 204 292 C178 292 158 284 146 250Z" fill="#3B2A25" opacity="0.35" />}
      {/* hair */}
      <path d="M134 196 C128 136 168 100 210 102 C254 104 282 136 274 196 C268 170 256 152 236 146 C220 158 180 160 160 150 C148 160 140 176 134 196Z" {...p('#1F1713')} />
      {/* brows */}
      <path d="M164 194 C176 186 190 186 200 192" fill="none" stroke={line('#1F1713')} strokeWidth="6" strokeLinecap="round" strokeDasharray={guide ? '4 5' : undefined} />
      <path d="M214 192 C226 186 240 186 250 194" fill="none" stroke={line('#1F1713')} strokeWidth="6" strokeLinecap="round" strokeDasharray={guide ? '4 5' : undefined} />
      {/* eyes */}
      <path d="M168 212 C176 205 190 205 196 212 C188 217 176 217 168 212Z" {...p('#1F1713', { detail: true })} />
      <path d="M218 212 C226 205 240 205 246 212 C238 217 226 217 218 212Z" {...p('#1F1713', { detail: true })} />
      {/* nose + mouth */}
      <path d="M206 220 C204 238 200 250 210 254" fill="none" stroke={line('#9A6650')} strokeWidth="3" strokeLinecap="round" strokeDasharray={guide ? '4 5' : undefined} />
      <path d="M184 276 C196 282 218 282 230 274" fill="none" stroke={line('#7A3E34')} strokeWidth="4" strokeLinecap="round" strokeDasharray={guide ? '4 5' : undefined} />
      {/* chain */}
      <path d="M172 384 C186 410 214 410 228 384" fill="none" stroke={line('#E5E7EB')} strokeWidth="2.5" strokeDasharray={guide ? '4 5' : '3 2'} />
    </svg>
  );
}
