import { useState } from 'react';
import { motion } from 'motion/react';
import { Minus, Plus, Trash2, X } from 'lucide-react';
import {
  formatMediaTitle,
  useLocalPrefsStore,
  useSettingsStore,
  type EntryUpdate,
  type ListEntry,
  type ListStatus,
} from '@mirusync/core';
import { SpringSheet } from './motion/TactilePrimitives';
import { SPRING_SNAPPY, SPRING_TACTILE } from '../lib/springs';
import { pushToast } from '../lib/toast';

const ANIME_STATUSES: { key: ListStatus; label: string }[] = [
  { key: 'CURRENT', label: 'Watching' },
  { key: 'PLANNING', label: 'Plan to watch' },
  { key: 'COMPLETED', label: 'Completed' },
  { key: 'PAUSED', label: 'On hold' },
  { key: 'DROPPED', label: 'Dropped' },
];

const MANGA_STATUSES: { key: ListStatus; label: string }[] = [
  { key: 'CURRENT', label: 'Reading' },
  { key: 'PLANNING', label: 'Plan to read' },
  { key: 'COMPLETED', label: 'Completed' },
  { key: 'PAUSED', label: 'On hold' },
  { key: 'DROPPED', label: 'Dropped' },
];

export function MobileEditEntryModal({
  entry,
  onClose,
  onSave,
  onDelete,
}: {
  entry: ListEntry;
  onClose: () => void;
  onSave: (update: EntryUpdate) => void;
  onDelete: (mediaId: string) => void;
}) {
  const titleLang = useSettingsStore((s) => s.settings.title_language);
  const shortTitles = useLocalPrefsStore((s) => s.shortTitles);
  const displayTitle = formatMediaTitle(entry.media, titleLang, shortTitles);
  const [status, setStatus] = useState<ListStatus>(entry.status);
  const [progress, setProgress] = useState<number>(entry.progress);
  const [score, setScore] = useState<number>(entry.score ?? 0);

  const isAnime = entry.media.type === 'ANIME';
  const maxTotal = isAnime ? entry.media.episodes : entry.media.chapters;
  const statuses = isAnime ? ANIME_STATUSES : MANGA_STATUSES;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSave({
      mediaId: entry.media.id,
      type: entry.media.type,
      status,
      progress: Math.max(0, maxTotal ? Math.min(progress, maxTotal) : progress),
      score: score > 0 ? score : undefined,
    });
    pushToast('Entry updated', { detail: displayTitle, tone: 'success' });
    onClose();
  }

  return (
    <SpringSheet open onClose={onClose} align="bottom" ariaLabel={`Edit ${displayTitle}`}>
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto overscroll-contain rounded-t-2xl border-t border-slate-700/80 bg-slate-900 p-4 sm:p-5 pb-8 shadow-2xl space-y-4"
      >
        <div
          aria-hidden="true"
          className="mx-auto h-1.5 w-10 rounded-full bg-slate-700/90 touch-none"
        />

        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs font-medium text-sky-400">
              {isAnime ? 'Edit anime entry' : 'Edit manga entry'}
            </div>
            <h3 className="text-base font-bold text-slate-100 line-clamp-2 mt-0.5">
              {displayTitle}
            </h3>
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            transition={SPRING_SNAPPY}
            onClick={onClose}
            aria-label="Close"
            className="h-8 w-8 rounded-lg bg-slate-800 flex items-center justify-center text-slate-400 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </motion.button>
        </div>

        {/* Status Chips */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-400">Status</label>
          <div className="flex flex-wrap gap-1.5">
            {statuses.map((s) => {
              const active = status === s.key;
              return (
                <motion.button
                  key={s.key}
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  transition={SPRING_SNAPPY}
                  onClick={() => setStatus(s.key)}
                  className={`relative rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'text-slate-950 font-semibold'
                      : 'border border-slate-800 bg-slate-950/60 text-slate-300'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="mobile-edit-status-pill"
                      transition={SPRING_TACTILE}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-lg bg-sky-500"
                    />
                  )}
                  <span className="relative z-10">{s.label}</span>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Progress Stepper */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-400">
            {isAnime ? 'Episodes' : 'Chapters'} {maxTotal ? `of ${maxTotal}` : ''}
          </label>
          <div className="flex items-center gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              transition={SPRING_SNAPPY}
              onClick={() => setProgress((p) => Math.max(0, p - 1))}
              className="h-10 w-10 shrink-0 rounded-lg border border-slate-700 bg-slate-800/70 flex items-center justify-center text-slate-200 cursor-pointer"
            >
              <Minus className="h-4 w-4" />
            </motion.button>
            <input
              type="number"
              min={0}
              max={maxTotal ?? undefined}
              value={progress}
              onChange={(e) => setProgress(Number(e.target.value) || 0)}
              className="tactile-well w-full h-10 rounded-lg text-center text-sm font-mono text-slate-100 focus:outline-none"
            />
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              transition={SPRING_SNAPPY}
              onClick={() =>
                setProgress((p) => (maxTotal ? Math.min(maxTotal, p + 1) : p + 1))
              }
              className="h-10 w-10 shrink-0 rounded-lg border border-sky-500/40 bg-sky-500/15 flex items-center justify-center text-sky-300 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
            </motion.button>
          </div>
        </div>

        {/* Tactile 0–10 Score Strip */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-slate-400">Score</label>
            <span className="text-xs font-mono text-amber-300">
              {score > 0 ? `${score} / 10` : 'Unrated'}
            </span>
          </div>
          <div className="grid grid-cols-11 gap-1 rounded-lg border border-slate-800 bg-slate-950/70 p-1">
            {Array.from({ length: 11 }, (_, n) => {
              const active = score === n;
              return (
                <button
                  key={n}
                  type="button"
                  onClick={() => setScore(n)}
                  className={`relative h-8 rounded-md text-xs font-mono font-medium cursor-pointer transition-colors ${
                    active ? 'text-slate-950 font-bold' : 'text-slate-400'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="mobile-edit-score-pill"
                      transition={SPRING_TACTILE}
                      className={`absolute inset-0 rounded-md ${
                        n === 0 ? 'bg-slate-400' : 'bg-amber-400'
                      }`}
                    />
                  )}
                  <span className="relative z-10">{n === 0 ? '–' : n}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            transition={SPRING_SNAPPY}
            onClick={() => {
              onDelete(entry.media.id);
              pushToast('Removed from list', { detail: displayTitle, tone: 'danger' });
              onClose();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs font-semibold text-rose-300 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Remove
          </motion.button>

          <motion.button
            type="submit"
            whileTap={{ scale: 0.96 }}
            transition={SPRING_SNAPPY}
            className="flex-1 rounded-lg bg-sky-500 hover:bg-sky-400 py-2.5 px-4 text-sm font-semibold text-slate-950 cursor-pointer"
          >
            Save changes
          </motion.button>
        </div>
      </form>
    </SpringSheet>
  );
}
