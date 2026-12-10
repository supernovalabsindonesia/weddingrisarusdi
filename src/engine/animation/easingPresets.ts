import type { Transition, Variants } from 'framer-motion';

export const GSAP_EASE = {
  cinematic: 'power3.inOut',
  gentleOut: 'power2.out',
  portalFlash: 'sine.out',
} as const;

export const MOTION_TRANSITIONS: Record<'card' | 'pill' | 'hero', Transition> = {
  card: { duration: 0.36, ease: [0.22, 1, 0.36, 1] },
  pill: { duration: 0.25, ease: 'easeOut' },
  hero: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
};

export const CARD_ENTER_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  visible: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: 10, scale: 0.985 },
};

export const HERO_SCALE_VARIANTS: Variants = {
  hidden: { opacity: 0, scale: 0.94 },
  visible: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 1.03 },
};
