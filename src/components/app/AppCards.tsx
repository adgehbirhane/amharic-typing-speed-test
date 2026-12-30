'use client';

import React, { useEffect, useState } from 'react';
import { Download, Share } from 'lucide-react';
import { Icon } from '@/components/icons/Icon';
import { useInstallPrompt } from '@/hooks/useInstallPrompt';
import { useOnline } from '@/hooks/useOnline';
import { useStoredValue } from '@/hooks/useStoredValue';
import { reminderProvider } from '@/lib/reminders/provider';
import { DEFAULT_REMINDER, disableReminder, enableReminder, getReminderSetting, remindersSupported } from '@/lib/reminders/reminders';

const HOURS = Array.from({ length: 24 }, (_, h) => h);

function hourLabel(h: number): string {
  return new Date(2026, 0, 1, h).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

/** "Install the app": a home-screen icon that opens the site like an app and works offline. */
export function InstallAppCard() {
  const { state, install } = useInstallPrompt();
  if (state === 'unsupported' || state === 'installed') return null;
  return (
    <section className="flex flex-col gap-3 rounded-xl bg-sub-alt/40 p-4 sm:flex-row sm:items-center sm:p-5" data-testid="install-card">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-main/15 text-main">
        <Icon name="keyboard" size={26} motion="enter" />
      </span>
      <div className="flex-1">
        <h2 className="font-semibold text-main">እንደ መተግበሪያ ይጫኑት</h2>
        {state === 'ios' ? (
          <p className="text-sm text-sub">
            በSafari ውስጥ <Share size={14} className="inline align-[-2px]" aria-label="Share" /> ን ይጫኑ፣ ከዚያ &ldquo;Add to Home Screen&rdquo; ይምረጡ። ያለ ኢንተርኔትም ይሰራል።
          </p>
        ) : (
          <p className="text-sm text-sub">ከመነሻ ማያ ገጽዎ በአንድ ንክኪ ይክፈቱት። ያለ ኢንተርኔትም ይሰራል፣ ቦታም አይይዝም።</p>
        )}
      </div>
      {state === 'available' && (
        <button type="button" onClick={install} className="btn-primary shrink-0">
          <Download size={16} /> ጫን
        </button>
      )}
    </section>
  );
}

/** A daily reminder at a chosen hour. Shown only once the site's reminder service is set up. */
export function ReminderCard() {
  const setting = useStoredValue(getReminderSetting, DEFAULT_REMINDER);
  const [available, setAvailable] = useState(false);
  const [hour, setHour] = useState(DEFAULT_REMINDER.hour);
  const [message, setMessage] = useState<{ text: string; tone: 'ok' | 'error' } | null>(null);
  const [busy, setBusy] = useState<'on' | 'off' | null>(null);
  const [blocked, setBlocked] = useState(false);
  const online = useOnline();

  useEffect(() => {
    setAvailable(reminderProvider().available && remindersSupported());
    setBlocked(typeof Notification !== 'undefined' && Notification.permission === 'denied');
  }, []);
  useEffect(() => {
    setHour(setting.hour);
  }, [setting.hour]);

  if (!available) return null;

  const turnOn = async () => {
    setBusy('on');
    setMessage(null);
    const result = await enableReminder(hour);
    setBusy(null);
    if (result === 'denied') setBlocked(true);
    setMessage(
      result === 'on'
        ? { text: `በየቀኑ ${hourLabel(hour)} ላይ እናስታውስዎታለን።`, tone: 'ok' }
        : result === 'denied'
          ? { text: 'ማሳወቂያ አልተፈቀደም። በአሳሽዎ የጣቢያ ቅንብር ውስጥ ማሳወቂያን ይፍቀዱ፣ ከዚያ እንደገና ይሞክሩ።', tone: 'error' }
          : { text: 'ማስታወሻውን ማብራት አልተቻለም። ትንሽ ቆይተው ይሞክሩ።', tone: 'error' },
    );
  };

  const turnOff = async () => {
    setBusy('off');
    setMessage(null);
    await disableReminder();
    setBusy(null);
    setMessage({ text: 'ማስታወሻው ጠፍቷል።', tone: 'ok' });
  };

  const disabled = busy !== null || !online;

  return (
    <section className="rounded-xl bg-sub-alt/40 p-4 sm:p-5" data-testid="reminder-card">
      <div className="mb-1 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-semibold text-main">
          <Icon name="calendar" size={18} motion="enter" /> ዕለታዊ ማስታወሻ
        </h2>
        <span
          className={`rounded-full px-2 py-0.5 text-xs ${setting.enabled ? 'bg-main/15 text-main' : 'bg-sub-alt text-sub'}`}
          data-testid="reminder-state"
        >
          {setting.enabled ? `በርቷል · ${hourLabel(setting.hour)}` : 'ጠፍቷል'}
        </span>
      </div>
      <p className="text-sm text-sub">በመረጡት ሰዓት በቀን አንድ ጊዜ ብቻ ስለ ዕለታዊ ፈተናው እናስታውስዎታለን። በፈለጉ ጊዜ ማጥፋት ይችላሉ።</p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm text-text">
          ሰዓት
          <select
            value={hour}
            onChange={(e) => setHour(Number(e.target.value))}
            className="rounded-lg border border-sub-alt bg-bg px-2 py-1.5 text-text"
            disabled={disabled}
          >
            {HOURS.map((h) => (
              <option key={h} value={h}>
                {hourLabel(h)}
              </option>
            ))}
          </select>
        </label>
        {setting.enabled ? (
          <>
            <button type="button" onClick={turnOn} className="btn-secondary" disabled={disabled || hour === setting.hour}>
              {busy === 'on' ? 'እየተቀየረ…' : 'ሰዓቱን ቀይር'}
            </button>
            <button type="button" onClick={turnOff} className="btn-secondary" disabled={disabled}>
              {busy === 'off' ? 'እየጠፋ…' : 'አጥፋ'}
            </button>
          </>
        ) : (
          <button type="button" onClick={turnOn} className="btn-primary" disabled={disabled}>
            {busy === 'on' ? 'እየበራ…' : 'አብራ'}
          </button>
        )}
      </div>
      <p className={`mt-2 min-h-5 text-sm ${message?.tone === 'error' ? 'text-error' : 'text-text'}`} aria-live="polite" data-testid="reminder-message">
        {!online
          ? 'ከኢንተርኔት ጋር ሲገናኙ ማስታወሻውን መቀየር ይችላሉ።'
          : message
            ? message.text
            : blocked && !setting.enabled
              ? 'ለዚህ ጣቢያ ማሳወቂያ ታግዷል። በአሳሽዎ የጣቢያ ቅንብር ውስጥ ይፍቀዱት።'
              : ''}
      </p>
    </section>
  );
}
