import { useEffect, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
import { motion } from 'motion/react';
import { Bell, Info, LogOut, Moon, Palette, ShieldAlert, Sun, Trash2 } from 'lucide-react';
import {
  db,
  useAuthStore,
  useLocalPrefsStore,
  useSettingsSync,
  type AccentColor,
  type UserSettings,
} from '@mirusync/core';
import { MobileLayout } from '../layouts/MobileLayout';
import {
  SpringSegmentedControl,
  TactileSwitch,
} from '../components/motion/TactilePrimitives';
import { API_BASE, saveMobileSession } from '../lib/mobileAuth';
import { requestMobileNotificationPermissions } from '../lib/mobileSyncWidgets';
import {
  updateAppearancePrefs,
  useAppearancePrefs,
  type RadiusStyle,
  type TextScale,
} from '../lib/appearancePrefs';
import { SPRING_SNAPPY, SPRING_TACTILE } from '../lib/springs';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

const ACCENTS: { key: AccentColor; label: string; dot: string }[] = [
  { key: 'sky', label: 'Sky', dot: 'bg-sky-400' },
  { key: 'indigo', label: 'Indigo', dot: 'bg-indigo-400' },
  { key: 'emerald', label: 'Emerald', dot: 'bg-emerald-400' },
  { key: 'rose', label: 'Rose', dot: 'bg-rose-400' },
  { key: 'amber', label: 'Amber', dot: 'bg-amber-400' },
];

export function MobileSettingsPage() {
  const session = useAuthStore((s) => s.session);
  const setSession = useAuthStore((s) => s.setSession);
  const { settings, updateSettings } = useSettingsSync(
    SUPABASE_URL,
    SUPABASE_ANON_KEY,
    API_BASE
  );

  const shortTitles = useLocalPrefsStore((s) => s.shortTitles);
  const setShortTitles = useLocalPrefsStore((s) => s.setShortTitles);
  const appearance = useAppearancePrefs();

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [appVersion, setAppVersion] = useState(
    (import.meta.env.VITE_APP_VERSION as string | undefined) || '1.2.41'
  );

  useEffect(() => {
    let active = true;
    CapApp.getInfo()
      .then((info) => {
        if (active && info?.version) setAppVersion(info.version.replace(/^v/i, ''));
      })
      .catch(() => {});
    fetch(`${API_BASE}/api/app-version?t=${Date.now()}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { version?: string } | null) => {
        if (active && data?.version) {
          setAppVersion(data.version.replace(/^v/i, ''));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  function handleSignOut() {
    saveMobileSession(null);
    setSession(null);
  }

  async function handleDeleteCloudData() {
    if (!session?.supabaseJwt) return;
    const res = await fetch(`${API_BASE}/api/account-delete`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${session.supabaseJwt}` },
    });
    if (res.ok) {
      await db.listCache.clear();
      await db.pendingEdits.clear();
      saveMobileSession(null);
      setSession(null);
    }
  }

  const effectiveTheme: 'dark' | 'light' =
    settings.theme === 'light' ? 'light' : 'dark';

  return (
    <MobileLayout title="Settings" showBack hideBottomNav>
      <div className="space-y-4">
        {/* Theme & Accent */}
        <section className="tactile-card rounded-xl p-4 space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            <Palette className="h-3.5 w-3.5 text-sky-400" />
            Appearance
          </div>

          <SpringSegmentedControl<'dark' | 'light'>
            layoutId="mobile-settings-theme"
            value={effectiveTheme}
            onChange={(next) => void updateSettings({ theme: next })}
            className="w-full grid grid-cols-2"
            buttonClassName="py-2 text-xs w-full"
            options={[
              {
                key: 'dark',
                label: (
                  <>
                    <Moon className="h-3.5 w-3.5" /> Dark
                  </>
                ),
              },
              {
                key: 'light',
                label: (
                  <>
                    <Sun className="h-3.5 w-3.5" /> Light
                  </>
                ),
              },
            ]}
          />

          <div className="space-y-2">
            <div className="text-xs text-slate-400 font-medium">Accent color</div>
            <div className="flex flex-wrap gap-2">
              {ACCENTS.map((a) => {
                const active = settings.accent_color === a.key;
                return (
                  <motion.button
                    key={a.key}
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    transition={SPRING_SNAPPY}
                    onClick={() => void updateSettings({ accent_color: a.key })}
                    className={`relative inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs cursor-pointer transition-colors ${
                      active
                        ? 'border-sky-500/40 text-slate-100 font-semibold'
                        : 'border-slate-800 bg-slate-950/60 text-slate-400'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="mobile-settings-accent"
                        transition={SPRING_TACTILE}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-lg bg-sky-500/15 border border-sky-500/40"
                      />
                    )}
                    <span className={`relative z-10 h-2.5 w-2.5 rounded-full ${a.dot}`} />
                    <span className="relative z-10">{a.label}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <div className="text-xs text-slate-400 font-medium">Corner style</div>
            <SpringSegmentedControl<RadiusStyle>
              layoutId="mobile-settings-radius"
              value={appearance.radiusStyle}
              onChange={(next) => updateAppearancePrefs({ radiusStyle: next })}
              className="w-full grid grid-cols-2"
              buttonClassName="py-1.5 text-xs w-full"
              options={[
                { key: 'rounded', label: 'Soft rounded' },
                { key: 'sharp', label: 'Sleek crisp' },
              ]}
            />
          </div>

          <div className="space-y-2">
            <div className="text-xs text-slate-400 font-medium">Text size</div>
            <SpringSegmentedControl<TextScale>
              layoutId="mobile-settings-text"
              value={appearance.textScale}
              onChange={(next) => updateAppearancePrefs({ textScale: next })}
              className="w-full grid grid-cols-3"
              buttonClassName="py-1.5 text-xs w-full"
              options={[
                { key: 'compact', label: 'Compact' },
                { key: 'normal', label: 'Normal' },
                { key: 'large', label: 'Large' },
              ]}
            />
          </div>
        </section>

        {/* Display & List */}
        <section className="tactile-card rounded-xl p-4 space-y-3.5">
          <div className="text-xs font-semibold text-slate-200">Titles &amp; list</div>

          <div className="space-y-1.5">
            <label className="text-xs text-slate-400 font-medium">Title language</label>
            <select
              value={settings.title_language}
              onChange={(e) =>
                void updateSettings({
                  title_language: e.target.value as UserSettings['title_language'],
                })
              }
              className="tactile-well w-full rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none"
            >
              <option value="romaji">Romaji</option>
              <option value="english">English</option>
              <option value="native">Native (Japanese)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-slate-400 font-medium">Default tracker layout</label>
            <select
              value={settings.list_layout}
              onChange={(e) =>
                void updateSettings({
                  list_layout: e.target.value as UserSettings['list_layout'],
                })
              }
              className="tactile-well w-full rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none"
            >
              <option value="grid">Poster grid</option>
              <option value="list">Detailed list</option>
              <option value="compact">Compact rows</option>
            </select>
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <span className="text-xs text-slate-200">Shorten long titles</span>
            <TactileSwitch
              checked={shortTitles}
              onChange={setShortTitles}
              label="Shorten long titles"
            />
          </div>
        </section>

        {/* Notifications & Content */}
        <section className="tactile-card rounded-xl p-4 space-y-3.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            <Bell className="h-3.5 w-3.5 text-sky-400" />
            Notifications &amp; content
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-slate-200">Airing notifications</span>
            <TactileSwitch
              checked={settings.notifications_enabled}
              onChange={(enabled) => {
                if (enabled) {
                  void requestMobileNotificationPermissions();
                }
                void updateSettings({ notifications_enabled: enabled });
              }}
              label="Airing notifications"
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-slate-200">Spoiler blur</span>
            <TactileSwitch
              checked={settings.spoiler_blur}
              onChange={(checked) => void updateSettings({ spoiler_blur: checked })}
              label="Spoiler blur"
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-slate-200">Show adult (18+)</span>
            <TactileSwitch
              checked={settings.show_adult}
              onChange={(checked) => void updateSettings({ show_adult: checked })}
              label="Show adult 18+ content"
            />
          </div>
        </section>

        {/* Sign Out */}
        <section className="tactile-card rounded-xl p-4">
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            transition={SPRING_SNAPPY}
            onClick={handleSignOut}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-950/60 py-2.5 text-xs font-semibold text-slate-200 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5 text-rose-400" />
            Sign out
          </motion.button>
        </section>

        {/* Danger Zone */}
        <section className="rounded-xl border border-rose-500/25 bg-rose-500/5 p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-rose-300">
            <ShieldAlert className="h-3.5 w-3.5" />
            Account data
          </div>

          {!confirmDelete ? (
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              transition={SPRING_SNAPPY}
              onClick={() => setConfirmDelete(true)}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 py-2.5 text-xs font-semibold text-rose-300 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete cloud data
            </motion.button>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-rose-200">
                Permanently erase MiruSync cloud preferences and local cache? (Your MAL/AniList account stays intact.)
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="flex-1 rounded-lg border border-slate-700 bg-slate-900 py-2 text-xs text-slate-200 cursor-pointer tactile-press"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => void handleDeleteCloudData()}
                  className="flex-1 rounded-lg bg-rose-500 py-2 text-xs font-semibold text-slate-950 cursor-pointer tactile-press"
                >
                  Confirm delete
                </button>
              </div>
            </div>
          )}
        </section>

        {/* About */}
        <section className="tactile-card rounded-xl p-4 flex items-center justify-between text-xs text-slate-400">
          <span className="inline-flex items-center gap-2">
            <Info className="h-3.5 w-3.5 text-sky-400" />
            MiruSync Android
            <span className="rounded-full border border-slate-700 bg-slate-950 px-2 py-0.5 text-[10px] font-mono text-slate-300">
              v{appVersion}
            </span>
          </span>
          <span className="font-mono">AniList + MyAnimeList</span>
        </section>
      </div>
    </MobileLayout>
  );
}
