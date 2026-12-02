import { useId } from 'react';
import type { ActiveGesture } from '../types/gesture';

type Thumb = 'out' | 'tucked' | 'up';
interface Pose {
  fingers: [boolean, boolean, boolean, boolean]; // index, middle, ring, pinky
  thumb: Thumb;
}

const POSES: Record<ActiveGesture, Pose> = {
  draw: { fingers: [true, false, false, false], thumb: 'tucked' },
  hover: { fingers: [true, true, false, false], thumb: 'tucked' },
  fist: { fingers: [false, false, false, false], thumb: 'tucked' },
  palm: { fingers: [true, true, true, true], thumb: 'out' },
  thumbsUp: { fingers: [false, false, false, false], thumb: 'up' },
};

const FINGER_X = [30, 42, 54, 66];
const FINGER_LEN = [40, 44, 40, 32];

/** Vector hand illustration for each gesture (back of the hand, as seen in a mirror). */
export function HandIllustration({ gesture, className }: { gesture: ActiveGesture; className?: string }) {
  const id = useId().replace(/:/g, '');
  const pose = POSES[gesture];
  const fill = `url(#${id}skin)`;
  const stroke = '#3B2F6B';
  return (
    <svg viewBox="0 0 100 120" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}skin`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#EDE9FE" />
          <stop offset="1" stopColor="#F5D0FE" />
        </linearGradient>
      </defs>
      {/* thumb (behind palm) */}
      {pose.thumb === 'out' && (
        <rect x="6" y="56" width="11" height="34" rx="5.5" transform="rotate(-38 14 84)" fill={fill} stroke={stroke} strokeWidth="2.2" />
      )}
      {pose.thumb === 'up' && (
        <rect x="18" y="20" width="12" height="44" rx="6" transform="rotate(-8 24 60)" fill={fill} stroke={stroke} strokeWidth="2.2" />
      )}
      {/* fingers */}
      {pose.fingers.map((up, i) => {
        const x = FINGER_X[i]!;
        const len = FINGER_LEN[i]!;
        return up ? (
          <g key={i}>
            <rect x={x - 5.5} y={60 - len} width="11" height={len + 8} rx="5.5" fill={fill} stroke={stroke} strokeWidth="2.2" />
            <path d={`M${x - 3} ${62 - len + 7} h6`} stroke="#C4B5FD" strokeWidth="2" strokeLinecap="round" />
          </g>
        ) : (
          <rect key={i} x={x - 5.5} y="48" width="11" height="20" rx="5.5" fill={fill} stroke={stroke} strokeWidth="2.2" />
        );
      })}
      {/* palm */}
      <rect x="22" y="56" width="54" height="48" rx="16" fill={fill} stroke={stroke} strokeWidth="2.2" />
      {/* knuckle lines for curled fingers */}
      {pose.fingers.map((up, i) =>
        up ? null : (
          <path key={i} d={`M${FINGER_X[i]! - 4} 64 q4 4 8 0`} fill="none" stroke="#A78BFA" strokeWidth="1.8" strokeLinecap="round" />
        ),
      )}
      {pose.thumb === 'tucked' && (
        <rect x="24" y="68" width="30" height="11" rx="5.5" fill={fill} stroke={stroke} strokeWidth="2.2" />
      )}
      {/* fingertip highlight for draw */}
      {gesture === 'draw' && <circle cx="30" cy="20" r="4" fill="#67E8F9" />}
      {/* wrist */}
      <path d="M32 104 v12 M66 104 v12" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}
