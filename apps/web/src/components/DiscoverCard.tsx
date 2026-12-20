import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Check, Plus, Star } from 'lucide-react';
import {
  formatMediaTitle,
  useLocalPrefsStore,
  useSettingsStore,
  type Media,
} from '@mirusync/core';
import { TactilePosterCard } from './motion/TactilePrimitives';
import { SPRING_SNAPPY } from '../lib/springs';
import { pushToast } from '../lib/toast';

interface DiscoverCardProps {
  media: Media;
  inList: boolean;
  onQuickAdd: (media: Media) => void;
}

export function DiscoverCard({ media, inList, onQuickAdd }: DiscoverCardProps) {
  const titleLang = useSettingsStore((s) => s.settings.title_language);
  const shortTitles = useLocalPrefsStore((s) => s.shortTitles);
  const title = formatMediaTitle(media, titleLang, shortTitles);
  const detailPath = `/media/${media.type.toLowerCase()}/${encodeURIComponent(media.id)}`;

  function handleAdd() {
    onQuickAdd(media);
    pushToast('Added to planning', { detail: title, tone: 'success' });
  }

  return (
    <TactilePosterCard className="group rounded-xl overflow-hidden flex flex-col h-full">
      <Link to={detailPath} className="relative aspect-[3/4] bg-slate-900 overflow-hidden block">
        <img
          src={media.coverUrl || 'https://placehold.co/300x420/0f172a/64748b?text=No+Cover'}
          alt={title}
          loading="lazy"
          className="h-full w-full object-cover group-hover:scale-[1.035] transition-transform duration-500 ease-out"
        />
        {media.averageScore ? (
          <span className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-md bg-slate-950/85 backdrop-blur-xs px-1.5 py-0.5 text-[11px] font-mono text-amber-300 border border-white/10">
            <Star className="h-2.5 w-2.5 fill-amber-300" />
            {media.averageScore}%
          </span>
        ) : null}
        {media.isAdult ? (
          <span className="absolute bottom-2 left-2 rounded-md bg-rose-600/95 px-1.5 py-0.5 text-[10px] font-semibold text-white">
            18+
          </span>
        ) : null}
        {inList && (
          <motion.span
            initial={{ scale: 0.75, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={SPRING_SNAPPY}
            className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-md bg-emerald-500/95 px-1.5 py-0.5 text-[10px] font-semibold text-slate-950"
          >
            <Check className="h-3 w-3" />
            In list
          </motion.span>
        )}
      </Link>

      <div className="p-3 flex-1 flex flex-col justify-between gap-2.5">
        <div>
          <Link
            to={detailPath}
            className="font-medium text-[13px] text-slate-100 hover:text-sky-400 line-clamp-2 leading-snug transition-colors"
          >
            {title}
          </Link>
          <p className="mt-1 text-[11px] font-mono text-slate-400">
            {media.format ?? media.type}
            {media.seasonYear ? ` · ${media.seasonYear}` : ''}
          </p>
        </div>

        {inList ? (
          <Link
            to={detailPath}
            className="w-full text-center rounded-lg border border-slate-700 hover:bg-slate-800 py-1.5 text-xs font-medium text-slate-300 transition-colors tactile-press"
          >
            View entry
          </Link>
        ) : (
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            whileHover={{ y: -1 }}
            transition={SPRING_SNAPPY}
            onClick={handleAdd}
            className="w-full inline-flex items-center justify-center gap-1 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/35 py-1.5 text-xs font-semibold text-sky-300 transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add to list
          </motion.button>
        )}
      </div>
    </TactilePosterCard>
  );
}
