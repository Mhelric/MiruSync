import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Download } from 'lucide-react';
import { AniListIcon, MalIcon, MiruSyncLogo } from '../components/BrandIcons';
import { EASE_FADE, SPRING_SHEET, SPRING_SNAPPY, SPRING_SOFT } from '../lib/springs';

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  invalid_state: 'Your login session expired or was invalid. Please try again.',
  missing_code: 'Authorization was cancelled or missing a code.',
  token_exchange_failed: 'Could not exchange OAuth token with the provider.',
  profile_fetch_failed: 'Signed in, but could not load your user profile.',
  profile_missing: 'Provider did not return a valid user profile.',
};

interface SceneSlide {
  id: string;
  title: string;
  gifUrl: string;
  durationMs: number;
}

const SCENES: SceneSlide[] = [
  { id: 'frieren', title: "Frieren: Beyond Journey's End", gifUrl: '/scenes/frieren.gif', durationMs: 2200 },
  { id: 'onepiece', title: 'One Piece', gifUrl: '/scenes/onepiece.gif', durationMs: 4600 },
  { id: 'vinland', title: 'Vinland Saga', gifUrl: '/scenes/vinland.gif', durationMs: 1400 },
  { id: 'aot', title: 'Attack on Titan', gifUrl: '/scenes/aot.gif', durationMs: 5500 },
  { id: 'jjk', title: 'Jujutsu Kaisen', gifUrl: '/scenes/jjk.gif', durationMs: 7260 },
  { id: 'demonslayer', title: 'Demon Slayer', gifUrl: '/scenes/demonslayer.gif', durationMs: 3200 },
  { id: 'mha', title: 'My Hero Academia', gifUrl: '/scenes/mha.gif', durationMs: 1800 },
  { id: 'fmab', title: 'Fullmetal Alchemist: Brotherhood', gifUrl: '/scenes/fmab.gif', durationMs: 2500 },
  { id: 'blackclover', title: 'Black Clover', gifUrl: '/scenes/asta-swordofthewizardking.gif', durationMs: 4010 },
  { id: 'dandadan', title: 'Dandadan', gifUrl: '/scenes/dandadan.gif', durationMs: 5600 },
  { id: 'deku', title: 'Deku', gifUrl: '/scenes/deku-mha.gif', durationMs: 1560 },
  { id: 'drstone', title: 'Dr. Stone', gifUrl: '/scenes/dr-stone-tsukasa.gif', durationMs: 3810 },
  { id: 'gurrenlagann', title: 'Gurren Lagann', gifUrl: '/scenes/gurren-lagann-simon.gif', durationMs: 1900 },
  { id: 'haikyuu', title: 'Haikyu!!', gifUrl: '/scenes/haikyuu-anime.gif', durationMs: 2000 },
  { id: 'kiminitodoke', title: 'Kimi ni Todoke', gifUrl: '/scenes/hold-close-comfurt-anime.gif', durationMs: 1760 },
  { id: 'konosuba', title: 'KonoSuba', gifUrl: '/scenes/megumin-thumbs-up.gif', durationMs: 3000 },
  { id: 'naruto', title: 'Naruto & Sasuke', gifUrl: '/scenes/naruto-sasuke.gif', durationMs: 1600 },
  { id: 'sololeveling', title: 'Solo Leveling', gifUrl: '/scenes/solo-leveling-statue-smile-solo-leveling.gif', durationMs: 3100 },
];

function buildShuffledQueue(length: number, excludeFirst?: number): number[] {
  const arr = Array.from({ length }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (excludeFirst !== undefined && arr.length > 1 && arr[0] === excludeFirst) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

const APK_DOWNLOAD_URL =
  'https://github.com/Mhelric/MiruSync/releases/latest/download/MiruSync.apk';

export function WelcomePage() {
  const [searchParams] = useSearchParams();
  const authError = searchParams.get('auth_error');

  const [queue, setQueue] = useState<number[]>(() => buildShuffledQueue(SCENES.length));
  const [prevIndex, setPrevIndex] = useState<number | null>(null);
  const [playCount, setPlayCount] = useState(0);
  const [loaded, setLoaded] = useState(true);
  const [apkVersion, setApkVersion] = useState('1.2.41');
  const [connectingProvider, setConnectingProvider] = useState<'mal' | 'anilist' | null>(null);

  useEffect(() => {
    fetch('/api/app-version')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { version?: string } | null) => {
        if (data?.version) setApkVersion(data.version.replace(/^v/i, ''));
      })
      .catch(() => {});
  }, []);

  const activeIndex = queue[0] ?? 0;
  const nextIndex = queue[1] ?? 0;

  useEffect(() => {
    const preload = new Image();
    preload.src = SCENES[nextIndex].gifUrl;

    const duration = SCENES[activeIndex]?.durationMs ?? 3000;
    const timer = setTimeout(() => {
      setPrevIndex(activeIndex);
      setLoaded(false);
      setQueue((prev) => {
        const rest = prev.slice(1);
        return rest.length >= 2 ? rest : [...rest, ...buildShuffledQueue(SCENES.length, rest[0] ?? activeIndex)];
      });
      setPlayCount((c) => c + 1);
    }, duration);
    return () => clearTimeout(timer);
  }, [activeIndex, nextIndex, playCount]);

  function handleOAuthConnect(provider: 'mal' | 'anilist') {
    setConnectingProvider(provider);
    setTimeout(() => {
      window.location.href =
        provider === 'mal' ? '/api/auth-mal-start' : '/api/auth-al-start';
    }, 420);
  }

  return (
    <main className="surface-grain relative h-[100dvh] min-h-[100svh] flex flex-col justify-between bg-slate-950 text-slate-50 px-5 pt-[max(env(safe-area-inset-top),1rem)] pb-[max(env(safe-area-inset-bottom),1rem)] sm:p-10 lg:p-14 overflow-y-auto overflow-x-hidden">
      {/* Rotating Anime Scene Backdrop */}
      <div className="absolute inset-0 z-0 overflow-hidden bg-slate-950">
        {prevIndex !== null && (
          <img
            src={SCENES[prevIndex].gifUrl}
            alt=""
            className="absolute inset-0 h-full w-full object-cover scale-105"
          />
        )}
        <img
          key={`${SCENES[activeIndex].gifUrl}-${playCount}`}
          src={SCENES[activeIndex].gifUrl}
          alt={SCENES[activeIndex].title}
          onLoad={() => setLoaded(true)}
          className={`absolute inset-0 h-full w-full object-cover scale-105 transition-opacity duration-700 ease-in-out ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
        {/* Editorial left-weighted scrim for strong contrast without dead centering */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(105deg, oklch(0.115 0.012 255 / 0.94) 0%, oklch(0.115 0.012 255 / 0.78) 44%, oklch(0.115 0.012 255 / 0.42) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to top, oklch(0.115 0.012 255 / 0.92) 0%, transparent 45%)',
          }}
        />
      </div>

      {/* Top Brand Mark */}
      <motion.header
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={SPRING_SOFT}
        className="relative z-10 flex items-center justify-between"
      >
        <div className="flex items-center gap-2.5">
          <MiruSyncLogo className="h-8 w-8" />
          <span className="font-display text-lg font-bold tracking-tight text-white">
            Miru<span className="text-sky-400">Sync</span>
          </span>
        </div>

        <a
          href={APK_DOWNLOAD_URL}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-slate-950/60 hover:bg-slate-900/80 backdrop-blur-sm px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors tactile-press"
        >
          <Download className="h-3.5 w-3.5 text-emerald-400" />
          <span>Android v{apkVersion}</span>
        </a>
      </motion.header>

      {/* Main Left-Aligned Editorial Block */}
      <div className="relative z-10 w-full max-w-md my-auto py-4 sm:py-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={SPRING_SOFT}
          className="space-y-4 sm:space-y-6"
        >
          <div className="space-y-2.5 sm:space-y-3">
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.06] text-white">
              Your anime &amp; manga log, synced live.
            </h1>
            <p className="text-sm sm:text-[15px] text-slate-300 leading-relaxed max-w-sm">
              Sign in with MyAnimeList or AniList. Track episodes, airing schedules, and chapters across desktop and Android.
            </p>
          </div>

          <AnimatePresence>
            {authError && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={SPRING_SNAPPY}
                className="rounded-lg border border-rose-500/40 bg-rose-950/75 backdrop-blur-sm px-3.5 py-2.5 text-xs text-rose-200"
              >
                {AUTH_ERROR_MESSAGES[authError] ?? `Sign-in failed (${authError}).`}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex flex-col gap-2.5 pt-1">
            <motion.button
              type="button"
              disabled={connectingProvider !== null}
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.975 }}
              transition={SPRING_SNAPPY}
              onClick={() => handleOAuthConnect('mal')}
              className="group w-full flex items-center justify-between rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold px-4 py-3 text-sm transition-colors cursor-pointer disabled:opacity-70"
            >
              <span className="inline-flex items-center gap-2.5">
                <MalIcon className="h-5 w-5" />
                Continue with MyAnimeList
              </span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </motion.button>

            <motion.button
              type="button"
              disabled={connectingProvider !== null}
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.975 }}
              transition={SPRING_SNAPPY}
              onClick={() => handleOAuthConnect('anilist')}
              className="group w-full flex items-center justify-between rounded-xl border border-white/18 bg-slate-950/55 hover:bg-slate-900/75 backdrop-blur-sm text-white font-semibold px-4 py-3 text-sm transition-colors cursor-pointer disabled:opacity-70"
            >
              <span className="inline-flex items-center gap-2.5">
                <AniListIcon className="h-5 w-5" />
                Continue with AniList
              </span>
              <ArrowRight className="h-4 w-4 text-slate-300 transition-transform group-hover:translate-x-0.5" />
            </motion.button>
          </div>
        </motion.div>
      </div>

      {/* Quiet Footer Showing Active Backdrop Title */}
      <footer className="relative z-10 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
        <AnimatePresence mode="wait">
          <motion.span
            key={SCENES[activeIndex].id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={EASE_FADE}
            className="font-mono text-[11px] text-slate-300/85"
          >
            {SCENES[activeIndex].title}
          </motion.span>
        </AnimatePresence>

        <div className="flex items-center gap-4">
          <a href="/privacy" className="hover:text-slate-200 transition-colors">
            Privacy
          </a>
          <span className="text-slate-600">·</span>
          <a
            href={APK_DOWNLOAD_URL}
            target="_blank"
            rel="noreferrer"
            className="hover:text-slate-200 transition-colors"
          >
            Download APK
          </a>
        </div>
      </footer>

      {/* Spring Connecting Overlay */}
      <AnimatePresence>
        {connectingProvider && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={EASE_FADE}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center backdrop-blur-xl bg-slate-950/88"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={SPRING_SHEET}
              className="flex flex-col items-center"
            >
              <div className="relative flex items-center justify-center">
                <div className="h-20 w-20 rounded-full border-2 border-slate-700 border-t-sky-400 animate-spin" />
                <MiruSyncLogo className="h-10 w-10 absolute" />
              </div>
              <p className="mt-5 font-display text-base font-semibold text-white">
                Connecting to {connectingProvider === 'mal' ? 'MyAnimeList' : 'AniList'}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Redirecting to authorization
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
