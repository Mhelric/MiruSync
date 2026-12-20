import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  useMediaList,
  usePopularMedia,
  useSettingsStore,
  useUpdateEntry,
  type Media,
  type MediaType,
  type PopularKind,
} from '@mirusync/core';
import { DesktopLayout } from '../layouts/DesktopLayout';
import { DiscoverCard } from '../components/DiscoverCard';
import {
  SpringSegmentedControl,
  SpringTabs,
  StaggerGrid,
  StaggerItem,
} from '../components/motion/TactilePrimitives';
import { SPRING_SNAPPY } from '../lib/springs';

const TABS: { key: PopularKind; label: string }[] = [
  { key: 'trending', label: 'Trending' },
  { key: 'season', label: 'This season' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'alltime', label: 'All-time popular' },
  { key: 'toprated', label: 'Top rated' },
];

export function PopularPage() {
  const showAdult = useSettingsStore((s) => s.settings.show_adult);
  const [searchParams] = useSearchParams();
  const initialType: MediaType =
    searchParams.get('type')?.toUpperCase() === 'MANGA' ? 'MANGA' : 'ANIME';
  const [type, setType] = useState<MediaType>(initialType);
  const [kind, setKind] = useState<PopularKind>('trending');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const paramType = searchParams.get('type')?.toUpperCase();
    if (paramType === 'MANGA' || paramType === 'ANIME') {
      setType(paramType);
      setPage(1);
    }
  }, [searchParams]);

  const { data: userList } = useMediaList(type);
  const updateEntry = useUpdateEntry();
  const { data, isLoading, isError, refetch } = usePopularMedia(type, kind, page);

  const listIds = useMemo(
    () => new Set((userList ?? []).map((e) => e.media.id)),
    [userList]
  );

  function handleQuickAdd(media: Media) {
    updateEntry.mutate({
      mediaId: media.id,
      type: media.type,
      status: 'PLANNING',
      progress: 0,
    });
  }

  return (
    <DesktopLayout>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Popular</h1>
            <p className="text-sm text-slate-400">
              Seasonal charts, trending titles, and highest-rated picks.
            </p>
          </div>

          <SpringSegmentedControl<MediaType>
            layoutId="popular-type"
            value={type}
            onChange={(next) => {
              setType(next);
              setPage(1);
            }}
            options={[
              { key: 'ANIME', label: 'Anime' },
              { key: 'MANGA', label: 'Manga', activeClass: 'bg-indigo-400' },
            ]}
          />
        </div>

        <SpringTabs<PopularKind>
          layoutId="popular-kind"
          value={kind}
          onChange={(next) => {
            setKind(next);
            setPage(1);
          }}
          options={TABS.map((t) => ({ key: t.key, label: t.label }))}
        />

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                className="aspect-[3/4] rounded-xl bg-slate-900/70 border border-slate-800 animate-pulse"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-6 text-center">
            <p className="text-sm text-rose-300">Failed to load popular titles.</p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-3 rounded-lg bg-rose-500/20 px-4 py-1.5 text-xs text-rose-200 cursor-pointer tactile-press"
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            <StaggerGrid
              key={`${type}-${kind}-${page}`}
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4"
              stagger={0.02}
            >
              {(data?.items ?? [])
                .filter((m) => showAdult || !m.isAdult)
                .map((media) => (
                  <StaggerItem key={media.id}>
                    <DiscoverCard
                      media={media}
                      inList={listIds.has(media.id)}
                      onQuickAdd={handleQuickAdd}
                    />
                  </StaggerItem>
                ))}
            </StaggerGrid>

            <div className="flex items-center justify-center gap-3 pt-2">
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                transition={SPRING_SNAPPY}
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-lg border border-slate-800 bg-slate-900 hover:border-slate-700 px-3.5 py-1.5 text-xs font-medium text-slate-300 disabled:opacity-40 cursor-pointer"
              >
                Previous
              </motion.button>
              <span className="text-xs font-mono text-slate-400">Page {page}</span>
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                transition={SPRING_SNAPPY}
                disabled={!data?.hasNextPage}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-slate-800 bg-slate-900 hover:border-slate-700 px-3.5 py-1.5 text-xs font-medium text-slate-300 disabled:opacity-40 cursor-pointer"
              >
                Next
              </motion.button>
            </div>
          </>
        )}
      </div>
    </DesktopLayout>
  );
}
