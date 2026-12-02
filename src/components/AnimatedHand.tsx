import { motion, type TargetAndTransition } from 'framer-motion';
import type { ActiveGesture } from '../types/gesture';
import { HandIllustration } from './HandIllustration';

const LOOP = { repeat: Infinity, ease: 'easeInOut' as const };
const ANIM: Record<ActiveGesture, TargetAndTransition> = {
  draw: { x: [0, 10, 4, -8, 0], y: [0, -6, 6, 2, 0], rotate: [0, 4, -2, -4, 0], transition: { ...LOOP, duration: 2.6 } },
  hover: { x: [-8, 8, -8], transition: { ...LOOP, duration: 2.2 } },
  fist: { x: [-6, 6, -6, 6, 0], rotate: [-4, 4, -4, 4, 0], transition: { ...LOOP, duration: 1.6, repeatDelay: 0.6 } },
  palm: { rotate: [0, 10, -6, 8, 0], transition: { ...LOOP, duration: 2.4, repeatDelay: 0.4 } },
  thumbsUp: { y: [0, -8, 0], scale: [1, 1.08, 1], transition: { ...LOOP, duration: 1.2, repeatDelay: 0.8 } },
};

/** Hand illustration with a small looping motion that demonstrates the gesture. */
export function AnimatedHand({ gesture, className, still }: { gesture: ActiveGesture; className?: string; still?: boolean }) {
  return (
    <motion.div className={className} animate={still ? undefined : ANIM[gesture]} style={{ transformOrigin: '50% 90%' }}>
      <HandIllustration gesture={gesture} className="size-full" />
    </motion.div>
  );
}
