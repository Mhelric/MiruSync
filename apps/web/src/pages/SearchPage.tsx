import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Clock, Search, X } from 'lucide-react';
import {
  useLocalPrefsStore,
  useMediaList,
  useMediaSearch,
  useSettingsStore,
  useUpdateEntry,
  type Media,
  type MediaType,
  type SearchSort,
} from '@mirusync/core';
import { DesktopLayout } from '../layouts/DesktopLayout';
import { DiscoverCard } from '../components/DiscoverCard';
import {
  SpringSegmentedControl,
  StaggerGrid,
  StaggerItem,
  TactileSwitch,
} from '../components/motion/TactilePrimitives';
import { SPRING_SNAPPY } from '../lib/springs';

const GENRES = [
  'Action',
  'Adventure',
  'Comedy',
  'Drama',
  'Ecchi',
  'Fantasy',
  'Hentai',
  'Horror',
  'Mystery',
  'Romance',
  'Sci-Fi',
  'Slice of Life',
  'Sports',
  'Thriller',
];

const SEASONS = ['WINTER', 'SPRING', 'SUMMER', 'FALL'];
const POPULAR_TAGS = [
  'Isekai',
  'Time Travel',
  'Reincarnation',
  'Found Family',
  'Anti-Hero',
  'Magic',
  'Swordplay',
  'Cyberpunk',
  'Post-Apocalyptic',
  'School',
  'Survival',
  'Parody',
  'Shounen',
  'Seinen',
  'Shoujo',
  'Josei',
];
const ANIME_FORMATS = ['TV', 'MOVIE', 'OVA', 'ONA', 'SPECIAL'];
const MANGA_FORMATS = ['MANGA', 'NOVEL', 'ONE_SHOT'];
const STATUSES = [
  { value: 'RELEASING', label: 'Airing / Releasing' },
  { value: 'FINISHED', label: 'Finished' },
  { value: 'NOT_YET_RELEASED', label: 'Upcoming' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

export function SearchPage() {
  const showAdultDefault = useSettingsStore((s) => s.settings.show_adult);
  const recentSearches = useLocalPrefsStore((s) => s.recentSearches);
  const addRecentSearch = useLocalPrefsStore((s) => s.addRecentSearch);
  const clearRecentSearches = useLocalPrefsStore((s) => s.clearRecentSearches);

  const [savedSearch] = useState(() => {
    try {
      const raw = sessionStorage.getItem('mirusync_web_discover_search');
      return raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  });

  const [type, setType] = useState<MediaType>(
    (savedSearch.type as MediaType) || 'ANIME'
  );
  const [query, setQuery] = useState((savedSearch.query as string) || '');
  const [genre, setGenre] = useState((savedSearch.genre as string) || '');
  const [tag, setTag] = useState((savedSearch.tag as string) || '');
  const [year, setYear] = useState((savedSearch.year as string) || '');
  const [season, setSeason] = useState((savedSearch.season as string) || '');
  const [format, setFormat] = useState((savedSearch.format as string) || '');
  const [status, setStatus] = useState((savedSearch.status as string) || '');
  const [minScore, setMinScore] = useState((savedSearch.minScore as string) || '');
  const [sort, setSort] = useState<SearchSort>(
    (savedSearch.sort as SearchSort) || 'POPULARITY_DESC'
  );
  const [includeAdult, setIncludeAdult] = useState(
    typeof savedSearch.includeAdult === 'boolean'
      ? savedSearch.includeAdult
      : showAdultDefault
  );

  useEffect(() => {
    try {
      sessionStorage.setItem(
        'mirusync_web_discover_search',
        JSON.stringify({
          type,
          query,
          genre,
          tag,
          year,
          season,
          format,
          status,
          minScore,
          sort,
          includeAdult,
        })
      );
    } catch {
      // Ignore storage errors
    }
  }, [type, query, genre, tag, year, season, format, status, minScore, sort, includeAdult]);

  useEffect(() => {
    setIncludeAdult(showAdultDefault);
  }, [showAdultDefault]);

  const { data: userList } = useMediaList(type);
  const updateEntry = useUpdateEntry();

  const listIds = useMemo(
    () => new Set((userList ?? []).map((e) => e.media.id)),
    [userList]
  );

  const { data, isFetching, isError } = useMediaSearch(query, {
    type,
    genre: genre || undefined,
    tag: tag.trim() || undefined,
    year: year ? Number(year) : undefined,
    season: type === 'ANIME' && season ? season : undefined,
    format: format || undefined,
    status: status || undefined,
    minScore: minScore ? Number(minScore) : undefined,
    sort,
    includeAdult,
  });

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) return;
    const timer = setTimeout(() => {
      addRecentSearch(trimmed);
    }, 900);
    return () => clearTimeout(timer);
  }, [query, addRecentSearch]);

  function handleQuickAdd(media: Media) {
    updateEntry.mutate({
      mediaId: media.id,
      type: media.type,
      status: 'PLANNING',
      progress: 0,
    });
  }

  const hasFilters = Boolean(
    query.trim() || genre || tag.trim() || year || season || format || status || minScore
  );

  const formatOptions = type === 'ANIME' ? ANIME_FORMATS : MANGA_FORMATS;

  return (
    <DesktopLayout>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Search</h1>
            <p className="text-sm text-slate-400">
              Find anime and manga by title, genre, tag, or season.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <span>18+ adult</span>
              <TactileSwitch
                checked={includeAdult}
                onChange={setIncludeAdult}
                label="Include 18+ adult titles"
              />
            </div>

            <SpringSegmentedControl<MediaType>
              layoutId="search-type"
              value={type}
              onChange={(next) => {
                setType(next);
                setFormat('');
                if (next === 'MANGA') setSeason('');
              }}
              options={[
                { key: 'ANIME', label: 'Anime' },
                { key: 'MANGA', label: 'Manga', activeClass: 'bg-indigo-400' },
              ]}
            />
          </div>
        </div>

        {/* Search + Primary Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${type.toLowerCase()} titles`}
              className="tactile-well w-full rounded-lg pl-9 pr-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
            />
          </div>

          <select
            value={genre}
            onChange={(e) => {
              const next = e.target.value;
              setGenre(next);
              if (next === 'Hentai') setIncludeAdult(true);
            }}
            className="tactile-well rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none"
          >
            <option value="">All genres</option>
            {GENRES.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SearchSort)}
            className="tactile-well rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none"
          >
            <option value="POPULARITY_DESC">Sort: Popularity</option>
            <option value="SCORE_DESC">Sort: Highest score</option>
            <option value="START_DATE_DESC">Sort: Newest</option>
          </select>
        </div>

        {/* Secondary Filters */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          <div>
            <input
              type="text"
              list="mirusync-popular-tags"
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              placeholder="Tag (e.g. Isekai)"
              className="tactile-well w-full rounded-lg px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
            />
            <datalist id="mirusync-popular-tags">
              {POPULAR_TAGS.map((t) => (
                <option key={t} value={t} />
              ))}
            </datalist>
          </div>

          <select
            value={format}
            onChange={(e) => setFormat(e.target.value)}
            className="tactile-well rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none"
          >
            <option value="">All formats</option>
            {formatOptions.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="tactile-well rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none"
          >
            <option value="">Any status</option>
            {STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>

          <select
            value={minScore}
            onChange={(e) => setMinScore(e.target.value)}
            className="tactile-well rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none"
          >
            <option value="">Any score</option>
            <option value="60">Score 60%+</option>
            <option value="70">Score 70%+</option>
            <option value="80">Score 80%+</option>
            <option value="90">Score 90%+</option>
          </select>

          <select
            value={season}
            onChange={(e) => setSeason(e.target.value)}
            disabled={type === 'MANGA'}
            className="tactile-well rounded-lg px-3 py-2 text-xs text-slate-200 disabled:opacity-40 focus:outline-none"
          >
            <option value="">Any season</option>
            {SEASONS.map((s) => (
              <option key={s} value={s}>
                {s.charAt(0) + s.slice(1).toLowerCase()}
              </option>
            ))}
          </select>

          <input
            type="number"
            min={1960}
            max={2030}
            value={year}
            onChange={(e) => setYear(e.target.value)}
            placeholder="Year (e.g. 2025)"
            className="tactile-well rounded-lg px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
          />
        </div>

        {/* Recent Searches */}
        {recentSearches.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 text-slate-400">
              <Clock className="h-3 w-3" />
              Recent
            </span>
            {recentSearches.map((item) => (
              <motion.button
                key={item}
                type="button"
                whileTap={{ scale: 0.94 }}
                transition={SPRING_SNAPPY}
                onClick={() => setQuery(item)}
                className="rounded-md border border-slate-800 bg-slate-900/70 hover:border-sky-500/40 px-2.5 py-1 text-slate-300 hover:text-sky-300 transition-colors cursor-pointer"
              >
                {item}
              </motion.button>
            ))}
            <button
              type="button"
              onClick={clearRecentSearches}
              className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-300 px-1.5 py-1 cursor-pointer tactile-press"
              title="Clear recent searches"
            >
              <X className="h-3 w-3" />
              Clear
            </button>
          </div>
        )}

        {/* Results */}
        {!hasFilters ? (
          <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-12 text-center text-sm text-slate-400">
            Enter a title or pick a filter to explore.
          </div>
        ) : isFetching ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                className="aspect-[3/4] rounded-xl bg-slate-900/70 border border-slate-800 animate-pulse"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-6 text-sm text-rose-300">
            Search failed. Please try again.
          </div>
        ) : (data?.items.length ?? 0) === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-10 text-center text-sm text-slate-400">
            No matching titles found.
          </div>
        ) : (
          <StaggerGrid
            key={`${type}-${query}-${genre}-${sort}`}
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4"
            stagger={0.02}
          >
            {data!.items
              .filter((m) => includeAdult || !m.isAdult)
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
        )}
      </div>
    </DesktopLayout>
  );
}
