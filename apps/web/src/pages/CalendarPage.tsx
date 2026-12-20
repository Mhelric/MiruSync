import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Clock, Search, Star } from 'lucide-react';
import {
  formatCountdown,
  formatMediaTitle,
  useAiringSchedule,
  useAuthStore,
  useLocalPrefsStore,
  useMediaList,
  useSettingsStore,
  type AiringScheduleItem,
} from '@mirusync/core';
import { DesktopLayout } from '../layouts/DesktopLayout';
import {
  SpringSegmentedControl,
  StaggerGrid,
  StaggerItem,
} from '../components/motion/TactilePrimitives';
import { SPRING_SNAPPY, SPRING_SOFT, SPRING_TACTILE } from '../lib/springs';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function getMondayBasedDayIndex(date: Date): number {
  const day = date.getDay();
  return day === 0 ? 6 : day - 1;
}

function getCurrentWeekDates(): Date[] {
  const now = new Date();
  const mondayOffset = getMondayBasedDayIndex(now);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(now.getDate() - mondayOffset + i);
    return d;
  });
}

export function CalendarPage() {
  const session = useAuthStore((s) => s.session);
  const titleLang = useSettingsStore((s) => s.settings.title_language);
  const shortTitles = useLocalPrefsStore((s) => s.shortTitles);
  const { data: scheduleData, isLoading, isError, refetch } = useAiringSchedule();
  const { data: animeList } = useMediaList('ANIME');

  const todayIdx = getMondayBasedDayIndex(new Date());
  const weekDates = useMemo(() => getCurrentWeekDates(), []);

  const [selectedDay, setSelectedDay] = useState<number>(todayIdx);
  const [filterScope, setFilterScope] = useState<'all' | 'mine'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [clock, setClock] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const userIds = useMemo(() => {
    const alIds = new Set<number>();
    const malIds = new Set<number>();
    for (const entry of animeList ?? []) {
      if (entry.status !== 'CURRENT' && entry.status !== 'PLANNING') continue;
      if (entry.media.alId) alIds.add(entry.media.alId);
      if (entry.media.malId) malIds.add(entry.media.malId);
    }
    return { alIds, malIds };
  }, [animeList]);

  const filteredItems = useMemo(() => {
    let items = scheduleData?.items ?? [];
    if (filterScope === 'mine') {
      items = items.filter(
        (item) =>
          userIds.alIds.has(item.media.alId) ||
          (item.media.malId !== undefined && userIds.malIds.has(item.media.malId))
      );
    }
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      items = items.filter((item) =>
        `${item.media.title.romaji ?? ''} ${item.media.title.english ?? ''}`
          .toLowerCase()
          .includes(q)
      );
    }
    return items;
  }, [scheduleData, filterScope, searchQuery, userIds]);

  const byDay = useMemo(() => {
    const columns: AiringScheduleItem[][] = Array.from({ length: 7 }, () => []);
    for (const item of filteredItems) {
      const idx = getMondayBasedDayIndex(new Date(item.airingAt * 1000));
      columns[idx].push(item);
    }
    for (const col of columns) {
      col.sort((a, b) => a.airingAt - b.airingAt);
    }
    return columns;
  }, [filteredItems]);

  const dayItems = byDay[selectedDay] ?? [];
  const tzName = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const nowSec = Math.floor(clock.getTime() / 1000);

  return (
    <DesktopLayout>
      <div className="space-y-5">
        {/* Top Bar with Live Clock & Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Airing schedule
            </h1>
            <div className="mt-1 flex items-center gap-2 text-xs text-slate-400 font-mono">
              <Clock className="h-3.5 w-3.5 text-sky-400" />
              <span className="text-slate-200 font-medium">
                {clock.toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                })}
              </span>
              <span>· {tzName}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:flex-initial">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter schedule"
                className="tactile-well w-full sm:w-44 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
              />
            </div>

            <SpringSegmentedControl<'all' | 'mine'>
              layoutId="calendar-scope"
              value={filterScope}
              onChange={setFilterScope}
              buttonClassName="px-3 py-1 text-xs"
              options={[
                { key: 'all', label: 'All airing' },
                { key: 'mine', label: 'My list' },
              ]}
            />
          </div>
        </div>

        {/* Spring Weekday Selector Strip */}
        <div className="flex gap-2 overflow-x-auto pb-1 md:grid md:grid-cols-7 md:overflow-visible">
          {WEEKDAYS.map((day, idx) => {
            const active = idx === selectedDay;
            const isToday = idx === todayIdx;
            const dateNum = weekDates[idx].getDate();
            const count = byDay[idx].length;

            return (
              <motion.button
                key={day}
                type="button"
                whileTap={{ scale: 0.96 }}
                whileHover={{ y: -2 }}
                transition={SPRING_SNAPPY}
                onClick={() => setSelectedDay(idx)}
                className={`relative min-w-[92px] shrink-0 md:min-w-0 rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-sky-400/50 text-slate-50'
                    : 'border-slate-800/80 bg-slate-900/50 hover:border-slate-700 hover:bg-slate-900'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="calendar-day-pill"
                    transition={SPRING_TACTILE}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-xl bg-sky-500/15 border border-sky-400/50"
                  />
                )}
                <div className="relative z-10 flex items-center justify-between gap-1">
                  <span
                    className={`text-xs font-semibold ${
                      active ? 'text-sky-300' : 'text-slate-400'
                    }`}
                  >
                    {day}
                  </span>
                  {isToday && (
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" title="Today" />
                  )}
                </div>

                <div className="relative z-10 mt-1.5 flex items-baseline justify-between gap-1">
                  <span className="text-lg font-bold font-mono text-slate-100">
                    {dateNum}
                  </span>
                  <span className="text-[11px] font-mono text-slate-400 whitespace-nowrap">
                    {count} {count === 1 ? 'ep' : 'eps'}
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Time-Ordered Episode Feed */}
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-24 rounded-xl bg-slate-900/60 border border-slate-800 animate-pulse"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-6 text-center">
            <p className="text-sm text-rose-300">Failed to load airing schedule.</p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-3 rounded-lg bg-rose-500/20 px-4 py-1.5 text-xs text-rose-200 cursor-pointer tactile-press"
            >
              Retry
            </button>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={`${selectedDay}-${filterScope}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={SPRING_SOFT}
            >
              {dayItems.length === 0 ? (
                <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-12 text-center text-sm text-slate-400">
                  No episodes scheduled for {WEEKDAYS[selectedDay]}.
                </div>
              ) : (
                <StaggerGrid className="space-y-2.5" stagger={0.022}>
                  {dayItems.map((item) => {
                    const aired = item.airingAt <= nowSec;
                    const timeStr = new Date(item.airingAt * 1000).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    });
                    const targetId =
                      session?.provider === 'mal' && item.media.malId
                        ? `mal:${item.media.malId}`
                        : item.media.id;
                    const title = formatMediaTitle(item.media, titleLang, shortTitles);

                    return (
                      <StaggerItem key={item.id}>
                        <Link
                          to={`/media/anime/${encodeURIComponent(targetId)}`}
                          className="tactile-card group relative overflow-hidden rounded-xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 block tactile-press"
                        >
                          {item.media.bannerUrl && (
                            <img
                              src={item.media.bannerUrl}
                              alt=""
                              aria-hidden="true"
                              className="absolute inset-0 h-full w-full object-cover opacity-[0.08] group-hover:opacity-[0.16] transition-opacity pointer-events-none"
                            />
                          )}

                          {/* Mobile Top Row */}
                          <div className="relative z-10 flex sm:hidden items-center justify-between gap-2 pb-2 border-b border-slate-800/70">
                            <div className="flex items-center gap-2 font-mono">
                              <span className="text-sm font-bold text-sky-400">{timeStr}</span>
                              <span
                                className={`text-[11px] ${
                                  aired ? 'text-emerald-400' : 'text-amber-300'
                                }`}
                              >
                                {aired ? '· Aired' : `· in ${formatCountdown(item.airingAt)}`}
                              </span>
                            </div>
                            <span
                              className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-mono font-semibold border ${
                                aired
                                  ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                                  : 'bg-sky-500/15 border-sky-500/30 text-sky-300'
                              }`}
                            >
                              Ep {item.episode}
                            </span>
                          </div>

                          {/* Desktop Airing Time Column */}
                          <div className="hidden sm:block relative z-10 w-20 shrink-0 text-center border-r border-slate-800/80 pr-4">
                            <div className="text-base font-bold font-mono text-sky-400">
                              {timeStr}
                            </div>
                            <div
                              className={`mt-1 text-[10px] font-mono ${
                                aired ? 'text-emerald-400' : 'text-amber-300'
                              }`}
                            >
                              {aired ? 'Aired' : `in ${formatCountdown(item.airingAt)}`}
                            </div>
                          </div>

                          {/* Cover + Title + Genres */}
                          <div className="relative z-10 flex items-center gap-3 flex-1 min-w-0">
                            <img
                              src={
                                item.media.coverUrl ||
                                'https://placehold.co/64x90/0f172a/64748b?text=?'
                              }
                              alt={title}
                              className="h-16 w-12 rounded-lg object-cover shrink-0 bg-slate-800 border border-slate-700/60"
                            />

                            <div className="flex-1 min-w-0">
                              <h2 className="text-sm sm:text-base font-semibold text-slate-100 group-hover:text-sky-400 line-clamp-2 sm:truncate transition-colors">
                                {title}
                              </h2>
                              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                                {item.media.format && (
                                  <span className="rounded-md bg-slate-800/90 px-1.5 py-0.5 text-[10px] font-mono text-slate-300">
                                    {item.media.format}
                                  </span>
                                )}
                                {item.media.averageScore && (
                                  <span className="inline-flex items-center gap-1 rounded-md bg-slate-800/90 px-1.5 py-0.5 text-[10px] font-mono text-amber-300">
                                    <Star className="h-2.5 w-2.5 fill-amber-300" />
                                    {item.media.averageScore}%
                                  </span>
                                )}
                                {(item.media.genres ?? []).slice(0, 2).map((g) => (
                                  <span
                                    key={g}
                                    className="rounded-md border border-slate-700/70 bg-slate-950/60 px-2 py-0.5 text-[10px] text-slate-300"
                                  >
                                    {g}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>

                          {/* Desktop Episode Badge */}
                          <div className="hidden sm:block relative z-10 shrink-0">
                            <span
                              className={`inline-flex items-center rounded-lg px-3 py-1.5 text-xs font-mono font-semibold border ${
                                aired
                                  ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                                  : 'bg-sky-500/15 border-sky-500/30 text-sky-300'
                              }`}
                            >
                              Episode {item.episode}
                            </span>
                          </div>
                        </Link>
                      </StaggerItem>
                    );
                  })}
                </StaggerGrid>
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </DesktopLayout>
  );
}
