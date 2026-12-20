import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import {
  formatMediaTitle,
  useMediaSearch,
  type MediaType,
} from '@mirusync/core';
import { SpringModal, SpringSegmentedControl } from './motion/TactilePrimitives';
import { SPRING_SNAPPY, SPRING_TACTILE } from '../lib/springs';

interface CommandSearchModalProps {
  open: boolean;
  onClose: () => void;
}

export function CommandSearchModal({ open, onClose }: CommandSearchModalProps) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [type, setType] = useState<MediaType>('ANIME');

  const { data, isFetching } = useMediaSearch(query, {
    type,
    includeAdult: false,
    perPage: 8,
  });

  useEffect(() => {
    if (!open) {
      setQuery('');
    }
  }, [open]);

  return (
    <SpringModal
      open={open}
      onClose={onClose}
      align="top"
      className="max-w-xl mx-3"
      ariaLabel="Quick search"
    >
      <div className="rounded-xl border border-slate-700/80 bg-slate-900/95 backdrop-blur-xl shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 border-b border-slate-800 px-4 py-3">
          <Search className="h-4 w-4 text-slate-400 shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${type.toLowerCase()} titles`}
            className="flex-1 bg-transparent text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
          />

          <SpringSegmentedControl<MediaType>
            layoutId="cmd-search-type"
            value={type}
            onChange={setType}
            buttonClassName="px-2.5 py-1 text-[11px]"
            options={[
              { key: 'ANIME', label: 'Anime' },
              { key: 'MANGA', label: 'Manga', activeClass: 'bg-indigo-400' },
            ]}
          />

          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            transition={SPRING_SNAPPY}
            onClick={onClose}
            aria-label="Close search"
            className="rounded-md p-1 text-slate-400 hover:text-slate-100 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </motion.button>
        </div>

        <div className="max-h-96 overflow-y-auto p-2">
          {!query.trim() ? (
            <div className="px-4 py-8 text-center text-xs text-slate-400">
              Start typing a title, or{' '}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate('/search');
                }}
                className="text-sky-400 hover:underline font-medium cursor-pointer"
              >
                open full search with filters
              </button>
              .
            </div>
          ) : isFetching ? (
            <div className="space-y-1.5 p-1">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-14 rounded-lg bg-slate-800/50 animate-pulse"
                />
              ))}
            </div>
          ) : (data?.items.length ?? 0) === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No results for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <div className="space-y-1">
              {data!.items.map((media, idx) => (
                <motion.button
                  key={media.id}
                  type="button"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ ...SPRING_TACTILE, delay: idx * 0.025 }}
                  whileHover={{ x: 2 }}
                  whileTap={{ scale: 0.985 }}
                  onClick={() => {
                    onClose();
                    navigate(
                      `/media/${media.type.toLowerCase()}/${encodeURIComponent(media.id)}`
                    );
                  }}
                  className="group w-full flex items-center gap-3 rounded-lg p-2 hover:bg-slate-800/70 text-left transition-colors cursor-pointer"
                >
                  <img
                    src={media.coverUrl || 'https://placehold.co/48x64/0f172a/64748b?text=?'}
                    alt={formatMediaTitle(media)}
                    className="h-12 w-9 rounded-md object-cover bg-slate-800 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-slate-100 group-hover:text-sky-400 truncate transition-colors">
                      {formatMediaTitle(media)}
                    </div>
                    <div className="text-xs font-mono text-slate-400">
                      {media.format ?? media.type}
                      {media.seasonYear ? ` · ${media.seasonYear}` : ''}
                      {media.averageScore ? ` · ${media.averageScore}%` : ''}
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                </motion.button>
              ))}
            </div>
          )}
        </div>
      </div>
    </SpringModal>
  );
}
