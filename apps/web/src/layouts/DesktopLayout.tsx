import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  Calendar,
  Compass,
  Download,
  Flame,
  Home,
  LogOut,
  Newspaper,
  PanelLeftClose,
  PanelLeftOpen,
  Radio,
  Search,
  Settings,
  Tv,
  User,
  WifiOff,
  X,
} from 'lucide-react';
import {
  useAuthStore,
  useOnlineStatus,
  usePendingEditsSync,
  useSettingsSync,
} from '@mirusync/core';
import { CommandSearchModal } from '../components/CommandSearchModal';
import { NotificationBell } from '../components/NotificationBell';
import { AniListIcon, MalIcon, MiruSyncLogo } from '../components/BrandIcons';
import { SpringModal } from '../components/motion/TactilePrimitives';
import { EASE_FADE, SPRING_SHEET, SPRING_SNAPPY, SPRING_SOFT, SPRING_TACTILE } from '../lib/springs';

const NAV_ITEMS = [
  { to: '/home', label: 'Home', icon: Home },
  { to: '/anime', label: 'Anime', icon: Tv },
  { to: '/manga', label: 'Manga', icon: BookOpen },
  { to: '/search', label: 'Search', icon: Search },
  { to: '/popular', label: 'Popular', icon: Flame },
  { to: '/calendar', label: 'Calendar', icon: Calendar },
  { to: '/new-releases', label: 'New Releases', icon: Radio },
  { to: '/news', label: 'News', icon: Newspaper },
];

const BOTTOM_ITEMS = [
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const APK_DOWNLOAD_URL =
  'https://github.com/Mhelric/MiruSync/releases/latest/download/MiruSync.apk';

export function DesktopLayout({ children }: { children: ReactNode }) {
  const session = useAuthStore((s) => s.session);
  const logoutWeb = useAuthStore((s) => s.logoutWeb);
  const online = useOnlineStatus();
  const pendingCount = usePendingEditsSync();
  const location = useLocation();
  useSettingsSync(
    import.meta.env.VITE_SUPABASE_URL || '',
    import.meta.env.VITE_SUPABASE_ANON_KEY || ''
  );

  const [searchOpen, setSearchOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [mobileDiscoverOpen, setMobileDiscoverOpen] = useState(false);

  const isDiscoverRoute = [
    '/popular',
    '/calendar',
    '/new-releases',
    '/news',
    '/search',
  ].some((p) => location.pathname.startsWith(p));

  useEffect(() => {
    setMobileDiscoverOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileDiscoverOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileDiscoverOpen]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setSidebarCollapsed((prev) => !prev);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 flex overflow-x-clip">
      {/* Spring-Animated Left Sidebar (Desktop) */}
      <motion.aside
        initial={false}
        animate={{ width: sidebarCollapsed ? 68 : 236 }}
        transition={SPRING_TACTILE}
        className="hidden md:flex shrink-0 border-r border-slate-800/80 bg-slate-900/40 flex-col justify-between p-3 sticky top-0 h-screen"
      >
        <div>
          <div
            className={`px-1.5 py-2 mb-4 flex items-center ${
              sidebarCollapsed ? 'flex-col gap-2.5 justify-center' : 'justify-between gap-2'
            }`}
          >
            <NavLink to="/home" className="flex items-center gap-2.5 overflow-hidden group tactile-press">
              <MiruSyncLogo className="h-7 w-7 shrink-0" />
              <AnimatePresence initial={false}>
                {!sidebarCollapsed && (
                  <motion.span
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -6 }}
                    transition={EASE_FADE}
                    className="font-display text-lg font-bold tracking-tight text-slate-50 whitespace-nowrap"
                  >
                    Miru<span className="text-sky-400">Sync</span>
                  </motion.span>
                )}
              </AnimatePresence>
            </NavLink>

            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              transition={SPRING_SNAPPY}
              onClick={() => setSidebarCollapsed((prev) => !prev)}
              title="Toggle sidebar (Ctrl+B)"
              className="rounded-lg border border-slate-800 hover:border-slate-700 bg-slate-900 p-1.5 text-slate-400 hover:text-slate-100 transition-colors cursor-pointer shrink-0"
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </motion.button>
          </div>

          <nav className="space-y-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
              const isActive = location.pathname.startsWith(to);
              return (
                <NavLink
                  key={to}
                  to={to}
                  title={sidebarCollapsed ? label : undefined}
                  className={`relative h-9 flex items-center gap-3 rounded-lg px-2.5 text-[13px] font-medium transition-colors tactile-press ${
                    sidebarCollapsed ? 'justify-center' : ''
                  } ${
                    isActive
                      ? 'text-sky-400 font-semibold'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/40'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="sidebar-active-pill"
                      transition={SPRING_TACTILE}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-lg bg-sky-500/15 border border-sky-500/30"
                    />
                  )}
                  <Icon className="relative z-10 h-4 w-4 shrink-0" />
                  {!sidebarCollapsed && <span className="relative z-10 truncate">{label}</span>}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="space-y-1 pt-3 border-t border-slate-800/80">
          {BOTTOM_ITEMS.map(({ to, label, icon: Icon }) => {
            const isActive = location.pathname.startsWith(to);
            return (
              <NavLink
                key={to}
                to={to}
                title={sidebarCollapsed ? label : undefined}
                className={`relative h-9 flex items-center gap-3 rounded-lg px-2.5 text-[13px] font-medium transition-colors tactile-press ${
                  sidebarCollapsed ? 'justify-center' : ''
                } ${
                  isActive
                    ? 'text-sky-400 font-semibold'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/40'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="sidebar-active-pill"
                    transition={SPRING_TACTILE}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-lg bg-sky-500/15 border border-sky-500/30"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4 shrink-0" />
                {!sidebarCollapsed && <span className="relative z-10 truncate">{label}</span>}
              </NavLink>
            );
          })}

          <a
            href={APK_DOWNLOAD_URL}
            target="_blank"
            rel="noreferrer"
            title="Download Android APK"
            className={`h-9 flex items-center gap-3 rounded-lg px-2.5 text-xs font-medium text-emerald-400 hover:bg-emerald-500/10 transition-colors tactile-press ${
              sidebarCollapsed ? 'justify-center' : ''
            }`}
          >
            <Download className="h-4 w-4 shrink-0" />
            {!sidebarCollapsed && <span className="truncate">Android app</span>}
          </a>
        </div>
      </motion.aside>

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md px-3 sm:px-6 flex items-center justify-between gap-2 sticky top-0 z-20">
          <div className="flex items-center gap-2.5 min-w-0">
            <NavLink to="/home" className="md:hidden shrink-0 tactile-press" aria-label="MiruSync Home">
              <MiruSyncLogo className="h-7 w-7" />
            </NavLink>
            <motion.button
              type="button"
              whileTap={{ scale: 0.985 }}
              transition={SPRING_SNAPPY}
              onClick={() => setSearchOpen(true)}
              className="tactile-well flex items-center justify-between gap-2 rounded-lg px-2.5 sm:px-3 py-1.5 text-xs sm:text-[13px] text-slate-400 hover:text-slate-200 w-auto sm:w-72 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2 min-w-0">
                <Search className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate hidden sm:inline">Search anime &amp; manga</span>
                <span className="sm:hidden">Search</span>
              </span>
              <kbd className="hidden sm:inline-flex items-center rounded border border-slate-700/80 bg-slate-900 px-1.5 py-0.5 text-[10px] font-mono text-slate-400 leading-none">
                Ctrl K
              </kbd>
            </motion.button>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <AnimatePresence>
              {(!online || pendingCount > 0) && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={SPRING_SNAPPY}
                  className="inline-flex items-center gap-1.5 rounded-md border border-amber-500/40 bg-amber-500/10 px-2 sm:px-2.5 py-1 text-xs text-amber-300"
                >
                  <WifiOff className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">
                    {!online
                      ? 'Offline — edits queued'
                      : `Syncing ${pendingCount} edit${pendingCount > 1 ? 's' : ''}`}
                  </span>
                </motion.span>
              )}
            </AnimatePresence>

            <NotificationBell />

            <NavLink
              to="/profile"
              className="flex items-center gap-2 rounded-lg border border-slate-800/80 bg-slate-900/60 hover:border-slate-700 pl-1.5 pr-2 sm:pr-2.5 py-1 transition-colors tactile-press"
              title={`Signed in with ${session?.provider === 'mal' ? 'MyAnimeList' : 'AniList'}`}
            >
              {session?.user.avatarUrl ? (
                <img
                  src={session.user.avatarUrl}
                  alt={session.user.name}
                  className="h-6 w-6 rounded-md object-cover border border-slate-700"
                />
              ) : (
                <div className="h-6 w-6 rounded-md bg-slate-800 flex items-center justify-center text-xs font-bold text-slate-300">
                  {session?.user.name.slice(0, 1).toUpperCase()}
                </div>
              )}
              <span className="text-xs font-medium text-slate-200 hidden sm:inline">
                {session?.user.name}
              </span>
              {session?.provider === 'mal' ? (
                <MalIcon className="h-4 w-4 shrink-0 rounded-[4px]" />
              ) : (
                <AniListIcon className="h-4 w-4 shrink-0 rounded-[4px]" />
              )}
            </NavLink>
            <NavLink
              to="/settings"
              title="Settings"
              className="md:hidden rounded-lg border border-slate-800 hover:border-slate-700 bg-slate-900 p-1.5 text-slate-400 hover:text-sky-400 transition-colors tactile-press"
            >
              <Settings className="h-4 w-4" />
            </NavLink>
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              transition={SPRING_SNAPPY}
              onClick={() => setConfirmLogout(true)}
              title="Sign out"
              className="hidden md:inline-flex rounded-lg border border-slate-800 hover:border-rose-500/40 bg-slate-900 p-1.5 text-slate-400 hover:text-rose-300 transition-colors cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
            </motion.button>
          </div>
        </header>

        <motion.main
          key={location.pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={SPRING_SOFT}
          className="flex-1 p-3 sm:p-6 pb-24 md:pb-8 max-w-7xl w-full mx-auto min-w-0"
        >
          {children}
        </motion.main>
      </div>

      {/* Spring-Animated Mobile Discover Sheet */}
      <AnimatePresence>
        {mobileDiscoverOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={EASE_FADE}
            className="md:hidden fixed inset-0 z-30 bg-slate-950/65 backdrop-blur-xs"
            onClick={() => setMobileDiscoverOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 26, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 22, scale: 0.97 }}
              transition={SPRING_SHEET}
              className="fixed bottom-20 left-3 right-3 rounded-xl border border-slate-800 bg-slate-900/95 p-4 shadow-2xl space-y-3"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-300">
                  Discover
                </span>
                <button
                  type="button"
                  onClick={() => setMobileDiscoverOpen(false)}
                  aria-label="Close discover menu"
                  className="rounded-lg p-1 text-slate-400 hover:text-slate-100 tactile-press"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <NavLink
                  to="/search"
                  className={({ isActive }) =>
                    `col-span-2 flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-medium transition-colors tactile-press ${
                      isActive
                        ? 'border-sky-500/40 bg-sky-500/15 text-sky-400'
                        : 'border-slate-800 bg-slate-950/60 text-slate-200 hover:border-slate-700'
                    }`
                  }
                >
                  <Search className="h-4 w-4 shrink-0" />
                  <span>Search anime &amp; manga</span>
                </NavLink>
                {[
                  { to: '/popular', label: 'Popular', icon: Flame },
                  { to: '/calendar', label: 'Calendar', icon: Calendar },
                  { to: '/new-releases', label: 'New releases', icon: Radio },
                  { to: '/news', label: 'News', icon: Newspaper },
                ].map(({ to, label, icon: Icon }) => (
                  <NavLink
                    key={to}
                    to={to}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 rounded-lg border px-3 py-2.5 text-xs font-medium transition-colors tactile-press ${
                        isActive
                          ? 'border-sky-500/40 bg-sky-500/15 text-sky-400'
                          : 'border-slate-800 bg-slate-950/60 text-slate-200 hover:border-slate-700'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{label}</span>
                  </NavLink>
                ))}
              </div>

              <a
                href={APK_DOWNLOAD_URL}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 py-2.5 text-xs font-medium text-emerald-400 tactile-press"
              >
                <Download className="h-4 w-4" />
                Download Android APK
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Bottom Tab Bar with spring indicator */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-16 border-t border-slate-800/80 bg-slate-900/95 backdrop-blur-lg grid grid-cols-5 px-1"
      >
        {[
          { to: '/home', label: 'Home', icon: Home },
          { to: '/anime', label: 'Anime', icon: Tv },
          { to: '/manga', label: 'Manga', icon: BookOpen },
        ].map(({ to, label, icon: Icon }) => {
          const isActive = location.pathname.startsWith(to);
          return (
            <NavLink
              key={to}
              to={to}
              className={`relative flex flex-col items-center justify-center gap-1 text-[10px] min-[360px]:text-[11px] font-medium transition-colors tactile-press ${
                isActive ? 'text-sky-400' : 'text-slate-400'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="mobile-tab-indicator"
                  transition={SPRING_TACTILE}
                  className="absolute top-0 left-4 right-4 h-[2px] rounded-b-full bg-sky-400"
                />
              )}
              <Icon className="h-5 w-5" />
              <span>{label}</span>
            </NavLink>
          );
        })}

        <button
          type="button"
          onClick={() => setMobileDiscoverOpen((prev) => !prev)}
          className={`relative flex flex-col items-center justify-center gap-1 text-[10px] min-[360px]:text-[11px] font-medium transition-colors cursor-pointer tactile-press ${
            mobileDiscoverOpen || isDiscoverRoute ? 'text-sky-400' : 'text-slate-400'
          }`}
        >
          {(mobileDiscoverOpen || isDiscoverRoute) && (
            <motion.span
              layoutId="mobile-tab-indicator"
              transition={SPRING_TACTILE}
              className="absolute top-0 left-4 right-4 h-[2px] rounded-b-full bg-sky-400"
            />
          )}
          <Compass className="h-5 w-5" />
          <span>Discover</span>
        </button>

        <NavLink
          to="/profile"
          className={({ isActive }) =>
            `relative flex flex-col items-center justify-center gap-1 text-[10px] min-[360px]:text-[11px] font-medium transition-colors tactile-press ${
              isActive ? 'text-sky-400' : 'text-slate-400'
            }`
          }
        >
          {location.pathname.startsWith('/profile') && (
            <motion.span
              layoutId="mobile-tab-indicator"
              transition={SPRING_TACTILE}
              className="absolute top-0 left-4 right-4 h-[2px] rounded-b-full bg-sky-400"
            />
          )}
          <User className="h-5 w-5" />
          <span>Profile</span>
        </NavLink>
      </nav>

      <CommandSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />

      {/* Sign Out Confirmation Modal */}
      <SpringModal
        open={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        className="max-w-sm"
        ariaLabel="Sign out confirmation"
      >
        <div className="rounded-xl bg-slate-900 border border-slate-700/80 p-5 shadow-2xl space-y-4">
          <div className="flex items-start gap-3">
            <LogOut className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-base font-semibold text-slate-100">
                Sign out of MiruSync?
              </h2>
              <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                Sign back in anytime with {session?.provider === 'mal' ? 'MyAnimeList' : 'AniList'}.
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setConfirmLogout(false)}
              className="rounded-lg border border-slate-700 hover:bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-300 cursor-pointer tactile-press"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirmLogout(false);
                void logoutWeb();
              }}
              className="rounded-lg bg-rose-500 hover:bg-rose-400 px-3.5 py-2 text-xs font-semibold text-slate-950 cursor-pointer tactile-press"
            >
              Sign out
            </button>
          </div>
        </div>
      </SpringModal>
    </div>
  );
}
