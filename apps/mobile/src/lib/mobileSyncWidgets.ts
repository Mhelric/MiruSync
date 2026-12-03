import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Preferences } from '@capacitor/preferences';
import { PushNotifications } from '@capacitor/push-notifications';
import { formatMediaTitle, type AppNotification, type ListEntry } from '@mirusync/core';

export const EPISODE_CHANNEL_ID = 'mirusync_episodes';
const NOTIFIED_IDS_KEY = 'mirusync_notified_ids_v1';

interface WidgetItem {
  title: string;
  episode: number;
  time: string;
}

function isInQuietHours(
  epochMs: number,
  quietHours: { start: string; end: string } | null
): boolean {
  if (!quietHours) return false;
  const [sh, sm] = quietHours.start.split(':').map(Number);
  const [eh, em] = quietHours.end.split(':').map(Number);
  if (Number.isNaN(sh) || Number.isNaN(eh)) return false;

  const dt = new Date(epochMs);
  const mins = dt.getHours() * 60 + dt.getMinutes();
  const startMins = sh * 60 + (sm || 0);
  const endMins = eh * 60 + (em || 0);

  if (startMins <= endMins) {
    return mins >= startMins && mins <= endMins;
  }
  return mins >= startMins || mins <= endMins;
}

async function ensureLocalChannelAndPermission(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return false;
  let perm = await LocalNotifications.checkPermissions();
  if (perm.display === 'prompt' || perm.display === 'prompt-with-rationale') {
    perm = await LocalNotifications.requestPermissions();
  }
  if (perm.display !== 'granted') return false;

  try {
    await LocalNotifications.createChannel({
      id: EPISODE_CHANNEL_ID,
      name: 'Episode & Release Alerts',
      description: 'Notifications when followed anime or manga release new episodes or chapters',
      importance: 4,
      visibility: 1,
      lights: true,
      vibration: true,
    });
  } catch {
    // Android < 8.0 does not require channels
  }
  return true;
}

export async function requestMobileNotificationPermissions(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return false;
  const localOk = await ensureLocalChannelAndPermission().catch(() => false);
  try {
    const pushPerm = await PushNotifications.checkPermissions();
    if (pushPerm.receive === 'prompt' || pushPerm.receive === 'prompt-with-rationale') {
      await PushNotifications.requestPermissions();
    }
  } catch {
    // Ignore if FCM unavailable
  }
  return localOk;
}

export async function notifyUnreadServerAlerts(
  items: AppNotification[],
  notificationsEnabled: boolean,
  quietHours: { start: string; end: string } | null
): Promise<void> {
  if (!notificationsEnabled || items.length === 0) return;
  if (isInQuietHours(Date.now(), quietHours)) return;

  try {
    const ok = await ensureLocalChannelAndPermission();
    if (!ok) return;

    let seen: string[] = [];
    try {
      const raw = localStorage.getItem(NOTIFIED_IDS_KEY);
      if (raw) seen = JSON.parse(raw) as string[];
    } catch {
      seen = [];
    }
    const seenSet = new Set(seen);

    const freshUnread = items.filter((n) => !n.read && !seenSet.has(n.id)).slice(0, 5);
    if (freshUnread.length === 0) return;

    const baseId = Math.floor(Date.now() % 100_000) + 20_000;
    await LocalNotifications.schedule({
      notifications: freshUnread.map((n, idx) => ({
        id: baseId + idx,
        title: n.title,
        body: n.body,
        channelId: EPISODE_CHANNEL_ID,
        schedule: { at: new Date(Date.now() + 800 * (idx + 1)), allowWhileIdle: true },
        extra: n.media_id
          ? { mediaId: n.media_id, mediaType: n.type === 'chapter' ? 'MANGA' : 'ANIME' }
          : undefined,
      })),
    });

    const updated = [...seen, ...freshUnread.map((n) => n.id)].slice(-200);
    localStorage.setItem(NOTIFIED_IDS_KEY, JSON.stringify(updated));
  } catch {
    // Ignore when running outside Capacitor native runtime
  }
}

export async function syncAiringNotificationsAndWidget(
  animeList: ListEntry[],
  notificationsEnabled: boolean,
  quietHours: { start: string; end: string } | null,
  titleLang: 'romaji' | 'english' | 'native' = 'romaji'
): Promise<void> {
  const nowSec = Math.floor(Date.now() / 1000);
  const endOfTodaySec = nowSec + 24 * 3600;

  const upcoming = animeList
    .filter(
      (e) =>
        (e.status === 'CURRENT' || e.status === 'REPEATING' || e.status === 'PLANNING') &&
        e.media.nextAiring &&
        e.media.nextAiring.airingAt > nowSec
    )
    .sort((a, b) => a.media.nextAiring!.airingAt - b.media.nextAiring!.airingAt);

  const widgetItems: WidgetItem[] = upcoming
    .filter((e) => e.media.nextAiring!.airingAt <= endOfTodaySec)
    .slice(0, 4)
    .map((e) => ({
      title: formatMediaTitle(e.media, titleLang),
      episode: e.media.nextAiring!.episode,
      time: new Date(e.media.nextAiring!.airingAt * 1000).toLocaleTimeString([], {
        hour: 'numeric',
        minute: '2-digit',
      }),
    }));

  try {
    await Preferences.set({
      key: 'airing_today_widget',
      value: JSON.stringify(widgetItems),
    });
  } catch {
    // Ignore on web preview where Preferences plugin may be unavailable
  }

  if (!notificationsEnabled) return;

  try {
    const ok = await ensureLocalChannelAndPermission();
    if (!ok) return;

    const pending = await LocalNotifications.getPending();
    const airingIds = pending.notifications
      .filter((n) => n.id >= 10000 && n.id < 20000)
      .map((n) => ({ id: n.id }));
    if (airingIds.length > 0) {
      await LocalNotifications.cancel({ notifications: airingIds });
    }

    const toSchedule = upcoming
      .filter((e) => {
        const ms = e.media.nextAiring!.airingAt * 1000;
        return e.media.nextAiring!.airingAt <= nowSec + 7 * 86400 && !isInQuietHours(ms, quietHours);
      })
      .slice(0, 15)
      .map((e, idx) => ({
        id: 10000 + idx,
        title: `${formatMediaTitle(e.media, titleLang)} — Ep ${e.media.nextAiring!.episode}`,
        body: 'New episode is airing now!',
        channelId: EPISODE_CHANNEL_ID,
        schedule: {
          at: new Date(e.media.nextAiring!.airingAt * 1000),
          allowWhileIdle: true,
        },
        extra: { mediaId: e.media.id, mediaType: 'ANIME' },
      }));

    if (toSchedule.length > 0) {
      await LocalNotifications.schedule({ notifications: toSchedule });
    }
  } catch {
    // Ignore when running outside Capacitor native runtime
  }
}
