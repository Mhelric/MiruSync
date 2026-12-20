import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronRight, Star } from 'lucide-react';
import {
  AniListProvider,
  formatMediaTitle,
  useAuthStore,
  useDeleteEntry,
  useMediaList,
  usePopularMedia,
  useSettingsStore,
  useUpdateEntry,
  type ListEntry,
  type Media,
} from '@mirusync/core';
import { DesktopLayout } from '../layouts/DesktopLayout';
import { MediaCard } from '../components/MediaCard';
import { DiscoverCard } from '../components/DiscoverCard';
import { EditEntryModal } from '../components/EditEntryModal';
import { TimeGreetingCard } from '../components/TimeGreetingCard';
import { StaggerGrid, StaggerItem } from '../components/motion/TactilePrimitives';
import { EASE_FADE, SPRING_SNAPPY, SPRING_SOFT, SPRING_TACTILE } from '../lib/springs';

export function HomePage() {
  const session = useAuthStore((s) => s.session);
  const titleLang = useSettingsStore((s) => s.settings.title_language);
  const { data: animeList, isLoading: animeLoading } = useMediaList('ANIME');
  const { data: mangaList, isLoading: mangaLoading } = useMediaList('MANGA');
  const { data: popularAnime, isLoading: popularAnimeLoading } = usePopularMedia(
    'ANIME',
    'trending',
    1
  );
  const { data: popularManga, isLoading: popularMangaLoading } = usePopularMedia(
    'MANGA',
    'trending',
    1
  );
  const updateEntry = useUpdateEntry();
  const deleteEntry = useDeleteEntry();
  const [editing, setEditing] = useState<ListEntry | null>(null);
  const [heroIdx, setHeroIdx] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const { data: seasonalData } = useQuery({
    queryKey: ['homeSeasonalBanners'],
    queryFn: () => new AniListProvider().getPopular('ANIME', 'trending', 1),
    staleTime: 1000 * 60 * 15,
  });

  const heroSlides = useMemo(() => {
    const items = seasonalData?.items ?? [];
    return items.filter((m) => Boolean(m.bannerUrl) && !m.isAdult).slice(0, 6);
  }, [seasonalData]);

  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const timer = setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % heroSlides.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  const currentHero = heroSlides[heroIdx];
  const heroTargetId =
    currentHero && session?.provider === 'mal' && currentHero.malId
      ? `mal:${currentHero.malId}`
      : currentHero?.id;

  const watching = (animeList ?? [])
    .filter((e) => e.status === 'CURRENT' && !e.media.isAdult)
    .slice(0, 5);
  const reading = (mangaList ?? [])
    .filter((e) => e.status === 'CURRENT' && !e.media.isAdult)
    .slice(0, 5);

  const animeListIds = useMemo(
    () => new Set((animeList ?? []).map((e) => e.media.id)),
    [animeList]
  );
  const mangaListIds = useMemo(
    () => new Set((mangaList ?? []).map((e) => e.media.id)),
    [mangaList]
  );

  const briefPopularAnime = (popularAnime?.items ?? [])
    .filter((m) => !m.isAdult)
    .slice(0, 5);
  const briefPopularManga = (popularManga?.items ?? [])
    .filter((m) => !m.isAdult)
    .slice(0, 5);

  function handleQuickAdd(media: Media) {
    updateEntry.mutate({
      mediaId: media.id,
      type: media.type,
      status: 'PLANNING',
      progress: 0,
    });
  }

  function handleHeroTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  }

  function handleHeroTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null || heroSlides.length <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 40) return;
    if (delta < 0) {
      setHeroIdx((prev) => (prev + 1) % heroSlides.length);
    } else {
      setHeroIdx((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
    }
  }

  return (
    <DesktopLayout>
      <div className="space-y-8">
        {/* Atmospheric Time-of-Day Greeting Header */}
        <TimeGreetingCard
          username={session?.user.name}
          animeCount={animeList?.length}
          mangaCount={mangaList?.length}
        />

        {/* Swipable Rotating Seasonal Trending Banner */}
        <section
          onTouchStart={handleHeroTouchStart}
          onTouchEnd={handleHeroTouchEnd}
          className="hero-banner surface-grain relative overflow-hidden rounded-xl border border-slate-800/80 bg-slate-900/70 sm:min-h-[236px] flex flex-col justify-between shadow-lg touch-pan-y select-none"
        >
          {/* Desktop full-bleed background */}
          {heroSlides.map((slide, idx) => (
            <motion.img
              key={slide.id}
              src={slide.bannerUrl}
              alt=""
              aria-hidden="true"
              initial={false}
              animate={{
                opacity: idx === heroIdx ? 0.5 : 0,
                scale: idx === heroIdx ? 1 : 1.035,
              }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="hidden sm:block absolute inset-0 h-full w-full object-cover pointer-events-none"
            />
          ))}
          <div
            className="hidden sm:block absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(95deg, oklch(0.13 0.014 255 / 0.96) 0%, oklch(0.13 0.014 255 / 0.78) 48%, oklch(0.13 0.014 255 / 0.35) 100%)',
            }}
          />

          {/* Mobile crisp top banner image */}
          {currentHero?.bannerUrl && (
            <div className="sm:hidden relative h-32 w-full overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.img
                  key={currentHero.id}
                  src={currentHero.bannerUrl}
                  alt={formatMediaTitle(currentHero, titleLang)}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={EASE_FADE}
                  className="h-full w-full object-cover"
                />
              </AnimatePresence>
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />
            </div>
          )}

          <div className="relative z-10 p-4 sm:p-6 md:p-8 flex flex-col justify-between flex-1 gap-5">
            <AnimatePresence mode="wait">
              {currentHero ? (
                <motion.div
                  key={currentHero.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={SPRING_SOFT}
                  className="flex items-start gap-3.5 min-w-0"
                >
                  {currentHero.coverUrl && (
                    <img
                      src={currentHero.coverUrl}
                      alt={formatMediaTitle(currentHero, titleLang)}
                      className="sm:hidden h-24 w-16 rounded-lg object-cover border border-white/15 shrink-0 mt-0.5 shadow-lg"
                    />
                  )}
                  <div className="max-w-2xl space-y-2 min-w-0">
                    <div className="flex items-center gap-2.5 text-xs font-mono">
                      <span className="text-sky-300">Trending</span>
                      {currentHero.averageScore && (
                        <>
                          <span className="text-slate-500">·</span>
                          <span className="inline-flex items-center gap-1 text-amber-300">
                            <Star className="h-3 w-3 fill-amber-300" />
                            {currentHero.averageScore}%
                          </span>
                        </>
                      )}
                      {currentHero.seasonYear && (
                        <>
                          <span className="text-slate-500">·</span>
                          <span className="text-slate-300">{currentHero.seasonYear}</span>
                        </>
                      )}
                    </div>
                    <h2 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight text-white line-clamp-2">
                      {formatMediaTitle(currentHero, titleLang)}
                    </h2>
                    {currentHero.synopsis && (
                      <p className="text-xs sm:text-sm text-slate-300 line-clamp-2 leading-relaxed">
                        {currentHero.synopsis.replace(/<[^>]+>/g, '')}
                      </p>
                    )}
                  </div>
                </motion.div>
              ) : (
                <motion.h2
                  key="fallback"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-xl font-bold tracking-tight text-white"
                >
                  Trending this season
                </motion.h2>
              )}
            </AnimatePresence>

            <div className="flex items-center justify-between gap-4">
              {currentHero && heroTargetId ? (
                <motion.div whileTap={{ scale: 0.96 }} whileHover={{ x: 2 }} transition={SPRING_SNAPPY}>
                  <Link
                    to={`/media/anime/${encodeURIComponent(heroTargetId)}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors"
                  >
                    View details
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </motion.div>
              ) : (
                <div />
              )}

              {heroSlides.length > 1 && (
                <div className="flex items-center gap-1.5">
                  {heroSlides.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setHeroIdx(idx)}
                      aria-label={`Show ${formatMediaTitle(s, titleLang)}`}
                      className="relative h-2 w-6 flex items-center justify-center cursor-pointer"
                    >
                      <span
                        className={`block h-1 rounded-full transition-all duration-300 ${
                          idx === heroIdx
                            ? 'w-5 bg-sky-400'
                            : 'w-2 bg-white/30 hover:bg-white/55'
                        }`}
                      />
                      {idx === heroIdx && (
                        <motion.span
                          layoutId="hero-slide-dot"
                          transition={SPRING_TACTILE}
                          className="absolute inset-x-0.5 h-1 rounded-full bg-sky-400"
                        />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Continue Watching */}
        <section className="space-y-3.5">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-lg font-semibold tracking-tight text-slate-50">
              Continue watching
            </h2>
            <Link
              to="/anime"
              className="text-xs font-medium text-sky-400 hover:underline shrink-0 inline-flex items-center gap-0.5 tactile-press"
            >
              All anime
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {animeLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-[3/4] rounded-xl bg-slate-900/70 border border-slate-800 animate-pulse"
                />
              ))}
            </div>
          ) : watching.length === 0 ? (
            <p className="text-sm text-slate-400">No anime currently watching.</p>
          ) : (
            <StaggerGrid className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {watching.map((entry) => (
                <StaggerItem key={entry.media.id}>
                  <MediaCard
                    entry={entry}
                    scoreFormat={session?.user.scoreFormat}
                    onIncrement={(e) =>
                      updateEntry.mutate({
                        mediaId: e.media.id,
                        type: 'ANIME',
                        progress: e.progress + 1,
                      })
                    }
                    onEdit={setEditing}
                  />
                </StaggerItem>
              ))}
            </StaggerGrid>
          )}
        </section>

        {/* Continue Reading */}
        <section className="space-y-3.5">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-lg font-semibold tracking-tight text-slate-50">
              Continue reading
            </h2>
            <Link
              to="/manga"
              className="text-xs font-medium text-indigo-400 hover:underline shrink-0 inline-flex items-center gap-0.5 tactile-press"
            >
              All manga
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {mangaLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-[3/4] rounded-xl bg-slate-900/70 border border-slate-800 animate-pulse"
                />
              ))}
            </div>
          ) : reading.length === 0 ? (
            <p className="text-sm text-slate-400">No manga currently reading.</p>
          ) : (
            <StaggerGrid className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {reading.map((entry) => (
                <StaggerItem key={entry.media.id}>
                  <MediaCard
                    entry={entry}
                    scoreFormat={session?.user.scoreFormat}
                    onIncrement={(e) =>
                      updateEntry.mutate({
                        mediaId: e.media.id,
                        type: 'MANGA',
                        progress: e.progress + 1,
                      })
                    }
                    onEdit={setEditing}
                  />
                </StaggerItem>
              ))}
            </StaggerGrid>
          )}
        </section>

        {/* Popular Anime */}
        <section className="space-y-3.5">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-lg font-semibold tracking-tight text-slate-50">
              Popular anime
            </h2>
            <Link
              to="/popular"
              className="text-xs font-medium text-sky-400 hover:underline shrink-0 inline-flex items-center gap-0.5 tactile-press"
            >
              See more
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {popularAnimeLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-[3/4] rounded-xl bg-slate-900/70 border border-slate-800 animate-pulse"
                />
              ))}
            </div>
          ) : (
            <StaggerGrid className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {briefPopularAnime.map((media) => (
                <StaggerItem key={media.id}>
                  <DiscoverCard
                    media={media}
                    inList={animeListIds.has(media.id)}
                    onQuickAdd={handleQuickAdd}
                  />
                </StaggerItem>
              ))}
            </StaggerGrid>
          )}
        </section>

        {/* Popular Manga */}
        <section className="space-y-3.5">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-lg font-semibold tracking-tight text-slate-50">
              Popular manga
            </h2>
            <Link
              to="/popular?type=manga"
              className="text-xs font-medium text-indigo-400 hover:underline shrink-0 inline-flex items-center gap-0.5 tactile-press"
            >
              See more
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {popularMangaLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-[3/4] rounded-xl bg-slate-900/70 border border-slate-800 animate-pulse"
                />
              ))}
            </div>
          ) : (
            <StaggerGrid className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {briefPopularManga.map((media) => (
                <StaggerItem key={media.id}>
                  <DiscoverCard
                    media={media}
                    inList={mangaListIds.has(media.id)}
                    onQuickAdd={handleQuickAdd}
                  />
                </StaggerItem>
              ))}
            </StaggerGrid>
          )}
        </section>
      </div>

      {editing && (
        <EditEntryModal
          entry={editing}
          onClose={() => setEditing(null)}
          onSave={(update) => updateEntry.mutate(update)}
          onDelete={(mediaId) =>
            deleteEntry.mutate({ mediaId, type: editing.media.type })
          }
        />
      )}
    </DesktopLayout>
  );
}
