import { useEffect, useRef, useState, type ReactNode } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, BookOpen, Compass, Download, Home, Search, Settings, Tv, User } from 'lucide-react';
import { useAuthStore } from '@mirusync/core';
import { AniListIcon, MalIcon, MiruSyncLogo } from '../components/BrandIcons';
import { MobileNotificationBell } from '../components/MobileNotificationBell';
import { MobileQuickSearchModal } from '../components/MobileQuickSearchModal';
import { openUpdateModal, useUpdateState } from '../lib/updateStore';
import { SPRING_SNAPPY, SPRING_SOFT, SPRING_TACTILE } from '../lib/springs';

const TABS = [
  { path: '/home', label: 'Home', icon: Home },
  { path: '/anime', label: 'Anime', icon: Tv },
  { path: '/manga', label: 'Manga', icon: BookOpen },
  { path: '/discover', label: 'Discover', icon: Compass },
  { path: '/profile', label: 'Profile', icon: User },
];

export function MobileLayout({
  title,
  showBack = false,
  hideBottomNav = false,
  children,
}: {
  title?: string;
  showBack?: boolean;
  hideBottomNav?: boolean;
  children: ReactNode;
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const session = useAuthStore((s) => s.session);
  const { updateInfo } = useUpdateState();
  const [searchOpen, setSearchOpen] = useState(false);
  const mainRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (mainRef.current) {
      mainRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
    window.scrollTo(0, 0);
  }, [location.pathname, location.search]);

  return (
    <div className="h-[100dvh] w-full bg-slate-950 text-slate-50 flex flex-col overflow-hidden">
      {/* Top App Bar */}
      <header className="shrink-0 z-30 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-xl pt-[env(safe-area-inset-top)]">
        {updateInfo && (
          <button
            type="button"
            onClick={openUpdateModal}
            className="w-full bg-sky-500/15 border-b border-sky-500/30 px-3.5 py-1.5 flex items-center justify-between gap-2 text-xs text-sky-300 cursor-pointer tactile-press"
          >
            <span className="inline-flex items-center gap-1.5 font-medium truncate">
              <Download className="h-3.5 w-3.5 shrink-0" />
              Update v{updateInfo.version} available
            </span>
            <span className="font-semibold underline shrink-0">Tap to update</span>
          </button>
        )}
        <div className="h-14 px-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            {showBack ? (
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                transition={SPRING_SNAPPY}
                onClick={() => navigate(-1)}
                className="h-9 w-9 rounded-lg border border-slate-800 bg-slate-900/80 flex items-center justify-center text-slate-300 cursor-pointer"
                aria-label="Go back"
              >
                <ArrowLeft className="h-4 w-4" />
              </motion.button>
            ) : (
              <NavLink to="/home" className="shrink-0 flex items-center gap-2 tactile-press">
                <MiruSyncLogo className="h-7 w-7" />
              </NavLink>
            )}
            <span className="font-display text-base font-bold tracking-tight truncate">
              {title ? (
                title
              ) : (
                <>
                  Miru<span className="text-sky-400">Sync</span>
                </>
              )}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              transition={SPRING_SNAPPY}
              onClick={() => setSearchOpen(true)}
              aria-label="Search"
              className="h-8 w-8 sm:h-9 sm:w-9 rounded-lg border border-slate-800/90 bg-slate-900/75 flex items-center justify-center text-slate-300 cursor-pointer"
            >
              <Search className="h-4 w-4" />
            </motion.button>

            <MobileNotificationBell />

            <NavLink
              to="/profile"
              className="flex items-center gap-1.5 rounded-lg border border-slate-800/90 bg-slate-900/75 pl-1 pr-2 py-0.5 sm:py-1 tactile-press"
            >
              {session?.user.avatarUrl ? (
                <img
                  src={session.user.avatarUrl}
                  alt={session.user.name}
                  className="h-6 w-6 rounded-md object-cover border border-slate-700"
                />
              ) : (
                <div className="h-6 w-6 rounded-md bg-slate-800 flex items-center justify-center text-[11px] font-bold text-slate-300">
                  {session?.user.name.slice(0, 1).toUpperCase() || 'M'}
                </div>
              )}
              {session?.provider === 'mal' ? (
                <MalIcon className="h-3.5 w-3.5 rounded-[3px]" />
              ) : (
                <AniListIcon className="h-3.5 w-3.5 rounded-[3px]" />
              )}
            </NavLink>

            <NavLink
              to="/settings"
              aria-label="Settings"
              className={({ isActive }) =>
                `h-8 w-8 sm:h-9 sm:w-9 rounded-lg border flex items-center justify-center transition-colors tactile-press ${
                  isActive
                    ? 'border-sky-500/40 bg-sky-500/15 text-sky-400'
                    : 'border-slate-800/90 bg-slate-900/75 text-slate-300'
                }`
              }
            >
              <Settings className="h-4 w-4" />
            </NavLink>
          </div>
        </div>
      </header>

      {/* Main Scroll Area (isolated so header & bottom dock never pull down) */}
      <main
        ref={mainRef}
        className={`flex-1 overflow-y-auto overflow-x-hidden overscroll-y-contain min-w-0`}
      >
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={SPRING_SOFT}
          className={`px-3 sm:px-3.5 pt-3.5 sm:pt-4 ${
            hideBottomNav ? 'pb-[max(env(safe-area-inset-bottom),2rem)]' : 'pb-28'
          } min-w-0`}
        >
          {children}
        </motion.div>
      </main>

      {/* Tactile Floating Mobile Dock with Spring Indicator */}
      {!hideBottomNav && (
        <nav
          aria-label="Mobile navigation"
          className="mobile-bottom-dock fixed bottom-2 left-2.5 right-2.5 z-40 rounded-xl border border-slate-700/70 bg-slate-900/95 backdrop-blur-xl shadow-[0_14px_34px_rgba(0,0,0,0.55)] px-1.5 py-1.5 mb-[env(safe-area-inset-bottom)]"
        >
          <div className="grid grid-cols-5 gap-0.5">
            {TABS.map(({ path, label, icon: Icon }) => {
              const active = location.pathname === path;
              return (
                <motion.button
                  key={path}
                  type="button"
                  whileTap={{ scale: 0.92 }}
                  transition={SPRING_SNAPPY}
                  onClick={() => {
                    if (location.pathname === path) {
                      mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                    } else {
                      navigate(path);
                    }
                  }}
                  className={`relative flex flex-col items-center justify-center gap-0.5 rounded-lg py-1.5 text-[10px] min-[360px]:text-[11px] font-medium transition-colors cursor-pointer ${
                    active ? 'text-sky-400 font-semibold' : 'text-slate-400'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="mobile-dock-active"
                      transition={SPRING_TACTILE}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-lg bg-sky-500/15 border border-sky-500/30"
                    />
                  )}
                  <Icon className="relative z-10 h-5 w-5" />
                  <span className="relative z-10">{label}</span>
                </motion.button>
              );
            })}
          </div>
        </nav>
      )}

      <MobileQuickSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
