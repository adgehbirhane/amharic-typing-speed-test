import { getSupabase, supabaseConfigured, VAPID_PUBLIC_KEY } from '@/lib/supabase/config';

export interface ReminderPrefs {
  /** Hour of the day (0–23) in the person's own time zone. */
  hour: number;
  timezone: string;
}

/**
 * Where push subscriptions are kept so a server can send the daily reminder.
 * Reminders need a server; this is the seam for it.
 */
export interface ReminderProvider {
  readonly available: boolean;
  save(subscription: PushSubscriptionJSON, prefs: ReminderPrefs): Promise<void>;
  remove(endpoint: string): Promise<void>;
}

export const noReminderProvider: ReminderProvider = {
  available: false,
  async save() {
    throw new Error('Reminders are not set up on this site yet.');
  },
  async remove() {},
};

/** Supabase: subscriptions go through two database functions (see supabase/schema.sql). */
export const supabaseReminderProvider: ReminderProvider = {
  get available() {
    return supabaseConfigured() && Boolean(VAPID_PUBLIC_KEY);
  },
  async save(subscription, prefs) {
    const db = await getSupabase();
    if (!db) throw new Error('Reminders are not set up on this site yet.');
    const { error } = await db.rpc('save_push_subscription', {
      p_endpoint: subscription.endpoint,
      p_p256dh: subscription.keys?.p256dh ?? '',
      p_auth: subscription.keys?.auth ?? '',
      p_hour: prefs.hour,
      p_timezone: prefs.timezone,
    });
    if (error) throw new Error(error.message);
  },
  async remove(endpoint) {
    const db = await getSupabase();
    if (!db) return;
    await db.rpc('delete_push_subscription', { p_endpoint: endpoint });
  },
};

export function reminderProvider(): ReminderProvider {
  return supabaseReminderProvider.available ? supabaseReminderProvider : noReminderProvider;
}
