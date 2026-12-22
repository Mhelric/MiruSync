import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  LayoutGrid,
  List as ListIcon,
  Pencil,
  Rows3,
  Search,
  SlidersHorizontal,
  Star,
} from 'lucide-react';
import {
  formatMediaTitle,
  useAuthStore,
  useDeleteEntry,
  useLocalPrefsStore,
  useMediaList,
  useSettingsStore,
  useUpdateEntry,
  type ListEntry,
  type ListStatus,
  type MediaType,
} from '@mirusync/core';
import { MobileLayout } from '../layouts/MobileLayout';
import { MobileEditEntryModal } from '../components/MobileEditEntryModal';
import {
  IncrementButton,
  RollingNumber,
  SpringProgressBar,
  SpringSegmentedControl,
} from '../components/motion/TactilePrimitives';
import { API_BASE } from '../lib/mobileAuth';
import { SPRING_SHEET, SPRING_SNAPPY, SPRING_SOFT, SPRING_TACTILE } from '../lib/springs';
import { pushToast } from '../lib/toast';

type SortKey = 'updated' | 'score' | 'title' | 'progress' | 'airing';
type LayoutMode = 'grid' | 'list' | 'compact';

const STATUS_TABS: { key: ListStatus | 'ALL'; label: string }[] = [
  { key: 'ALL', label: 'All' },
  { key: 'CURRENT', label: 'Current' },
  { key: 'PLANNING', label: 'Plan' },
  { key: 'COMPLETED', label: 'Done' },
  { key: 'PAUSED', label: 'Hold' },
  { key: 'DROPPED', label: 'Dropped' },
];

export function MobileTrackerPage({ type }: { type: MediaType }) {
  const session = useAuthStore((s) => s.session);
  const titleLang = useSettingsStore((s) => s.settings.title_language);
  const showAdult = useSettingsStore((s) => s.settings.show_adult);
  const shortTitles = useLocalPrefsStore((s) => s.shortTitles);
  const defaultLayout = useSettingsStore((s) => s.settings.list_layout);

  const [status, setStatus] = useState<ListStatus | 'ALL'>('CURRENT');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('updated');
  const [formatFilter, setFormatFilter] = useState('ALL');
  const [genreFilter, setGenreFilter] = useState('ALL');
  const [showFilters, setShowFilters] = useState(false);
  const [layout, setLayout] = useState<LayoutMode>(defaultLayout);
  const [editing, setEditing] = useState<ListEntry | null>(null);

  const { data: entries, isLoading } = useMediaList(type, undefined, API_BASE);
  const updateEntry = useUpdateEntry(API_BASE);
  const deleteEntry = useDeleteEntry(API_BASE);

  const availableFormats = useMemo(() => {
    const set = new Set<string>();
    for (const e of entries ?? []) {
      if (e.media.format) set.add(e.media.format);
    }
    return Array.from(set).sort();
  }, [entries]);

  const availableGenres = useMemo(() => {
    const set = new Set<string>();
    for (const e of entries ?? []) {
      for (const g of e.media.genres ?? []) set.add(g);
    }
    return Array.from(set).sort();
  }, [entries]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = (entries ?? []).filter((e) => {
      if (!showAdult && e.media.isAdult) return false;
      if (status !== 'ALL' && e.status !== status) return false;
      if (formatFilter !== 'ALL' && e.media.format !== formatFilter) return false;
      if (genreFilter !== 'ALL' && !e.media.genres?.includes(genreFilter)) return false;
      if (q) {
        const t = formatMediaTitle(e.media, titleLang).toLowerCase();
        if (!t.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'score') return (b.score ?? 0) - (a.score ?? 0);
      if (sortBy === 'progress') return b.progress - a.progress;
      if (sortBy === 'title') {
        return formatMediaTitle(a.media, titleLang).localeCompare(
          formatMediaTitle(b.media, titleLang)
        );
      }
      if (sortBy === 'airing') {
        const aAir = a.media.nextAiring?.airingAt ?? Number.MAX_SAFE_INTEGER;
        const bAir = b.media.nextAiring?.airingAt ?? Number.MAX_SAFE_INTEGER;
        return aAir - bAir;
      }
      return (b.updatedAt ?? 0) - (a.updatedAt ?? 0);
    });
  }, [entries, showAdult, status, formatFilter, genreFilter, search, sortBy, titleLang]);

  function resolveMediaId(item: { id: string; malId?: number }) {
    if (session?.provider === 'mal' && item.malId) {
      return `mal:${item.malId}`;
    }
    return item.id;
  }

  function handleIncrement(entry: ListEntry) {
    const max = type === 'ANIME' ? entry.media.episodes : entry.media.chapters;
    const unit = type === 'ANIME' ? 'Ep' : 'Ch';
    const nextProgress = entry.progress + 1;
    updateEntry.mutate({
      mediaId: entry.media.id,
      type,
      progress: nextProgress,
      status: max && nextProgress >= max ? 'COMPLETED' : entry.status,
    });
    pushToast(
      max && nextProgress >= max ? 'Marked completed' : `Logged ${unit} ${nextProgress}`,
      { detail: formatMediaTitle(entry.media, titleLang, shortTitles), tone: 'success' }
    );
  }

  return (
    <MobileLayout title={type === 'ANIME' ? 'Anime' : 'Manga'}>
      <div className="space-y-4">
        {/* Search + Filter Toggle Row */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${type.toLowerCase()} list`}
              className="tactile-well w-full rounded-lg pl-9 pr-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
            />
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            transition={SPRING_SNAPPY}
            onClick={() => setShowFilters((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
              showFilters || formatFilter !== 'ALL' || genreFilter !== 'ALL'
                ? 'border-sky-500/40 bg-sky-500/15 text-sky-300'
                : 'border-slate-800 bg-slate-900/70 text-slate-300'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filters
          </motion.button>
        </div>

        {/* Spring Expanding Filter Drawer */}
        <AnimatePresence initial={false}>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0, y: -6 }}
              animate={{ opacity: 1, height: 'auto', y: 0 }}
              exit={{ opacity: 0, height: 0, y: -6 }}
              transition={SPRING_SHEET}
              className="overflow-hidden"
            >
              <div className="tactile-card rounded-xl p-3 space-y-2.5">
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={formatFilter}
                    onChange={(e) => setFormatFilter(e.target.value)}
                    className="tactile-well rounded-lg px-2.5 py-2 text-xs text-slate-200 focus:outline-none"
                  >
                    <option value="ALL">All formats</option>
                    {availableFormats.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>

                  <select
                    value={genreFilter}
                    onChange={(e) => setGenreFilter(e.target.value)}
                    className="tactile-well rounded-lg px-2.5 py-2 text-xs text-slate-200 focus:outline-none"
                  >
                    <option value="ALL">All genres</option>
                    {availableGenres.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortKey)}
                    className="tactile-well flex-1 rounded-lg px-2.5 py-2 text-xs text-slate-200 focus:outline-none"
                  >
                    <option value="updated">Sort: Recently updated</option>
                    <option value="score">Sort: Highest score</option>
                    <option value="progress">Sort: Most progress</option>
                    <option value="title">Sort: Title (A–Z)</option>
                    <option value="airing">Sort: Airing soon</option>
                  </select>

                  <SpringSegmentedControl<LayoutMode>
                    layoutId={`mobile-tracker-layout-${type}`}
                    value={layout}
                    onChange={setLayout}
                    buttonClassName="p-1.5"
                    options={[
                      { key: 'grid', label: <LayoutGrid className="h-3.5 w-3.5" /> },
                      { key: 'list', label: <ListIcon className="h-3.5 w-3.5" /> },
                      { key: 'compact', label: <Rows3 className="h-3.5 w-3.5" /> },
                    ]}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Horizontal Status Tabs with Spring Indicator */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {STATUS_TABS.map((t) => {
            const label =
              t.key === 'CURRENT'
                ? type === 'ANIME'
                  ? 'Watching'
                  : 'Reading'
                : t.label;
            const active = status === t.key;
            return (
              <motion.button
                key={t.key}
                type="button"
                whileTap={{ scale: 0.95 }}
                transition={SPRING_SNAPPY}
                onClick={() => setStatus(t.key)}
                className={`relative shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'text-slate-950 font-semibold'
                    : 'border border-slate-800 bg-slate-900/60 text-slate-300'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={`mobile-status-pill-${type}`}
                    transition={SPRING_TACTILE}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-lg bg-sky-500"
                  />
                )}
                <span className="relative z-10">{label}</span>
              </motion.button>
            );
          })}
        </div>

        {/* Entries */}
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="aspect-[2/3] rounded-xl bg-slate-900/70 border border-slate-800 animate-pulse"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-10 text-center text-xs text-slate-400">
            No titles match your filters.
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={`${status}-${layout}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={SPRING_SOFT}
            >
              {layout === 'grid' ? (
                <div className="grid grid-cols-2 gap-3">
                  {filtered.map((entry) => {
                    const total = type === 'ANIME' ? entry.media.episodes : entry.media.chapters;
                    const unit = type === 'ANIME' ? 'Ep' : 'Ch';
                    const pct = total
                      ? Math.min(100, Math.round((entry.progress / total) * 100))
                      : 0;
                    const canInc = !total || entry.progress < total;

                    return (
                      <div
                        key={entry.media.id}
                        className="tactile-card rounded-xl overflow-hidden flex flex-col"
                      >
                        <Link
                          to={`/media/${type.toLowerCase()}/${encodeURIComponent(
                            resolveMediaId(entry.media)
                          )}`}
                          className="relative aspect-[2/3] bg-slate-900 block"
                        >
                          <img
                            src={
                              entry.media.coverUrl ||
                              'https://placehold.co/240x360/0f172a/64748b?text=?'
                            }
                            alt={formatMediaTitle(entry.media, titleLang, shortTitles)}
                            className="h-full w-full object-cover"
                          />
                          {entry.media.averageScore ? (
                            <span className="absolute top-2 right-2 inline-flex items-center gap-0.5 rounded-md bg-slate-950/85 px-1.5 py-0.5 text-[10px] font-mono text-amber-300 border border-white/10">
                              <Star className="h-2.5 w-2.5 fill-amber-300" />
                              {entry.media.averageScore}%
                            </span>
                          ) : null}
                        </Link>

                        <div className="p-2.5 flex-1 flex flex-col justify-between gap-2">
                          <div>
                            <Link
                              to={`/media/${type.toLowerCase()}/${encodeURIComponent(
                                resolveMediaId(entry.media)
                              )}`}
                              className="text-xs font-semibold text-slate-100 line-clamp-2 leading-snug"
                            >
                              {formatMediaTitle(entry.media, titleLang, shortTitles)}
                            </Link>
                            <div className="text-[11px] font-mono text-slate-400 mt-1 inline-flex items-center gap-1">
                              <span>{unit}</span>
                              <RollingNumber value={entry.progress} className="text-slate-200" />
                              <span>/ {total ?? '?'}</span>
                            </div>
                            {total && (
                              <div className="mt-1">
                                <SpringProgressBar percent={pct} className="h-1" />
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5">
                            {canInc && (
                              <IncrementButton
                                label={`1 ${unit}`}
                                onClick={() => handleIncrement(entry)}
                                className="flex-1"
                              />
                            )}
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.9 }}
                              transition={SPRING_SNAPPY}
                              onClick={() => setEditing(entry)}
                              aria-label="Edit entry"
                              className="rounded-lg border border-slate-800 bg-slate-950/60 p-1.5 text-slate-300 cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </motion.button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : layout === 'list' ? (
                <div className="space-y-2.5">
                  {filtered.map((entry) => {
                    const total = type === 'ANIME' ? entry.media.episodes : entry.media.chapters;
                    const unit = type === 'ANIME' ? 'Ep' : 'Ch';
                    const canInc = !total || entry.progress < total;

                    return (
                      <div
                        key={entry.media.id}
                        className="tactile-card flex items-center gap-3 rounded-xl p-2.5"
                      >
                        <Link
                          to={`/media/${type.toLowerCase()}/${encodeURIComponent(
                            resolveMediaId(entry.media)
                          )}`}
                          className="shrink-0"
                        >
                          <img
                            src={
                              entry.media.coverUrl ||
                              'https://placehold.co/60x84/0f172a/64748b?text=?'
                            }
                            alt={formatMediaTitle(entry.media, titleLang, shortTitles)}
                            className="h-16 w-12 rounded-lg object-cover bg-slate-800"
                          />
                        </Link>

                        <Link
                          to={`/media/${type.toLowerCase()}/${encodeURIComponent(
                            resolveMediaId(entry.media)
                          )}`}
                          className="min-w-0 flex-1"
                        >
                          <div className="text-xs font-semibold text-slate-100 line-clamp-2">
                            {formatMediaTitle(entry.media, titleLang, shortTitles)}
                          </div>
                          <div className="text-[11px] font-mono text-slate-400 mt-1 inline-flex items-center gap-1">
                            <span>{unit}</span>
                            <RollingNumber value={entry.progress} className="text-slate-200" />
                            <span>/ {total ?? '?'}</span>
                            {entry.media.averageScore ? ` · ★ ${entry.media.averageScore}%` : ''}
                          </div>
                        </Link>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {canInc && (
                            <IncrementButton
                              label="1"
                              onClick={() => handleIncrement(entry)}
                            />
                          )}
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.9 }}
                            transition={SPRING_SNAPPY}
                            onClick={() => setEditing(entry)}
                            className="rounded-lg border border-slate-800 bg-slate-950/60 p-2 text-slate-300 cursor-pointer"
                            aria-label="Edit"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </motion.button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="tactile-card divide-y divide-slate-800/80 rounded-xl overflow-hidden">
                  {filtered.map((entry) => {
                    const total = type === 'ANIME' ? entry.media.episodes : entry.media.chapters;
                    const canInc = !total || entry.progress < total;

                    return (
                      <div
                        key={entry.media.id}
                        className="flex items-center justify-between gap-2 px-3 py-2.5"
                      >
                        <Link
                          to={`/media/${type.toLowerCase()}/${encodeURIComponent(
                            resolveMediaId(entry.media)
                          )}`}
                          className="min-w-0 flex-1 text-xs font-medium text-slate-100 truncate"
                        >
                          {formatMediaTitle(entry.media, titleLang, shortTitles)}
                        </Link>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[11px] font-mono text-slate-400 inline-flex items-center">
                            <RollingNumber value={entry.progress} className="text-slate-200" />
                            <span>/{total ?? '?'}</span>
                          </span>
                          {canInc && (
                            <IncrementButton
                              label="1"
                              compact
                              onClick={() => handleIncrement(entry)}
                            />
                          )}
                          <button
                            type="button"
                            onClick={() => setEditing(entry)}
                            className="text-slate-400 hover:text-slate-200 p-1 cursor-pointer tactile-press"
                            aria-label="Edit"
                          >
                            <Pencil className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      {editing && (
        <MobileEditEntryModal
          entry={editing}
          onClose={() => setEditing(null)}
          onSave={(update) => updateEntry.mutate(update)}
          onDelete={(mediaId) => deleteEntry.mutate({ mediaId, type })}
        />
      )}
    </MobileLayout>
  );
}
