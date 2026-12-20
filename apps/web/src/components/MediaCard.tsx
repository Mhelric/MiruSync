import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Edit3, Star } from 'lucide-react';
import {
  formatMediaTitle,
  formatScore,
  useLocalPrefsStore,
  useSettingsStore,
  type ListEntry,
  type ScoreFormat,
} from '@mirusync/core';
import {
  IncrementButton,
  RollingNumber,
  SpringProgressBar,
  TactilePosterCard,
} from './motion/TactilePrimitives';
import { SPRING_SNAPPY } from '../lib/springs';
import { pushToast } from '../lib/toast';

interface MediaCardProps {
  entry: ListEntry;
  layout?: 'grid' | 'list' | 'compact';
  scoreFormat?: ScoreFormat;
  onIncrement: (entry: ListEntry) => void;
  onEdit: (entry: ListEntry) => void;
}

export function MediaCard({
  entry,
  layout = 'grid',
  scoreFormat = 'POINT_10',
  onIncrement,
  onEdit,
}: MediaCardProps) {
  const titleLang = useSettingsStore((s) => s.settings.title_language);
  const shortTitles = useLocalPrefsStore((s) => s.shortTitles);
  const scoreFormatOverride = useLocalPrefsStore((s) => s.scoreFormatOverride);
  const effectiveScoreFormat =
    scoreFormatOverride === 'ACCOUNT' ? scoreFormat : scoreFormatOverride;

  const { media } = entry;
  const title = formatMediaTitle(media, titleLang, shortTitles);
  const total = media.type === 'ANIME' ? media.episodes : media.chapters;
  const unit = media.type === 'ANIME' ? 'Ep' : 'Ch';
  const pct = total && total > 0 ? Math.min(100, Math.round((entry.progress / total) * 100)) : 0;
  const canIncrement = !total || entry.progress < total;
  const detailPath = `/media/${media.type.toLowerCase()}/${encodeURIComponent(media.id)}`;

  function handleIncrement() {
    onIncrement(entry);
    const next = entry.progress + 1;
    pushToast(
      total && next >= total ? 'Marked completed' : `Logged ${unit} ${next}`,
      { detail: title, tone: 'success' }
    );
  }

  if (layout === 'compact') {
    return (
      <motion.div
        whileHover={{ x: 2 }}
        transition={SPRING_SNAPPY}
        className="tactile-card flex items-center justify-between gap-3 rounded-lg px-3 py-2"
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <Link
            to={detailPath}
            className="text-xs sm:text-[13px] font-medium text-slate-100 hover:text-sky-400 truncate transition-colors"
          >
            {title}
          </Link>
          {media.format && (
            <span className="hidden sm:inline rounded-md bg-slate-800/90 px-1.5 py-0.5 text-[10px] font-mono text-slate-400 shrink-0">
              {media.format}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <span className="text-xs font-mono text-slate-300 flex items-center gap-1">
            <span>{unit}</span>
            <RollingNumber value={entry.progress} />
            <span className="text-slate-500">/{total ?? '?'}</span>
          </span>
          {entry.score ? (
            <span className="inline-flex items-center gap-1 rounded-md bg-slate-800/90 px-1.5 py-0.5 text-[11px] font-mono text-amber-300">
              <Star className="h-2.5 w-2.5 fill-amber-300" />
              {formatScore(entry.score, effectiveScoreFormat)}
            </span>
          ) : null}
          {canIncrement && (
            <IncrementButton label="1" compact onClick={handleIncrement} />
          )}
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            transition={SPRING_SNAPPY}
            onClick={() => onEdit(entry)}
            title="Edit entry"
            className="rounded-md border border-slate-700 hover:border-slate-600 bg-slate-800/80 p-1.5 text-slate-300 hover:text-white cursor-pointer transition-colors"
          >
            <Edit3 className="h-3 w-3" />
          </motion.button>
        </div>
      </motion.div>
    );
  }

  if (layout === 'list') {
    return (
      <motion.div
        whileHover={{ y: -1 }}
        transition={SPRING_SNAPPY}
        className="tactile-card flex items-center gap-4 rounded-xl p-3"
      >
        <Link to={detailPath} className="shrink-0 overflow-hidden rounded-lg">
          <img
            src={media.coverUrl || 'https://placehold.co/80x112/0f172a/64748b?text=No+Cover'}
            alt={title}
            loading="lazy"
            className="h-16 w-12 object-cover bg-slate-800 transition-transform duration-300 hover:scale-105"
          />
        </Link>

        <div className="flex-1 min-w-0">
          <Link
            to={detailPath}
            className="font-medium text-sm text-slate-100 hover:text-sky-400 truncate block transition-colors"
          >
            {title}
          </Link>
          <div className="mt-1 flex items-center gap-3 text-xs text-slate-400 font-mono">
            <span className="inline-flex items-center gap-1">
              <span>{unit}</span>
              <RollingNumber value={entry.progress} className="text-slate-200" />
              <span>/ {total ?? '?'}</span>
            </span>
            {media.format && <span>{media.format}</span>}
          </div>
          <div className="mt-2 max-w-xs">
            <SpringProgressBar percent={pct} className="h-1.5" />
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {entry.score ? (
            <span className="inline-flex items-center gap-1 rounded-md bg-slate-800/90 px-2 py-1 text-xs font-mono text-amber-300">
              <Star className="h-3 w-3 fill-amber-300" />
              {formatScore(entry.score, effectiveScoreFormat)}
            </span>
          ) : null}

          {canIncrement && <IncrementButton label="1" onClick={handleIncrement} />}

          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            transition={SPRING_SNAPPY}
            onClick={() => onEdit(entry)}
            title="Edit entry"
            className="rounded-lg border border-slate-700 hover:border-slate-600 bg-slate-800/80 p-1.5 text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <Edit3 className="h-3.5 w-3.5" />
          </motion.button>
        </div>
      </motion.div>
    );
  }

  return (
    <TactilePosterCard className="group rounded-xl overflow-hidden flex flex-col h-full">
      <Link to={detailPath} className="relative aspect-[3/4] bg-slate-900 overflow-hidden block">
        <img
          src={media.coverUrl || 'https://placehold.co/300x420/0f172a/64748b?text=No+Cover'}
          alt={title}
          loading="lazy"
          className="h-full w-full object-cover group-hover:scale-[1.035] transition-transform duration-500 ease-out"
        />
        {entry.score ? (
          <span className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-md bg-slate-950/85 backdrop-blur-xs px-1.5 py-0.5 text-[11px] font-mono text-amber-300 border border-white/10">
            <Star className="h-2.5 w-2.5 fill-amber-300" />
            {formatScore(entry.score, effectiveScoreFormat)}
          </span>
        ) : null}
        {media.isAdult ? (
          <span className="absolute bottom-2 left-2 rounded-md bg-rose-600/95 px-1.5 py-0.5 text-[10px] font-semibold text-white">
            18+
          </span>
        ) : null}
      </Link>

      <div className="p-3 flex-1 flex flex-col justify-between gap-2.5">
        <Link
          to={detailPath}
          className="font-medium text-[13px] text-slate-100 hover:text-sky-400 line-clamp-2 leading-snug transition-colors"
        >
          {title}
        </Link>

        <div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono mb-1.5">
            <span className="inline-flex items-center gap-1">
              <span>{unit}</span>
              <RollingNumber value={entry.progress} className="text-slate-200 font-medium" />
              <span>/ {total ?? '?'}</span>
            </span>
            <RollingNumber value={`${pct}%`} />
          </div>
          <SpringProgressBar percent={pct} className="h-1.5 mb-2.5" />

          <div className="flex items-center gap-1.5">
            {canIncrement && (
              <IncrementButton
                label={`1 ${unit}`}
                onClick={handleIncrement}
                className="flex-1"
              />
            )}
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              transition={SPRING_SNAPPY}
              onClick={() => onEdit(entry)}
              title="Edit entry"
              className="inline-flex items-center justify-center rounded-lg border border-slate-700 hover:border-slate-600 bg-slate-800/80 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              <Edit3 className="h-3.5 w-3.5" />
            </motion.button>
          </div>
        </div>
      </div>
    </TactilePosterCard>
  );
}
