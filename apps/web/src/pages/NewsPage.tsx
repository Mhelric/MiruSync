import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ExternalLink, Newspaper } from 'lucide-react';
import {
  formatMediaTitle,
  useAnimeNews,
  useAuthStore,
  useMediaList,
} from '@mirusync/core';
import { DesktopLayout } from '../layouts/DesktopLayout';
import {
  SpringSegmentedControl,
  StaggerGrid,
  StaggerItem,
} from '../components/motion/TactilePrimitives';
import { SPRING_TACTILE } from '../lib/springs';

export function NewsPage() {
  const session = useAuthStore((s) => s.session);
  const { data, isLoading, isError, refetch } = useAnimeNews();
  const { data: animeList } = useMediaList('ANIME');
  const { data: mangaList } = useMediaList('MANGA');
  const [tab, setTab] = useState<'all' | 'foryou'>('all');

  const trackedTitles = useMemo(() => {
    const titles: string[] = [];
    for (const entry of [...(animeList ?? []), ...(mangaList ?? [])]) {
      const t = formatMediaTitle(entry.media, 'romaji').toLowerCase();
      if (t.length >= 4) titles.push(t);
      if (entry.media.title.english) {
        const en = entry.media.title.english.toLowerCase();
        if (en.length >= 4) titles.push(en);
      }
    }
    return titles;
  }, [animeList, mangaList]);

  const items = useMemo(() => {
    const all = data?.items ?? [];
    if (tab === 'all') return all;
    return all.filter((item) => {
      const haystack = `${item.title} ${item.snippet}`.toLowerCase();
      return trackedTitles.some((t) => haystack.includes(t));
    });
  }, [data, tab, trackedTitles]);

  const platformLabel = session?.provider === 'mal' ? 'MAL picks' : 'AniList picks';

  return (
    <DesktopLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">News</h1>
            <p className="text-sm text-slate-400">
              Headlines from Anime News Network and MyAnimeList.
            </p>
          </div>

          <SpringSegmentedControl<'all' | 'foryou'>
            layoutId="news-tab"
            value={tab}
            onChange={setTab}
            options={[
              { key: 'all', label: 'All news' },
              { key: 'foryou', label: `For you (${platformLabel})` },
            ]}
          />
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-72 rounded-xl bg-slate-900/60 border border-slate-800 animate-pulse"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-6 text-center">
            <p className="text-sm text-rose-300">Failed to load news feed.</p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-3 rounded-lg bg-rose-500/20 px-4 py-1.5 text-xs text-rose-200 cursor-pointer tactile-press"
            >
              Retry
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-10 text-center text-sm text-slate-400">
            {tab === 'foryou'
              ? 'No recent news stories match titles in your list.'
              : 'No news stories available.'}
          </div>
        ) : (
          <StaggerGrid
            key={tab}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
            stagger={0.025}
          >
            {items.map((item) => (
              <StaggerItem key={item.id}>
                <motion.a
                  href={item.link}
                  target="_blank"
                  rel="noreferrer"
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.988 }}
                  transition={SPRING_TACTILE}
                  className="tactile-card group rounded-xl overflow-hidden flex flex-col justify-between h-full"
                >
                  <div>
                    <div className="relative aspect-video bg-slate-950 overflow-hidden border-b border-slate-800/70">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          loading="lazy"
                          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                        />
                      ) : (
                        <div className="h-full w-full bg-slate-900 flex items-center justify-center">
                          <Newspaper className="h-8 w-8 text-slate-600" />
                        </div>
                      )}
                      <span className="absolute top-2.5 left-2.5 rounded-md bg-slate-950/85 backdrop-blur-xs px-2 py-0.5 text-[10px] font-mono text-sky-400 border border-white/10">
                        {item.source}
                      </span>
                    </div>

                    <div className="p-4">
                      <div className="text-[11px] font-mono text-slate-400 mb-1.5">
                        {new Date(item.publishedAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </div>
                      <h2 className="font-semibold text-sm text-slate-100 group-hover:text-sky-400 line-clamp-2 leading-snug transition-colors">
                        {item.title}
                      </h2>
                      {item.snippet && (
                        <p className="mt-2 text-xs text-slate-400 line-clamp-3 leading-relaxed">
                          {item.snippet}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="px-4 pb-4 pt-1 inline-flex items-center gap-1 text-xs text-sky-400 font-medium">
                    Read article
                    <ExternalLink className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </motion.a>
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}
      </div>
    </DesktopLayout>
  );
}
