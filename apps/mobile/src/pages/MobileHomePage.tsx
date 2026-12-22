import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronRight, Star } from 'lucide-react';
import {
  formatCountdown,
  formatMediaTitle,
  useAiringSchedule,
  useAuthStore,
  useLocalPrefsStore,
  useMediaList,
  usePopularMedia,
  useSettingsStore,
  useUpdateEntry,
} from '@mirusync/core';
import { MobileLayout } from '../layouts/MobileLayout';
import { TimeGreetingCard } from '../components/TimeGreetingCard';
import {
  IncrementButton,
  RollingNumber,
  SpringProgressBar,
} from '../components/motion/TactilePrimitives';
import { API_BASE } from '../lib/mobileAuth';
import { EASE_FADE, SPRING_SNAPPY, SPRING_SOFT, SPRING_TACTILE } from '../lib/springs';
import { pushToast } from '../lib/toast';

export function MobileHomePage() {
  const session = useAuthStore((s) => s.session);
  const titleLang = useSettingsStore((s) => s.settings.title_language);
  const showAdult = useSettingsStore((s) => s.settings.show_adult);
  const shortTitles = useLocalPrefsStore((s) => s.shortTitles);

  const { data: animeList } = useMediaList('ANIME', undefined, API_BASE);
  const { data: mangaList } = useMediaList('MANGA', undefined, API_BASE);
  const { data: trending } = usePopularMedia('ANIME', 'trending', 1, API_BASE);
  const { data: schedule } = useAiringSchedule(API_BASE);
  const updateEntry = useUpdateEntry(API_BASE);

  const heroItems = useMemo(
    () =>
      (trending?.items ?? [])
        .filter((m) => showAdult || !m.isAdult)
        .slice(0, 6),
    [trending, showAdult]
  );

  const [heroIdx, setHeroIdx] = useState(0);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (heroItems.length <= 1) return;
    const timer = setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % heroItems.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [heroItems.length]);

  const activeHero = heroItems[heroIdx];

  const watching = useMemo(
    () =>
      (animeList ?? [])
        .filter((e) => e.status === 'CURRENT' && (showAdult || !e.media.isAdult))
        .slice(0, 12),
    [animeList, showAdult]
  );

  const reading = useMemo(
    () =>
      (mangaList ?? [])
        .filter((e) => e.status === 'CURRENT' && (showAdult || !e.media.isAdult))
        .slice(0, 12),
    [mangaList, showAdult]
  );

  const airingSoon = useMemo(() => {
    const nowSec = Math.floor(Date.now() / 1000);
    return (schedule?.items ?? [])
      .filter((s) => s.airingAt > nowSec && s.airingAt - nowSec <= 48 * 3600)
      .slice(0, 10);
  }, [schedule]);

  function resolveMediaId(item: { id: string; malId?: number }) {
    if (session?.provider === 'mal' && item.malId) {
      return `mal:${item.malId}`;
    }
    return item.id;
  }

  return (
    <MobileLayout>
      <div className="space-y-6">
        {/* Time-of-Day Animated Sky Greeting Card */}
        <TimeGreetingCard
          username={session?.user.name}
          animeCount={animeList?.length}
          mangaCount={mangaList?.length}
        />

        {/* Swipeable Trending Hero Card */}
        {activeHero && (
          <section
            className="hero-banner surface-grain relative overflow-hidden rounded-xl border border-slate-800 bg-slate-900 min-h-[248px] flex items-end touch-pan-y select-none"
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null || heroItems.length <= 1) return;
              const delta =
                (e.changedTouches[0]?.clientX ?? touchStartX.current) -
                touchStartX.current;
              touchStartX.current = null;
              if (Math.abs(delta) < 40) return;
              if (delta < 0) {
                setHeroIdx((prev) => (prev + 1) % heroItems.length);
              } else {
                setHeroIdx((prev) => (prev - 1 + heroItems.length) % heroItems.length);
              }
            }}
          >
            <AnimatePresence mode="wait">
              <motion.img
                key={activeHero.id}
                src={activeHero.bannerUrl || activeHero.coverUrl}
                alt={formatMediaTitle(activeHero, titleLang, shortTitles)}
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 0.5, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={EASE_FADE}
                className="absolute inset-0 h-full w-full object-cover"
              />
            </AnimatePresence>
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(to top, oklch(0.115 0.014 255 / 0.92) 0%, oklch(0.115 0.014 255 / 0.56) 45%, oklch(0.115 0.014 255 / 0.16) 100%)',
              }}
            />

            <div className="relative z-10 w-full p-4 space-y-3">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeHero.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={SPRING_SOFT}
                  className="flex items-end gap-3.5"
                >
                  {activeHero.coverUrl && (
                    <img
                      src={activeHero.coverUrl}
                      alt={formatMediaTitle(activeHero, titleLang, shortTitles)}
                      className="w-20 aspect-[2/3] rounded-lg object-cover border border-white/15 shadow-2xl shrink-0"
                    />
                  )}

                  <div className="min-w-0 flex-1 space-y-1.5 pb-0.5">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                      <span className="text-sky-300 font-semibold">Trending</span>
                      {activeHero.averageScore && (
                        <>
                          <span className="text-slate-400">·</span>
                          <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
                            <Star className="h-3 w-3 fill-amber-300" />
                            {activeHero.averageScore}%
                          </span>
                        </>
                      )}
                    </div>

                    <h2 className="text-lg font-bold tracking-tight text-white line-clamp-2 leading-snug">
                      {formatMediaTitle(activeHero, titleLang, shortTitles)}
                    </h2>
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="flex items-center justify-between gap-2">
                <motion.div whileTap={{ scale: 0.95 }} transition={SPRING_SNAPPY}>
                  <Link
                    to={`/media/${activeHero.type.toLowerCase()}/${encodeURIComponent(
                      resolveMediaId(activeHero)
                    )}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-sky-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950"
                  >
                    Details
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </motion.div>

                {heroItems.length > 1 && (
                  <div className="flex items-center gap-1.5">
                    {heroItems.map((item, idx) => {
                      const active = idx === heroIdx;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setHeroIdx(idx)}
                          aria-label={`Slide ${idx + 1}`}
                          className="h-5 px-0.5 flex items-center justify-center cursor-pointer"
                        >
                          <motion.span
                            initial={false}
                            animate={{ width: active ? 20 : 6, opacity: active ? 1 : 0.45 }}
                            transition={SPRING_TACTILE}
                            className={`block h-1.5 rounded-full ${
                              active ? 'bg-sky-400' : 'bg-white/70'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Continue Watching Horizontal Rail */}
        <section className="space-y-3">
          <div className="flex items-baseline justify-between">
            <h2 className="text-base font-bold text-slate-50">Continue watching</h2>
            <Link
              to="/anime"
              className="text-xs font-medium text-sky-400 inline-flex items-center gap-0.5 tactile-press"
            >
              See all
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {watching.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5 text-center text-xs text-slate-400">
              No anime currently watching.
            </div>
          ) : (
            <div className="flex gap-3 overflow-x-auto pb-1 snap-x no-scrollbar">
              {watching.map((entry) => {
                const total = entry.media.episodes;
                const pct = total
                  ? Math.min(100, Math.round((entry.progress / total) * 100))
                  : 0;
                const canInc = !total || entry.progress < total;
                const title = formatMediaTitle(entry.media, titleLang, shortTitles);

                return (
                  <div
                    key={entry.media.id}
                    className="tactile-card w-36 shrink-0 snap-start rounded-xl overflow-hidden flex flex-col"
                  >
                    <Link
                      to={`/media/anime/${encodeURIComponent(resolveMediaId(entry.media))}`}
                      className="relative aspect-[2/3] bg-slate-900 block"
                    >
                      <img
                        src={
                          entry.media.coverUrl ||
                          'https://placehold.co/240x360/0f172a/64748b?text=?'
                        }
                        alt={title}
                        className="h-full w-full object-cover"
                      />
                      {entry.media.averageScore ? (
                        <span className="absolute top-2 right-2 inline-flex items-center gap-0.5 rounded-md bg-slate-950/85 px-1.5 py-0.5 text-[10px] font-mono text-amber-300 border border-white/10">
                          <Star className="h-2.5 w-2.5 fill-amber-300" />
                          {entry.media.averageScore}%
                        </span>
                      ) : null}
                      <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />
                      <span className="absolute bottom-2 left-2 rounded-md bg-slate-950/85 px-1.5 py-0.5 text-[10px] font-mono text-slate-200 inline-flex items-center gap-0.5">
                        <span>Ep</span>
                        <RollingNumber value={entry.progress} />
                        <span className="text-slate-400">/{total ?? '?'}</span>
                      </span>
                    </Link>

                    <div className="p-2.5 flex-1 flex flex-col justify-between gap-2">
                      <Link
                        to={`/media/anime/${encodeURIComponent(resolveMediaId(entry.media))}`}
                        className="text-xs font-semibold text-slate-100 line-clamp-2 leading-snug"
                      >
                        {title}
                      </Link>

                      <div className="space-y-1.5">
                        {total && <SpringProgressBar percent={pct} className="h-1" />}
                        {canInc && (
                          <IncrementButton
                            label="1 Ep"
                            className="w-full"
                            onClick={() => {
                              const next = entry.progress + 1;
                              updateEntry.mutate({
                                mediaId: entry.media.id,
                                type: 'ANIME',
                                progress: next,
                                status: total && next >= total ? 'COMPLETED' : entry.status,
                              });
                              pushToast(
                                total && next >= total ? 'Marked completed' : `Logged Ep ${next}`,
                                { detail: title, tone: 'success' }
                              );
                            }}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Continue Reading Horizontal Rail */}
        {reading.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-baseline justify-between">
              <h2 className="text-base font-bold text-slate-50">Continue reading</h2>
              <Link
                to="/manga"
                className="text-xs font-medium text-indigo-400 inline-flex items-center gap-0.5 tactile-press"
              >
                See all
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="flex gap-3 overflow-x-auto pb-1 snap-x no-scrollbar">
              {reading.map((entry) => {
                const total = entry.media.chapters;
                const canInc = !total || entry.progress < total;
                const title = formatMediaTitle(entry.media, titleLang, shortTitles);

                return (
                  <div
                    key={entry.media.id}
                    className="tactile-card w-36 shrink-0 snap-start rounded-xl overflow-hidden flex flex-col"
                  >
                    <Link
                      to={`/media/manga/${encodeURIComponent(resolveMediaId(entry.media))}`}
                      className="relative aspect-[2/3] bg-slate-900 block"
                    >
                      <img
                        src={
                          entry.media.coverUrl ||
                          'https://placehold.co/240x360/0f172a/64748b?text=?'
                        }
                        alt={title}
                        className="h-full w-full object-cover"
                      />
                      {entry.media.averageScore ? (
                        <span className="absolute top-2 right-2 inline-flex items-center gap-0.5 rounded-md bg-slate-950/85 px-1.5 py-0.5 text-[10px] font-mono text-amber-300 border border-white/10">
                          <Star className="h-2.5 w-2.5 fill-amber-300" />
                          {entry.media.averageScore}%
                        </span>
                      ) : null}
                      <span className="absolute bottom-2 left-2 rounded-md bg-slate-950/85 px-1.5 py-0.5 text-[10px] font-mono text-slate-200 inline-flex items-center gap-0.5">
                        <span>Ch</span>
                        <RollingNumber value={entry.progress} />
                        <span className="text-slate-400">/{total ?? '?'}</span>
                      </span>
                    </Link>

                    <div className="p-2.5 flex-1 flex flex-col justify-between gap-2">
                      <Link
                        to={`/media/manga/${encodeURIComponent(resolveMediaId(entry.media))}`}
                        className="text-xs font-semibold text-slate-100 line-clamp-2 leading-snug"
                      >
                        {title}
                      </Link>
                      {canInc && (
                        <IncrementButton
                          label="1 Ch"
                          tone="indigo"
                          className="w-full"
                          onClick={() => {
                            const next = entry.progress + 1;
                            updateEntry.mutate({
                              mediaId: entry.media.id,
                              type: 'MANGA',
                              progress: next,
                              status: total && next >= total ? 'COMPLETED' : entry.status,
                            });
                            pushToast(
                              total && next >= total ? 'Marked completed' : `Logged Ch ${next}`,
                              { detail: title, tone: 'success' }
                            );
                          }}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Airing Soon Compact Rail */}
        {airingSoon.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-baseline justify-between">
              <h2 className="text-base font-bold text-slate-50">Airing soon</h2>
              <Link
                to="/discover?tab=calendar"
                className="text-xs font-medium text-emerald-400 inline-flex items-center gap-0.5 tactile-press"
              >
                Calendar
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="flex gap-2.5 overflow-x-auto pb-1 snap-x no-scrollbar">
              {airingSoon.map((item) => (
                <Link
                  key={item.id}
                  to={`/media/anime/${encodeURIComponent(resolveMediaId(item.media))}`}
                  className="tactile-card min-w-[220px] shrink-0 snap-start flex items-center gap-2.5 rounded-xl p-2.5 tactile-press"
                >
                  <img
                    src={
                      item.media.coverUrl ||
                      'https://placehold.co/60x84/0f172a/64748b?text=?'
                    }
                    alt={formatMediaTitle(item.media, titleLang, shortTitles)}
                    className="h-14 w-10 rounded-lg object-cover shrink-0 bg-slate-800"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-slate-100 truncate">
                      {formatMediaTitle(item.media, titleLang, shortTitles)}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      Ep {item.episode}
                    </div>
                    <div className="text-[11px] font-mono text-emerald-400 mt-0.5">
                      in {formatCountdown(item.airingAt)}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </MobileLayout>
  );
}
