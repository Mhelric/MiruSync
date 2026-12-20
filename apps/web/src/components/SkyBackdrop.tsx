import { useId } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { TimeOfDayPhase } from '@mirusync/core';

interface StarSpec {
  cx: number;
  cy: number;
  r: number;
  delay: number;
  duration: number;
  flare?: boolean;
  fill?: string;
}

const DAWN_STARS: StarSpec[] = [
  { cx: 148, cy: 20, r: 1.4, delay: 0, duration: 3.8, fill: '#fef3c7' },
  { cx: 215, cy: 14, r: 1.1, delay: 1.4, duration: 4.2, fill: '#fde68a' },
  { cx: 278, cy: 24, r: 1.3, delay: 0.7, duration: 3.4, flare: true, fill: '#fff7ed' },
];

const NIGHT_STARS: StarSpec[] = [
  { cx: 64, cy: 26, r: 1.2, delay: 0.2, duration: 3.4, fill: '#e0f2fe' },
  { cx: 112, cy: 18, r: 1.6, delay: 1.1, duration: 4.1, flare: true, fill: '#bae6fd' },
  { cx: 156, cy: 48, r: 1.1, delay: 2.0, duration: 3.2, fill: '#ffffff' },
  { cx: 194, cy: 22, r: 1.3, delay: 0.5, duration: 4.6, fill: '#cbd5e1' },
  { cx: 236, cy: 62, r: 1.4, delay: 1.7, duration: 3.7, fill: '#e0f2fe' },
  { cx: 268, cy: 16, r: 1.8, delay: 0.9, duration: 4.4, flare: true, fill: '#fef9c3' },
  { cx: 304, cy: 76, r: 1.1, delay: 2.4, duration: 3.5, fill: '#bae6fd' },
  { cx: 386, cy: 84, r: 1.3, delay: 1.3, duration: 3.9, fill: '#e0f2fe' },
  { cx: 210, cy: 86, r: 1.0, delay: 0.4, duration: 4.8, fill: '#c7d2fe' },
];

const MIDNIGHT_STARS: StarSpec[] = [
  { cx: 52, cy: 36, r: 1.1, delay: 0.4, duration: 4.2, fill: '#c7d2fe' },
  { cx: 98, cy: 64, r: 1.3, delay: 1.6, duration: 3.6, fill: '#a5f3fc' },
  { cx: 142, cy: 24, r: 1.6, delay: 0.8, duration: 4.5, flare: true, fill: '#e0e7ff' },
  { cx: 188, cy: 78, r: 1.1, delay: 2.2, duration: 3.8, fill: '#bae6fd' },
  { cx: 232, cy: 34, r: 1.4, delay: 1.1, duration: 4.0, fill: '#ffffff' },
  { cx: 266, cy: 88, r: 1.2, delay: 0.2, duration: 3.4, fill: '#a5b4fc' },
  { cx: 302, cy: 26, r: 1.5, delay: 1.9, duration: 4.6, flare: true, fill: '#67e8f9' },
  { cx: 388, cy: 28, r: 1.2, delay: 0.7, duration: 3.9, fill: '#e0e7ff' },
];

function TwinkleStar({
  star,
  reduced,
}: {
  star: StarSpec;
  reduced: boolean;
}) {
  const fill = star.fill ?? '#ffffff';
  return (
    <g transform={`translate(${star.cx} ${star.cy})`}>
      <motion.g
        style={{ transformOrigin: '0px 0px' }}
        animate={
          reduced
            ? { opacity: 0.75, scale: 1 }
            : {
                opacity: [0.3, 0.95, 0.3],
                scale: [0.82, 1.14, 0.82],
              }
        }
        transition={{
          duration: star.duration,
          delay: star.delay,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        {star.flare ? (
          <path
            d={`M0 ${-star.r * 2.5} L${star.r * 0.52} ${-star.r * 0.52} L${star.r * 2.5} 0 L${star.r * 0.52} ${star.r * 0.52} L0 ${star.r * 2.5} L${-star.r * 0.52} ${star.r * 0.52} L${-star.r * 2.5} 0 L${-star.r * 0.52} ${-star.r * 0.52} Z`}
            fill={fill}
          />
        ) : (
          <circle cx={0} cy={0} r={star.r} fill={fill} />
        )}
      </motion.g>
    </g>
  );
}

function CumulusCloud({
  x,
  y,
  scale = 1,
  opacity = 0.85,
  drift = 24,
  duration = 16,
  delay = 0,
  fill = '#ffffff',
  reduced,
}: {
  x: number;
  y: number;
  scale?: number;
  opacity?: number;
  drift?: number;
  duration?: number;
  delay?: number;
  fill?: string;
  reduced: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      <motion.g
        animate={reduced ? undefined : { x: [-drift * 0.45, drift * 0.55, -drift * 0.45] }}
        transition={{
          duration,
          delay,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        fill={fill}
      >
        <path d="M8 22 H58 A8 8 0 0 0 58 7 A10 10 0 0 0 42 5 A13 13 0 0 0 18 8 A7.5 7.5 0 0 0 8 22 Z" />
      </motion.g>
    </g>
  );
}

export function SkyBackdrop({ phase }: { phase: TimeOfDayPhase }) {
  const uid = useId().replace(/:/g, '');
  const reduced = Boolean(useReducedMotion());

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={phase}
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {/* LAYER 1: Full-width atmospheric ribbons & landscape ridges */}
        <svg
          viewBox="0 0 800 140"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
        >
          <defs>
            <linearGradient id={`${uid}-aurora1`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0" />
              <stop offset="45%" stopColor="#2dd4bf" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`${uid}-aurora2`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#818cf8" stopOpacity="0" />
              <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.26" />
              <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`${uid}-dawn-glow`} x1="0.7" y1="1" x2="0.7" y2="0">
              <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.36" />
              <stop offset="55%" stopColor="#fb7185" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#fb7185" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`${uid}-dusk-glow`} x1="0.75" y1="1" x2="0.75" y2="0">
              <stop offset="0%" stopColor="#fb923c" stopOpacity="0.42" />
              <stop offset="55%" stopColor="#e11d48" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#1e1b4b" stopOpacity="0" />
            </linearGradient>
          </defs>

          {phase === 'dawn' && (
            <>
              <motion.rect
                x="0"
                y="24"
                width="800"
                height="116"
                fill={`url(#${uid}-dawn-glow)`}
                animate={reduced ? undefined : { opacity: [0.75, 1, 0.75] }}
                transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
              />
              {/* Far mountain ridge */}
              <path
                d="M0 140 L0 112 Q140 88 300 106 T600 98 T800 108 L800 140 Z"
                fill="#3b1d45"
                opacity="0.34"
              />
              {/* Near mountain ridge */}
              <path
                d="M0 140 L0 124 Q190 108 380 122 T720 114 L800 118 L800 140 Z"
                fill="#22102c"
                opacity="0.42"
              />
            </>
          )}

          {phase === 'dusk' && (
            <>
              <motion.rect
                x="0"
                y="20"
                width="800"
                height="120"
                fill={`url(#${uid}-dusk-glow)`}
                animate={reduced ? undefined : { opacity: [0.8, 1, 0.8] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
              />
              {/* Far twilight ridge */}
              <path
                d="M0 140 L0 108 Q160 84 340 104 T650 94 T800 104 L800 140 Z"
                fill="#3b173c"
                opacity="0.46"
              />
              {/* Near twilight silhouette */}
              <path
                d="M0 140 L0 122 Q200 104 420 120 T800 114 L800 140 Z"
                fill="#161029"
                opacity="0.58"
              />
            </>
          )}

          {phase === 'night' && (
            <path
              d="M0 140 L0 126 Q220 112 460 124 T800 118 L800 140 Z"
              fill="#070c1a"
              opacity="0.55"
            />
          )}

          {phase === 'midnight' && (
            <>
              {/* Soft billowing aurora ribbon 1 */}
              <motion.path
                d="M-40 44 C120 12, 260 66, 430 34 C580 6, 700 54, 860 24 L860 88 C700 110, 560 62, 420 86 C260 112, 120 64, -40 94 Z"
                fill={`url(#${uid}-aurora1)`}
                animate={
                  reduced
                    ? undefined
                    : {
                        x: [-22, 26, -22],
                        y: [-4, 6, -4],
                        opacity: [0.65, 1, 0.65],
                      }
                }
                transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
              />
              {/* Soft billowing aurora ribbon 2 */}
              <motion.path
                d="M-60 28 C140 58, 310 10, 490 46 C640 74, 740 28, 880 44 L880 96 C730 78, 620 116, 470 92 C290 64, 130 108, -60 80 Z"
                fill={`url(#${uid}-aurora2)`}
                animate={
                  reduced
                    ? undefined
                    : {
                        x: [24, -24, 24],
                        y: [4, -5, 4],
                        opacity: [0.55, 0.9, 0.55],
                      }
                }
                transition={{ duration: 18, delay: 1.5, repeat: Infinity, ease: 'easeInOut' }}
              />
              <path
                d="M0 140 L0 128 Q260 116 520 126 T800 122 L800 140 Z"
                fill="#050814"
                opacity="0.6"
              />
            </>
          )}
        </svg>

        {/* LAYER 2: Right-anchored aspect-locked celestial scene (circles stay perfectly round!) */}
        <svg
          viewBox="0 0 420 140"
          preserveAspectRatio="xMaxYMid slice"
          className="absolute inset-0 h-full w-full"
        >
          <defs>
            <radialGradient id={`${uid}-day-halo`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fde047" stopOpacity="0.45" />
              <stop offset="55%" stopColor="#facc15" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#facc15" stopOpacity="0" />
            </radialGradient>
            <radialGradient id={`${uid}-dawn-halo`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fef08a" stopOpacity="0.55" />
              <stop offset="55%" stopColor="#fda4af" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#fda4af" stopOpacity="0" />
            </radialGradient>
            <radialGradient id={`${uid}-dusk-halo`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fed7aa" stopOpacity="0.55" />
              <stop offset="55%" stopColor="#fb923c" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#fb923c" stopOpacity="0" />
            </radialGradient>
            <radialGradient id={`${uid}-moon-halo`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.34" />
              <stop offset="60%" stopColor="#bae6fd" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#bae6fd" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`${uid}-shoot`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="35%" stopColor="#bae6fd" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#bae6fd" stopOpacity="0" />
            </linearGradient>
            <clipPath id={`${uid}-dusk-sun-clip`}>
              <circle cx="0" cy="0" r="28" />
            </clipPath>
            <clipPath id={`${uid}-horizon-clip`}>
              <rect x="0" y="0" width="420" height="114" />
            </clipPath>
          </defs>

          {/* ---------------------- DAY ---------------------- */}
          {phase === 'day' && (
            <>
              {/* Subtle warm sunlight shafts */}
              <motion.g
                opacity="0.14"
                animate={reduced ? undefined : { opacity: [0.1, 0.2, 0.1] }}
                transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
              >
                <polygon points="354,40 245,140 282,140 364,46" fill="#fef08a" />
                <polygon points="366,46 310,140 342,140 374,50" fill="#fef9c3" />
              </motion.g>

              {/* Sun centered cleanly at (358, 42) — zero wobble rotation */}
              <g transform="translate(358 42)">
                <motion.circle
                  cx={0}
                  cy={0}
                  r={40}
                  fill={`url(#${uid}-day-halo)`}
                  style={{ transformOrigin: '0px 0px' }}
                  animate={reduced ? undefined : { scale: [0.94, 1.08, 0.94] }}
                  transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                />
                <motion.g
                  style={{ transformOrigin: '0px 0px' }}
                  animate={reduced ? undefined : { rotate: 360 }}
                  transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
                >
                  {Array.from({ length: 12 }).map((_, i) => (
                    <line
                      key={i}
                      x1="0"
                      y1="-23"
                      x2="0"
                      y2={i % 2 === 0 ? '-29' : '-26.5'}
                      stroke="#f59e0b"
                      strokeWidth={i % 2 === 0 ? '2.4' : '1.8'}
                      strokeLinecap="round"
                      opacity={i % 2 === 0 ? 0.9 : 0.65}
                      transform={`rotate(${i * 30})`}
                    />
                  ))}
                </motion.g>
                <circle cx={0} cy={0} r={16.5} fill="#fbbf24" />
                <circle cx={-3} cy={-3} r={11.5} fill="#fde047" opacity="0.65" />
              </g>

              {/* Parallax layered cumulus clouds */}
              <CumulusCloud
                x={218}
                y={18}
                scale={0.85}
                opacity={0.55}
                drift={28}
                duration={22}
                reduced={reduced}
              />
              <CumulusCloud
                x={276}
                y={74}
                scale={1.02}
                opacity={0.86}
                drift={20}
                duration={17}
                delay={-5}
                reduced={reduced}
              />
              <CumulusCloud
                x={146}
                y={84}
                scale={0.72}
                opacity={0.62}
                drift={34}
                duration={25}
                delay={-11}
                reduced={reduced}
              />
            </>
          )}

          {/* ---------------------- DAWN ---------------------- */}
          {phase === 'dawn' && (
            <>
              {DAWN_STARS.map((s, i) => (
                <TwinkleStar key={i} star={s} reduced={reduced} />
              ))}

              {/* Rising sun clipped cleanly at horizon line */}
              <g clipPath={`url(#${uid}-horizon-clip)`}>
                <g transform="translate(342 110)">
                  <motion.circle
                    cx={0}
                    cy={0}
                    r={56}
                    fill={`url(#${uid}-dawn-halo)`}
                    style={{ transformOrigin: '0px 0px' }}
                    animate={reduced ? undefined : { scale: [0.95, 1.07, 0.95] }}
                    transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                  />
                  <motion.g
                    style={{ transformOrigin: '0px 0px' }}
                    animate={reduced ? undefined : { rotate: 360 }}
                    transition={{ duration: 64, repeat: Infinity, ease: 'linear' }}
                  >
                    {Array.from({ length: 12 }).map((_, i) => (
                      <line
                        key={i}
                        x1="0"
                        y1="-30"
                        x2="0"
                        y2="-36"
                        stroke="#fde68a"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        opacity="0.7"
                        transform={`rotate(${i * 30})`}
                      />
                    ))}
                  </motion.g>
                  <motion.g
                    animate={reduced ? undefined : { y: [1.5, -2, 1.5] }}
                    transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    <circle cx={0} cy={0} r={24} fill="#fda4af" />
                    <circle cx={0} cy={-3} r={18} fill="#fde68a" opacity="0.55" />
                  </motion.g>
                </g>
              </g>

              {/* Soft morning mist bands drifting in opposite directions */}
              <motion.g
                stroke="#fed7aa"
                strokeLinecap="round"
                opacity="0.48"
                animate={reduced ? undefined : { x: [-12, 14, -12] }}
                transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
              >
                <line x1="210" y1="54" x2="278" y2="54" strokeWidth="2.2" />
                <line x1="242" y1="66" x2="296" y2="66" strokeWidth="1.6" opacity="0.7" />
              </motion.g>
              <motion.g
                stroke="#fbcfe8"
                strokeLinecap="round"
                opacity="0.38"
                animate={reduced ? undefined : { x: [10, -14, 10] }}
                transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
              >
                <line x1="168" y1="78" x2="232" y2="78" strokeWidth="1.8" />
                <line x1="300" y1="42" x2="348" y2="42" strokeWidth="1.5" />
              </motion.g>

              {/* Two tiny distant gliding birds */}
              <motion.g
                fill="none"
                stroke="#fff7ed"
                strokeWidth="1.3"
                strokeLinecap="round"
                opacity="0.65"
                animate={
                  reduced
                    ? undefined
                    : { x: [0, 18, 0], y: [0, -3.5, 0] }
                }
                transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
              >
                <path d="M262 38 Q266 34 270 38 Q274 34 278 38" />
                <path d="M282 46 Q285 43 288 46 Q291 43 294 46" opacity="0.75" />
              </motion.g>
            </>
          )}

          {/* ---------------------- DUSK ---------------------- */}
          {phase === 'dusk' && (
            <>
              {/* First evening star appearing above twilight */}
              <TwinkleStar
                star={{ cx: 248, cy: 22, r: 1.5, delay: 0.4, duration: 3.8, flare: true, fill: '#fef3c7' }}
                reduced={reduced}
              />
              <TwinkleStar
                star={{ cx: 190, cy: 32, r: 1.1, delay: 1.4, duration: 4.2, fill: '#fed7aa' }}
                reduced={reduced}
              />

              {/* Setting sun behind far ridge with retro-print horizontal bands */}
              <g clipPath={`url(#${uid}-horizon-clip)`}>
                <g transform="translate(342 92)">
                  <motion.circle
                    cx={0}
                    cy={0}
                    r={58}
                    fill={`url(#${uid}-dusk-halo)`}
                    style={{ transformOrigin: '0px 0px' }}
                    animate={reduced ? undefined : { scale: [0.95, 1.07, 0.95] }}
                    transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
                  />
                  <motion.g
                    animate={reduced ? undefined : { y: [-1.5, 2, -1.5] }}
                    transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    <circle cx={0} cy={0} r={28} fill="#fb923c" />
                    <circle cx={0} cy={-5} r={22} fill="#fbbf24" opacity="0.45" />
                    <g clipPath={`url(#${uid}-dusk-sun-clip)`} fill="#5b1f44" opacity="0.62">
                      <rect x="-32" y="3" width="64" height="2.4" />
                      <rect x="-32" y="9.5" width="64" height="3.2" />
                      <rect x="-32" y="17" width="64" height="4.5" />
                    </g>
                  </motion.g>
                </g>
              </g>

              {/* Calm golden-hour cloud streaks */}
              <motion.g
                stroke="#fed7aa"
                strokeLinecap="round"
                opacity="0.45"
                animate={reduced ? undefined : { x: [-14, 14, -14] }}
                transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
              >
                <line x1="200" y1="46" x2="274" y2="46" strokeWidth="2.4" />
                <line x1="234" y1="58" x2="296" y2="58" strokeWidth="1.6" opacity="0.7" />
              </motion.g>
              <motion.g
                stroke="#fdba74"
                strokeLinecap="round"
                opacity="0.34"
                animate={reduced ? undefined : { x: [12, -12, 12] }}
                transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
              >
                <line x1="306" y1="36" x2="368" y2="36" strokeWidth="1.8" />
              </motion.g>
            </>
          )}

          {/* ---------------------- NIGHT ---------------------- */}
          {phase === 'night' && (
            <>
              {NIGHT_STARS.map((s, i) => (
                <TwinkleStar key={i} star={s} reduced={reduced} />
              ))}

              {/* Tapered shooting star gliding smoothly across open sky */}
              {!reduced && (
                <g transform="translate(268 18) rotate(-24)">
                  <motion.line
                    x1="0"
                    y1="0"
                    x2="46"
                    y2="0"
                    stroke={`url(#${uid}-shoot)`}
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    initial={{ x: 64, opacity: 0, scaleX: 0.4 }}
                    animate={{
                      x: [64, -120, -120],
                      opacity: [0, 0.95, 0, 0],
                      scaleX: [0.4, 1, 0.6, 0.4],
                    }}
                    transition={{
                      duration: 6.8,
                      times: [0, 0.12, 0.24, 1],
                      repeat: Infinity,
                      ease: 'easeOut',
                    }}
                  />
                </g>
              )}

              {/* Crescent moon centered cleanly at (358, 46) */}
              <g transform="translate(358 46)">
                <motion.circle
                  cx={0}
                  cy={0}
                  r={36}
                  fill={`url(#${uid}-moon-halo)`}
                  style={{ transformOrigin: '0px 0px' }}
                  animate={reduced ? undefined : { scale: [0.95, 1.06, 0.95] }}
                  transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
                />
                <motion.g
                  style={{ transformOrigin: '0px 0px' }}
                  animate={
                    reduced
                      ? undefined
                      : { y: [-2, 2.5, -2], rotate: [-4, 3, -4] }
                  }
                  transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <path
                    d="M6 -16 A18 18 0 1 0 18 12 A14 14 0 1 1 6 -16 Z"
                    fill="#fef9c3"
                  />
                </motion.g>
              </g>
            </>
          )}

          {/* ---------------------- MIDNIGHT ---------------------- */}
          {phase === 'midnight' && (
            <>
              {MIDNIGHT_STARS.map((s, i) => (
                <TwinkleStar key={i} star={s} reduced={reduced} />
              ))}

              {/* Subtle floating starlight motes */}
              {!reduced &&
                [
                  { x: 170, y: 98, d: 0 },
                  { x: 254, y: 106, d: 2.1 },
                  { x: 314, y: 102, d: 3.8 },
                ].map((m, idx) => (
                  <motion.circle
                    key={idx}
                    cx={m.x}
                    cy={m.y}
                    r={1.1}
                    fill="#a5f3fc"
                    animate={{
                      y: [0, -12, 0],
                      opacity: [0.15, 0.7, 0.15],
                    }}
                    transition={{
                      duration: 6.5,
                      delay: m.d,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  />
                ))}

              {/* Detailed full moon centered cleanly at (358, 72) */}
              <g transform="translate(358 72)">
                <motion.circle
                  cx={0}
                  cy={0}
                  r={36}
                  fill={`url(#${uid}-moon-halo)`}
                  style={{ transformOrigin: '0px 0px' }}
                  animate={reduced ? undefined : { scale: [0.96, 1.05, 0.96] }}
                  transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
                />
                <motion.g
                  style={{ transformOrigin: '0px 0px' }}
                  animate={reduced ? undefined : { y: [-2, 2, -2] }}
                  transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <circle cx={0} cy={0} r={17} fill="#e2e8f0" />
                  <circle cx={-5} cy={-4} r={3.6} fill="#cbd5e1" opacity="0.85" />
                  <circle cx={6} cy={4} r={2.6} fill="#cbd5e1" opacity="0.78" />
                  <circle cx={-1} cy={7} r={1.8} fill="#cbd5e1" opacity="0.7" />
                  <circle cx={5} cy={-6} r={1.5} fill="#cbd5e1" opacity="0.6" />
                </motion.g>
              </g>
            </>
          )}
        </svg>
      </motion.div>
    </AnimatePresence>
  );
}
