import { useEffect, useState } from 'react';
import { Browser } from '@capacitor/browser';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Download } from 'lucide-react';
import { AniListIcon, MalIcon, MiruSyncLogo } from '../components/BrandIcons';
import { API_BASE, startMobileOAuth } from '../lib/mobileAuth';
import { openUpdateModal, useUpdateState } from '../lib/updateStore';
import { EASE_FADE, SPRING_SHEET, SPRING_SNAPPY, SPRING_SOFT } from '../lib/springs';

const SCENES = [
  { title: 'Frieren', gifUrl: `${API_BASE}/scenes/frieren.gif`, durationMs: 2200 },
  { title: 'One Piece', gifUrl: `${API_BASE}/scenes/onepiece.gif`, durationMs: 4600 },
  { title: 'Vinland Saga', gifUrl: `${API_BASE}/scenes/vinland.gif`, durationMs: 1400 },
  { title: 'Attack on Titan', gifUrl: `${API_BASE}/scenes/aot.gif`, durationMs: 5500 },
  { title: 'Jujutsu Kaisen', gifUrl: `${API_BASE}/scenes/jjk.gif`, durationMs: 7260 },
  { title: 'Demon Slayer', gifUrl: `${API_BASE}/scenes/demonslayer.gif`, durationMs: 3200 },
  { title: 'My Hero Academia', gifUrl: `${API_BASE}/scenes/mha.gif`, durationMs: 1800 },
  { title: 'Fullmetal Alchemist', gifUrl: `${API_BASE}/scenes/fmab.gif`, durationMs: 2500 },
  { title: 'Black Clover', gifUrl: `${API_BASE}/scenes/asta-swordofthewizardking.gif`, durationMs: 4010 },
  { title: 'Dandadan', gifUrl: `${API_BASE}/scenes/dandadan.gif`, durationMs: 5600 },
  { title: 'Deku', gifUrl: `${API_BASE}/scenes/deku-mha.gif`, durationMs: 1560 },
  { title: 'Dr. Stone', gifUrl: `${API_BASE}/scenes/dr-stone-tsukasa.gif`, durationMs: 3810 },
  { title: 'Gurren Lagann', gifUrl: `${API_BASE}/scenes/gurren-lagann-simon.gif`, durationMs: 1900 },
  { title: 'Haikyu!!', gifUrl: `${API_BASE}/scenes/haikyuu-anime.gif`, durationMs: 2000 },
  { title: 'Kimi ni Todoke', gifUrl: `${API_BASE}/scenes/hold-close-comfurt-anime.gif`, durationMs: 1760 },
  { title: 'KonoSuba', gifUrl: `${API_BASE}/scenes/megumin-thumbs-up.gif`, durationMs: 3000 },
  { title: 'Naruto & Sasuke', gifUrl: `${API_BASE}/scenes/naruto-sasuke.gif`, durationMs: 1600 },
  { title: 'Solo Leveling', gifUrl: `${API_BASE}/scenes/solo-leveling-statue-smile-solo-leveling.gif`, durationMs: 3100 },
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

export function MobileWelcomePage() {
  const [queue, setQueue] = useState<number[]>(() => buildShuffledQueue(SCENES.length));
  const [prevIdx, setPrevIdx] = useState<number | null>(null);
  const [playCount, setPlayCount] = useState(0);
  const [loaded, setLoaded] = useState(true);
  const [connecting, setConnecting] = useState<'mal' | 'anilist' | null>(null);
  const { updateInfo } = useUpdateState();

  const sceneIdx = queue[0] ?? 0;
  const nextIdx = queue[1] ?? 0;

  useEffect(() => {
    const preload = new Image();
    preload.src = SCENES[nextIdx].gifUrl;
  }, [nextIdx]);

  useEffect(() => {
    if (!loaded) return;
    const duration = SCENES[sceneIdx]?.durationMs ?? 3000;
    const timer = setTimeout(() => {
      setPrevIdx(sceneIdx);
      setLoaded(false);
      setQueue((prev) => {
        const rest = prev.slice(1);
        return rest.length >= 2
          ? rest
          : [...rest, ...buildShuffledQueue(SCENES.length, rest[0] ?? sceneIdx)];
      });
      setPlayCount((c) => c + 1);
    }, duration);
    return () => clearTimeout(timer);
  }, [loaded, sceneIdx, playCount]);

  useEffect(() => {
    const sub = Browser.addListener('browserFinished', () => {
      setConnecting(null);
    });
    return () => {
      void sub.then((h) => h.remove());
    };
  }, []);

  useEffect(() => {
    if (!connecting) return;
    const timer = setTimeout(() => setConnecting(null), 12000);
    return () => clearTimeout(timer);
  }, [connecting]);

  function handleLogin(provider: 'mal' | 'anilist') {
    setConnecting(provider);
    void startMobileOAuth(provider).catch(() => setConnecting(null));
  }

  return (
    <main className="surface-grain relative min-h-screen overflow-hidden bg-slate-950 text-slate-50 flex flex-col justify-between p-6 pt-[max(env(safe-area-inset-top),1.5rem)] pb-[max(env(safe-area-inset-bottom),1.5rem)]">
      {/* Full-Screen Crisp Anime Scene Background */}
      <div className="fixed inset-0 z-0 overflow-hidden bg-slate-950" aria-hidden="true">
        {prevIdx !== null && (
          <img
            src={SCENES[prevIdx].gifUrl}
            alt=""
            className="absolute inset-0 h-full w-full object-cover object-center"
            style={{ imageRendering: 'auto' }}
          />
        )}
        <img
          key={`${SCENES[sceneIdx].gifUrl}-${playCount}`}
          src={SCENES[sceneIdx].gifUrl}
          alt={SCENES[sceneIdx].title}
          onLoad={() => setLoaded(true)}
          className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ease-in-out ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ imageRendering: 'auto' }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, oklch(0.115 0.012 255 / 0.52) 0%, oklch(0.115 0.012 255 / 0.35) 38%, oklch(0.115 0.012 255 / 0.92) 78%, oklch(0.115 0.012 255 / 0.98) 100%)',
          }}
        />
      </div>

      {/* Top Bar */}
      <div className="relative z-10 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <MiruSyncLogo className="h-8 w-8 shrink-0" />
            <span className="font-display text-lg font-bold tracking-tight text-white">
              Miru<span className="text-sky-400">Sync</span>
            </span>
          </div>

          <AnimatePresence mode="wait">
            <motion.span
              key={SCENES[sceneIdx].title}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={EASE_FADE}
              className="font-mono text-[11px] text-slate-200/85"
            >
              {SCENES[sceneIdx].title}
            </motion.span>
          </AnimatePresence>
        </div>

        {updateInfo && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            transition={SPRING_SNAPPY}
            onClick={openUpdateModal}
            className="w-full rounded-xl border border-sky-400/40 bg-slate-900/85 backdrop-blur-md px-3.5 py-2 flex items-center justify-between gap-2 text-xs text-sky-300 shadow-lg cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5 font-medium truncate">
              <Download className="h-3.5 w-3.5 shrink-0" />
              Update v{updateInfo.version} available
            </span>
            <span className="font-semibold underline shrink-0">Tap to update</span>
          </motion.button>
        )}
      </div>

      {/* Bottom Editorial Sign-In Block */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={SPRING_SOFT}
        className="relative z-10 w-full max-w-sm mx-auto space-y-5 pt-16"
      >
        <div className="space-y-2">
          <h1 className="font-display text-3xl font-bold tracking-tight leading-[1.08] text-white">
            Your anime &amp; manga log, synced live.
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Sign in with MyAnimeList or AniList to track episodes, chapters, and airing alerts.
          </p>
        </div>

        <div className="space-y-2.5 pt-1">
          <motion.button
            type="button"
            disabled={connecting !== null}
            whileTap={{ scale: 0.97 }}
            transition={SPRING_SNAPPY}
            onClick={() => handleLogin('mal')}
            className="w-full flex items-center justify-between rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-70 text-slate-950 font-semibold px-4 py-3 text-sm transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-2.5">
              <MalIcon className="h-5 w-5 rounded" />
              Continue with MyAnimeList
            </span>
            <ArrowRight className="h-4 w-4" />
          </motion.button>

          <motion.button
            type="button"
            disabled={connecting !== null}
            whileTap={{ scale: 0.97 }}
            transition={SPRING_SNAPPY}
            onClick={() => handleLogin('anilist')}
            className="w-full flex items-center justify-between rounded-xl border border-white/20 bg-slate-950/60 backdrop-blur-md disabled:opacity-70 text-white font-semibold px-4 py-3 text-sm transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-2.5">
              <AniListIcon className="h-5 w-5 rounded" />
              Continue with AniList
            </span>
            <ArrowRight className="h-4 w-4 text-slate-300" />
          </motion.button>
        </div>
      </motion.div>

      {/* Spring Connecting Overlay */}
      <AnimatePresence>
        {connecting && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={EASE_FADE}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-slate-950/88 backdrop-blur-xl p-6 text-slate-100"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={SPRING_SHEET}
              className="flex flex-col items-center gap-4"
            >
              <div className="relative flex items-center justify-center">
                <div className="h-20 w-20 rounded-full border-2 border-slate-700 border-t-sky-400 animate-spin" />
                <MiruSyncLogo className="h-10 w-10 absolute" />
              </div>
              <div className="text-sm font-medium text-white">
                Connecting to {connecting === 'mal' ? 'MyAnimeList' : 'AniList'}
              </div>
              <button
                type="button"
                onClick={() => setConnecting(null)}
                className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-300 cursor-pointer tactile-press"
              >
                Cancel
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
