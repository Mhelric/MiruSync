import type { Transition } from 'motion/react';

export const SPRING_SNAPPY: Transition = {
  type: 'spring',
  stiffness: 520,
  damping: 32,
  mass: 0.7,
};

export const SPRING_TACTILE: Transition = {
  type: 'spring',
  stiffness: 420,
  damping: 30,
  mass: 0.85,
};

export const SPRING_SHEET: Transition = {
  type: 'spring',
  stiffness: 380,
  damping: 35,
  mass: 0.9,
};

export const SPRING_SOFT: Transition = {
  type: 'spring',
  stiffness: 260,
  damping: 28,
  mass: 1,
};

export const SPRING_DETENT: Transition = {
  type: 'spring',
  stiffness: 620,
  damping: 28,
  mass: 0.6,
};

export const SPRING_SWITCH: Transition = {
  type: 'spring',
  stiffness: 600,
  damping: 34,
  mass: 0.75,
};

export const EASE_FADE: Transition = {
  duration: 0.18,
  ease: [0.22, 1, 0.36, 1],
};
