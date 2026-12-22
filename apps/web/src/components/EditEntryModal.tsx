import { useState } from 'react';
import { motion } from 'motion/react';
import { Minus, Plus, Trash2, X } from 'lucide-react';
import {
  formatMediaTitle,
  type EntryUpdate,
  type ListEntry,
  type ListStatus,
} from '@mirusync/core';
import { SpringModal } from './motion/TactilePrimitives';
import { SPRING_SNAPPY, SPRING_TACTILE } from '../lib/springs';
import { pushToast } from '../lib/toast';

interface EditEntryModalProps {
  entry: ListEntry;
  onClose: () => void;
  onSave: (update: EntryUpdate) => void;
  onDelete: (mediaId: string) => void;
}

const STATUS_OPTIONS: { value: ListStatus; label: string }[] = [
  { value: 'CURRENT', label: 'Watching / Reading' },
  { value: 'PLANNING', label: 'Plan to Watch / Read' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'PAUSED', label: 'On Hold' },
  { value: 'DROPPED', label: 'Dropped' },
  { value: 'REPEATING', label: 'Rewatching / Rereading' },
];

export function EditEntryModal({
  entry,
  onClose,
  onSave,
  onDelete,
}: EditEntryModalProps) {
  const { media } = entry;
  const displayTitle = formatMediaTitle(media, 'romaji');
  const [status, setStatus] = useState<ListStatus>(entry.status);
  const [progress, setProgress] = useState<number>(entry.progress);
  const [progressVolumes, setProgressVolumes] = useState<number>(
    entry.progressVolumes ?? 0
  );
  const [score10, setScore10] = useState<number>(
    entry.score ? Math.round(entry.score / 10) : 0
  );
  const [startedAt, setStartedAt] = useState<string>(entry.startedAt ?? '');
  const [completedAt, setCompletedAt] = useState<string>(entry.completedAt ?? '');
  const [repeat, setRepeat] = useState<number>(entry.repeat ?? 0);
  const [notes, setNotes] = useState<string>(entry.notes ?? '');

  const maxProgress = media.type === 'ANIME' ? media.episodes : media.chapters;

  function clampProgress(next: number) {
    if (next < 0) return 0;
    if (maxProgress && next > maxProgress) return maxProgress;
    return next;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSave({
      mediaId: media.id,
      type: media.type,
      status,
      progress,
      progressVolumes: media.type === 'MANGA' ? progressVolumes : undefined,
      score: score10 * 10,
      startedAt: startedAt || undefined,
      completedAt: completedAt || undefined,
      repeat,
      notes: notes || undefined,
    });
    pushToast('Entry updated', { detail: displayTitle, tone: 'success' });
    onClose();
  }

  return (
    <SpringModal
      open
      onClose={onClose}
      align="bottom-mobile"
      className="max-w-lg"
      ariaLabel={`Edit ${displayTitle}`}
    >
      <div className="max-h-[90vh] overflow-y-auto overscroll-contain rounded-t-2xl sm:rounded-xl border border-slate-700/80 bg-slate-900 p-5 sm:p-6 shadow-2xl">
        <div
          aria-hidden="true"
          className="mx-auto -mt-2 mb-4 h-1.5 w-10 rounded-full bg-slate-700/90 cursor-grab active:cursor-grabbing touch-none"
        />
        <div className="flex items-start justify-between gap-4 mb-5">
          <div className="min-w-0">
            <p className="text-xs font-medium text-sky-400">
              {media.type === 'ANIME' ? 'Edit anime entry' : 'Edit manga entry'}
            </p>
            <h2 className="text-lg font-bold text-slate-50 line-clamp-1 mt-0.5">
              {displayTitle}
            </h2>
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            transition={SPRING_SNAPPY}
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </motion.button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ListStatus)}
                className="tactile-well w-full rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                {media.type === 'ANIME' ? 'Episodes watched' : 'Chapters read'}
                {maxProgress ? ` of ${maxProgress}` : ''}
              </label>
              <div className="flex items-center gap-1.5">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  transition={SPRING_SNAPPY}
                  onClick={() => setProgress((p) => clampProgress(p - 1))}
                  aria-label="Decrease progress"
                  className="h-9 w-9 shrink-0 rounded-lg border border-slate-700 bg-slate-800/70 hover:bg-slate-800 flex items-center justify-center text-slate-200 cursor-pointer"
                >
                  <Minus className="h-3.5 w-3.5" />
                </motion.button>
                <input
                  type="number"
                  min={0}
                  max={maxProgress ?? undefined}
                  value={progress}
                  onChange={(e) => setProgress(clampProgress(Number(e.target.value)))}
                  className="tactile-well w-full rounded-lg px-3 py-2 text-sm font-mono text-center text-slate-100 focus:outline-none"
                />
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  transition={SPRING_SNAPPY}
                  onClick={() => setProgress((p) => clampProgress(p + 1))}
                  aria-label="Increase progress"
                  className="h-9 w-9 shrink-0 rounded-lg border border-sky-500/40 bg-sky-500/15 hover:bg-sky-500/25 flex items-center justify-center text-sky-300 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                </motion.button>
              </div>
            </div>
          </div>

          {/* Tactile Score Strip */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-slate-400">Score</label>
              <span className="text-xs font-mono text-amber-300">
                {score10 > 0 ? `${score10} / 10` : 'Unrated'}
              </span>
            </div>
            <div className="grid grid-cols-11 gap-1 rounded-lg border border-slate-800 bg-slate-950/70 p-1">
              {Array.from({ length: 11 }, (_, n) => {
                const active = score10 === n;
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setScore10(n)}
                    className={`relative h-8 rounded-md text-xs font-mono font-medium cursor-pointer transition-colors ${
                      active ? 'text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-100'
                    }`}
                    title={n === 0 ? 'Unrated' : `Rate ${n}/10`}
                  >
                    {active && (
                      <motion.span
                        layoutId="edit-score-pill"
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {media.type === 'MANGA' ? (
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                  Volumes read
                </label>
                <input
                  type="number"
                  min={0}
                  max={media.volumes ?? undefined}
                  value={progressVolumes}
                  onChange={(e) => setProgressVolumes(Number(e.target.value))}
                  className="tactile-well w-full rounded-lg px-3 py-2 text-sm font-mono text-slate-100 focus:outline-none"
                />
              </div>
            ) : (
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                  Rewatches
                </label>
                <input
                  type="number"
                  min={0}
                  value={repeat}
                  onChange={(e) => setRepeat(Number(e.target.value))}
                  className="tactile-well w-full rounded-lg px-3 py-2 text-sm font-mono text-slate-100 focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Start date
              </label>
              <input
                type="date"
                value={startedAt}
                onChange={(e) => setStartedAt(e.target.value)}
                className="tactile-well w-full rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Finish date
              </label>
              <input
                type="date"
                value={completedAt}
                onChange={(e) => setCompletedAt(e.target.value)}
                className="tactile-well w-full rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Personal notes..."
              className="tactile-well w-full rounded-lg px-3 py-2 text-sm text-slate-100 resize-none focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              transition={SPRING_SNAPPY}
              onClick={() => {
                onDelete(media.id);
                pushToast('Removed from list', { detail: displayTitle, tone: 'danger' });
                onClose();
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/20 px-3 py-2 text-xs font-medium text-rose-300 transition-colors cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove
            </motion.button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 cursor-pointer tactile-press"
              >
                Cancel
              </button>
              <motion.button
                type="submit"
                whileTap={{ scale: 0.95 }}
                whileHover={{ y: -1 }}
                transition={SPRING_SNAPPY}
                className="rounded-lg bg-sky-500 hover:bg-sky-400 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors cursor-pointer"
              >
                Save changes
              </motion.button>
            </div>
          </div>
        </form>
      </div>
    </SpringModal>
  );
}
