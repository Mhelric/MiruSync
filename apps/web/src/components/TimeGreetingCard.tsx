import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowUpRight, BookOpen, Tv } from 'lucide-react';
import { getTimeOfDayInfo, type TimeOfDayPhase } from '@mirusync/core';
import { SkyBackdrop } from './SkyBackdrop';
import { RollingNumber } from './motion/TactilePrimitives';
import { SPRING_SNAPPY, SPRING_SOFT } from '../lib/springs';

interface TimeGreetingCardProps {
  username?: string;
  animeCount?: number;
  mangaCount?: number;
  compact?: boolean;
}

/* Muted, editorial OKLCH time-of-day atmospheric tones (no neon gradients) */
const THEME_STYLES: Record<
  TimeOfDayPhase,
  {
    background: string;
    borderColor: string;
    textColor: string;
    subTextColor: string;
    accentColor: string;
    wellBg: string;
    wellBorder: string;
  }
> = {
  dawn: {
    background:
      'linear-gradient(125deg, oklch(0.24 0.045 292) 0%, oklch(0.32 0.065 340) 58%, oklch(0.46 0.075 18) 100%)',
    borderColor: 'oklch(0.62 0.06 18 / 0.35)',
    textColor: 'oklch(0.97 0.012 65)',
    subTextColor: 'oklch(0.86 0.05 60)',
    accentColor: 'oklch(0.91 0.09 78)',
    wellBg: 'oklch(0.16 0.025 295 / 0.5)',
    wellBorder: 'oklch(0.82 0.05 40 / 0.24)',
  },
  day: {
    background:
      'linear-gradient(125deg, oklch(0.88 0.045 232) 0%, oklch(0.93 0.025 225) 60%, oklch(0.94 0.038 88) 100%)',
    borderColor: 'oklch(0.72 0.06 230 / 0.48)',
    textColor: 'oklch(0.2 0.025 250)',
    subTextColor: 'oklch(0.38 0.08 236)',
    accentColor: 'oklch(0.44 0.13 238)',
    wellBg: 'oklch(1 0 0 / 0.62)',
    wellBorder: 'oklch(0.55 0.08 234 / 0.26)',
  },
  dusk: {
    background:
      'linear-gradient(125deg, oklch(0.23 0.045 280) 0%, oklch(0.32 0.075 12) 55%, oklch(0.45 0.1 46) 100%)',
    borderColor: 'oklch(0.62 0.09 42 / 0.36)',
    textColor: 'oklch(0.97 0.012 72)',
    subTextColor: 'oklch(0.87 0.06 58)',
    accentColor: 'oklch(0.9 0.11 82)',
    wellBg: 'oklch(0.16 0.025 290 / 0.5)',
    wellBorder: 'oklch(0.82 0.07 52 / 0.25)',
  },
  night: {
    background:
      'linear-gradient(125deg, oklch(0.175 0.025 258) 0%, oklch(0.22 0.042 252) 60%, oklch(0.255 0.048 265) 100%)',
    borderColor: 'oklch(0.42 0.055 256 / 0.42)',
    textColor: 'oklch(0.96 0.008 250)',
    subTextColor: 'oklch(0.77 0.085 232)',
    accentColor: 'oklch(0.8 0.11 232)',
    wellBg: 'oklch(0.13 0.018 258 / 0.58)',
    wellBorder: 'oklch(0.62 0.07 242 / 0.26)',
  },
  midnight: {
    background:
      'linear-gradient(125deg, oklch(0.145 0.015 262) 0%, oklch(0.185 0.026 264) 60%, oklch(0.215 0.038 272) 100%)',
    borderColor: 'oklch(0.36 0.04 268 / 0.45)',
    textColor: 'oklch(0.955 0.006 255)',
    subTextColor: 'oklch(0.74 0.065 268)',
    accentColor: 'oklch(0.78 0.095 268)',
    wellBg: 'oklch(0.11 0.012 262 / 0.65)',
    wellBorder: 'oklch(0.55 0.06 268 / 0.24)',
  },
};

export function TimeGreetingCard({
  username,
  animeCount,
  mangaCount,
  compact = false,
}: TimeGreetingCardProps) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  const info = getTimeOfDayInfo(now);
  const theme = THEME_STYLES[info.phase];

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={SPRING_SOFT}
      className={`surface-grain relative overflow-hidden rounded-xl border shadow-sm transition-colors duration-700 ${
        compact ? 'p-4 space-y-3' : 'p-5 sm:p-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4'
      }`}
      style={{
        background: theme.background,
        borderColor: theme.borderColor,
        color: theme.textColor,
      }}
    >
      <SkyBackdrop phase={info.phase} />

      <div className="relative z-10 space-y-1.5">
        <p
          className="text-xs font-medium"
          style={{ color: theme.subTextColor }}
        >
          {info.greeting} · {info.label}
        </p>

        <h1
          className={`${compact ? 'text-2xl' : 'text-2xl sm:text-3xl'} font-bold tracking-tight`}
          style={{ color: theme.textColor }}
        >
          {username ?? 'Tracker'}
        </h1>
      </div>

      <div className="relative z-10 flex flex-wrap items-center gap-2">
        <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.96 }} transition={SPRING_SNAPPY}>
          <Link
            to="/anime"
            className="inline-flex items-center gap-2.5 rounded-lg backdrop-blur-sm px-3.5 py-2 transition-colors"
            style={{
              backgroundColor: theme.wellBg,
              border: `1px solid ${theme.wellBorder}`,
            }}
          >
            <Tv className="h-4 w-4 shrink-0" style={{ color: theme.accentColor }} />
            <span className="text-sm font-bold font-mono" style={{ color: theme.accentColor }}>
              <RollingNumber value={animeCount ?? '—'} />
            </span>
            <span className="text-xs font-medium" style={{ color: theme.textColor }}>
              Anime
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 opacity-60" style={{ color: theme.textColor }} />
          </Link>
        </motion.div>

        <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.96 }} transition={SPRING_SNAPPY}>
          <Link
            to="/manga"
            className="inline-flex items-center gap-2.5 rounded-lg backdrop-blur-sm px-3.5 py-2 transition-colors"
            style={{
              backgroundColor: theme.wellBg,
              border: `1px solid ${theme.wellBorder}`,
            }}
          >
            <BookOpen className="h-4 w-4 shrink-0" style={{ color: theme.accentColor }} />
            <span className="text-sm font-bold font-mono" style={{ color: theme.accentColor }}>
              <RollingNumber value={mangaCount ?? '—'} />
            </span>
            <span className="text-xs font-medium" style={{ color: theme.textColor }}>
              Manga
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 opacity-60" style={{ color: theme.textColor }} />
          </Link>
        </motion.div>
      </div>
    </motion.section>
  );
}
