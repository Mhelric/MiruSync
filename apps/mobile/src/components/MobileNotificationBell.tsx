import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, Clock, Settings } from 'lucide-react';
import {
  formatMediaTitle,
  useMediaList,
  useNotifications,
  useSettingsStore,
  type AppNotification,
} from '@mirusync/core';
import { API_BASE } from '../lib/mobileAuth';

const MOBILE_SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const MOBILE_SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

function formatTimeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  if (Number.isNaN(diffMs) || diffMs < 60_000) return 'Just now';
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function formatAiringIn(airingAtSec: number): string {
  const diffSec = airingAtSec - Math.floor(Date.now() / 1000);
  if (diffSec <= 0) return 'Airing now';
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `in ${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `in ${hrs}h`;
  const days = Math.floor(hrs / 24);
  return `in ${days}d`;
}

export function MobileNotificationBell() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const titleLang = useSettingsStore((s) => s.settings.title_language);
  const notificationsEnabled = useSettingsStore((s) => s.settings.notifications_enabled);

  const { items, unreadCount, markAsRead, markAllRead } = useNotifications(
    MOBILE_SUPABASE_URL,
    MOBILE_SUPABASE_ANON_KEY,
    API_BASE
  );
  const { data: animeList } = useMediaList('ANIME', undefined, API_BASE);

  const upcomingSoon = useMemo(() => {
    if (!animeList) return [];
    const nowSec = Math.floor(Date.now() / 1000);
    const horizon = nowSec + 48 * 3600;
    return animeList
      .filter(
        (e) =>
          (e.status === 'CURRENT' || e.status === 'REPEATING' || e.status === 'PLANNING') &&
          e.media.nextAiring &&
          e.media.nextAiring.airingAt > nowSec &&
          e.media.nextAiring.airingAt <= horizon
      )
      .sort((a, b) => a.media.nextAiring!.airingAt - b.media.nextAiring!.airingAt)
      .slice(0, 5);
  }, [animeList]);

  function handleItemClick(n: AppNotification) {
    void markAsRead(n.id);
    if (n.media_id) {
      setOpen(false);
      const routeType = n.type === 'chapter' ? 'manga' : 'anime';
      navigate(`/media/${routeType}/${encodeURIComponent(n.media_id)}`);
    }
  }

  const totalBadge = unreadCount;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Notifications"
        className="relative h-8 w-8 sm:h-9 sm:w-9 rounded-xl border border-slate-800/90 bg-slate-900/75 flex items-center justify-center text-slate-300 active:scale-90 transition-transform cursor-pointer"
      >
        <Bell className={`h-4 w-4 ${totalBadge > 0 ? 'animate-bell-ring text-sky-400' : ''}`} />
        {totalBadge > 0 && (
          <span className="absolute -top-1 -right-1 h-4 min-w-4 rounded-full bg-sky-500 px-1 text-[10px] font-bold text-slate-950 flex items-center justify-center">
            {totalBadge > 9 ? '9+' : totalBadge}
          </span>
        )}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs"
          onClick={() => setOpen(false)}
        >
          <div
            className="fixed left-3 right-3 top-[calc(max(env(safe-area-inset-top),0px)+3.85rem)] max-w-md mx-auto rounded-2xl border border-slate-800 bg-slate-900/95 shadow-2xl overflow-hidden flex flex-col max-h-[75vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800/90 shrink-0">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-sky-400" />
                <span className="text-sm font-semibold text-slate-100">Notifications</span>
                {!notificationsEnabled && (
                  <span className="rounded-full bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-[10px] text-amber-300">
                    Paused
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() => void markAllRead()}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-sky-400 cursor-pointer"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Mark all read
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    navigate('/settings');
                  }}
                  aria-label="Notification settings"
                  className="text-slate-400 hover:text-slate-100 cursor-pointer"
                >
                  <Settings className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto divide-y divide-slate-800/70">
              {upcomingSoon.length > 0 && (
                <div className="px-4 py-2.5 bg-slate-950/40 space-y-2">
                  <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-sky-400">
                    <Clock className="h-3 w-3" />
                    Airing Next 48h
                  </div>
                  <div className="space-y-1.5">
                    {upcomingSoon.map((e) => (
                      <button
                        key={e.media.id}
                        type="button"
                        onClick={() => {
                          setOpen(false);
                          navigate(`/media/anime/${encodeURIComponent(e.media.id)}`);
                        }}
                        className="w-full flex items-center justify-between gap-2 text-left rounded-xl bg-slate-900/70 border border-slate-800/70 px-2.5 py-2 active:scale-[0.99] transition-transform cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-slate-100 truncate">
                            {formatMediaTitle(e.media, titleLang)}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            Episode {e.media.nextAiring!.episode}
                          </div>
                        </div>
                        <span className="text-[11px] font-mono text-sky-400 shrink-0">
                          {formatAiringIn(e.media.nextAiring!.airingAt)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {items.length === 0 ? (
                <div className="p-6 text-center space-y-1.5">
                  <p className="text-xs font-medium text-slate-300">No release alerts yet</p>
                  <p className="text-[11px] text-slate-500">
                    Follow anime or manga on their detail page to get notified when new episodes or chapters drop.
                  </p>
                </div>
              ) : (
                items.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => handleItemClick(n)}
                    className={`w-full text-left px-4 py-3 active:bg-slate-800/60 transition-colors cursor-pointer ${
                      n.read ? 'opacity-60' : 'bg-sky-500/5'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-100 truncate">
                        {n.title}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[10px] text-slate-500">
                          {formatTimeAgo(n.created_at)}
                        </span>
                        {!n.read && <span className="h-2 w-2 rounded-full bg-sky-400" />}
                      </div>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-400 line-clamp-2">{n.body}</p>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
