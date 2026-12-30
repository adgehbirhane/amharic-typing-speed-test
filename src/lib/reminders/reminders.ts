import { readStored, STORAGE_KEYS, writeStored } from '@/lib/storage';
import { VAPID_PUBLIC_KEY } from '@/lib/supabase/config';
import { reminderProvider, type ReminderProvider } from './provider';

export interface ReminderSetting {
  enabled: boolean;
  hour: number;
}

export const DEFAULT_REMINDER: ReminderSetting = { enabled: false, hour: 19 };

export function getReminderSetting(): ReminderSetting {
  const raw = readStored<Partial<ReminderSetting> | null>(STORAGE_KEYS.reminder, null);
  const hour = Number(raw?.hour);
  return { enabled: raw?.enabled === true, hour: Number.isInteger(hour) && hour >= 0 && hour <= 23 ? hour : DEFAULT_REMINDER.hour };
}

function urlBase64ToUint8Array(base64: string): Uint8Array {
  const padding = '='.repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

export function remindersSupported(): boolean {
  return typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
}

/** Turns the daily reminder on: asks for permission, subscribes and saves the time. */
export async function enableReminder(hour: number, provider: ReminderProvider = reminderProvider()): Promise<'on' | 'denied' | 'unavailable' | 'failed'> {
  if (!provider.available || !remindersSupported()) return 'unavailable';
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') return 'denied';
  try {
    const registration = await navigator.serviceWorker.ready;
    const subscription =
      (await registration.pushManager.getSubscription()) ??
      (await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY) as BufferSource }));
    await provider.save(subscription.toJSON(), { hour, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC' });
    writeStored(STORAGE_KEYS.reminder, { enabled: true, hour });
    return 'on';
  } catch {
    return 'failed';
  }
}

export async function disableReminder(provider: ReminderProvider = reminderProvider()): Promise<void> {
  const setting = getReminderSetting();
  writeStored(STORAGE_KEYS.reminder, { ...setting, enabled: false });
  if (!remindersSupported()) return;
  const registration = await navigator.serviceWorker.getRegistration();
  const subscription = await registration?.pushManager.getSubscription();
  if (subscription) {
    await provider.remove(subscription.endpoint).catch(() => {});
    await subscription.unsubscribe().catch(() => false);
  }
}
