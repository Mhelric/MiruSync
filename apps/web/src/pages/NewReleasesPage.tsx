import { useMemo, useState } from 'react';
import {
  useMediaList,
  useNewReleases,
  useUpdateEntry,
  type Media,
  type MediaType,
  type NewReleaseTab,
} from '@mirusync/core';
import { DesktopLayout } from '../layouts/DesktopLayout';
import { DiscoverCard } from '../components/DiscoverCard';
import {
  SpringSegmentedControl,
  SpringTabs,
  StaggerGrid,
  StaggerItem,
  TactileSwitch,
} from '../components/motion/TactilePrimitives';

const TABS: { key: NewReleaseTab; label: string }[] = [
  { key: 'just_aired', label: 'Just aired' },
  { key: 'this_season', label: 'New this season' },
  { key: 'announced', label: 'Recently announced' },
];

function formatAiredAgo(airingAtSec?: number): string {
  if (!airingAtSec) return '';
  const diffMin = Math.max(1, Math.floor((Date.now() / 1000 - airingAtSec) / 60));
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.floor(diffHr / 24)}d ago`;
}

export function NewReleasesPage() {
  const [type, setType] = useState<MediaType>('ANIME');
  const [tab, setTab] = useState<NewReleaseTab>('just_aired');
  const [myListOnly, setMyListOnly] = useState(false);

  const { data: userList } = useMediaList(type);
  const updateEntry = useUpdateEntry();
  const { data, isLoading, isError, refetch } = useNewReleases(type, tab);

  const listIds = useMemo(
    () => new Set((userList ?? []).map((e) => e.media.id)),
    [userList]
  );

  const malIds = useMemo(
    () =>
      new Set(
        (userList ?? [])
          .map((e) => e.media.malId)
          .filter((id): id is number => Boolean(id))
      ),
    [userList]
  );

  const items = useMemo(() => {
    const raw = data ?? [];
    if (!myListOnly) return raw;
    return raw.filter(
      (item) =>
        listIds.has(item.media.id) ||
        (item.media.malId !== undefined && malIds.has(item.media.malId))
    );
  }, [data, myListOnly, listIds, malIds]);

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
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">New releases</h1>
            <p className="text-sm text-slate-400">
              Latest episodes, seasonal premieres, and new announcements.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <span>My list only</span>
              <TactileSwitch
                checked={myListOnly}
                onChange={setMyListOnly}
                label="Filter to my list only"
              />
            </div>

            <SpringSegmentedControl<MediaType>
              layoutId="new-releases-type"
              value={type}
              onChange={(next) => {
                setType(next);
                if (next === 'MANGA' && tab === 'just_aired') {
                  setTab('this_season');
                }
              }}
              options={[
                { key: 'ANIME', label: 'Anime' },
                { key: 'MANGA', label: 'Manga', activeClass: 'bg-indigo-400' },
              ]}
            />
          </div>
        </div>

        <SpringTabs<NewReleaseTab>
          layoutId="new-releases-tab"
          value={tab}
          onChange={setTab}
          options={TABS.filter((t) => type === 'ANIME' || t.key !== 'just_aired').map((t) => ({
            key: t.key,
            label: t.label,
          }))}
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
            <p className="text-sm text-rose-300">Failed to load new releases.</p>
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
            {myListOnly
              ? 'None of your tracked titles appeared in this release window.'
              : 'No releases found.'}
          </div>
        ) : (
          <StaggerGrid
            key={`${type}-${tab}-${myListOnly}`}
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4"
            stagger={0.02}
          >
            {items.map((item) => {
              const inList =
                listIds.has(item.media.id) ||
                (item.media.malId !== undefined && malIds.has(item.media.malId));
              return (
                <StaggerItem key={item.media.id} className="space-y-1.5">
                  <DiscoverCard
                    media={item.media}
                    inList={inList}
                    onQuickAdd={handleQuickAdd}
                  />
                  {item.episode !== undefined && (
                    <div className="flex items-center justify-between px-1 text-[11px] font-mono text-slate-400">
                      <span className="text-sky-400">Ep {item.episode}</span>
                      <span>{formatAiredAgo(item.airingAt)}</span>
                    </div>
                  )}
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        )}
      </div>
    </DesktopLayout>
  );
}
