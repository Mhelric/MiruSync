import type { Transition } from 'motion/react';

/** Crisp mechanical detent for buttons, icons, and quick taps. */
export const SPRING_SNAPPY: Transition = {
  type: 'spring',
  stiffness: 520,
  damping: 32,
  mass: 0.7,
};

/** Balanced spring for card lifts, sliding indicators, and segmented pills. */
export const SPRING_TACTILE: Transition = {
  type: 'spring',
  stiffness: 420,
  damping: 30,
  mass: 0.85,
};

/** Weighted sheet spring for modals, command palette, and drawers. */
export const SPRING_SHEET: Transition = {
  type: 'spring',
  stiffness: 380,
  damping: 35,
  mass: 0.9,
};

/** Calm spring for progress bars, route entrances, and hero crossfades. */
export const SPRING_SOFT: Transition = {
  type: 'spring',
  stiffness: 260,
  damping: 28,
  mass: 1,
};

/** Tight micro-feedback pop for +1 counters and confirmations. */
export const SPRING_DETENT: Transition = {
  type: 'spring',
  stiffness: 620,
  damping: 28,
  mass: 0.6,
};

/** Tactile switch thumb slide. */
export const SPRING_SWITCH: Transition = {
  type: 'spring',
  stiffness: 600,
  damping: 34,
  mass: 0.75,
};

/** Quick subtle cubic ease for opacity fades. */
export const EASE_FADE: Transition = {
  duration: 0.18,
  ease: [0.22, 1, 0.36, 1],
};
