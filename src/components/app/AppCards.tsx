'use client';

import React, { useEffect, useState } from 'react';
import { Download, Share } from 'lucide-react';
import { Icon } from '@/components/icons/Icon';
import { useInstallPrompt } from '@/hooks/useInstallPrompt';
import { useOnline } from '@/hooks/useOnline';
import { useStoredValue } from '@/hooks/useStoredValue';
import { reminderProvider } from '@/lib/reminders/provider';
import { DEFAULT_REMINDER, disableReminder, enableReminder, getReminderSetting, remindersSupported } from '@/lib/reminders/reminders';
import { defineText, useText } from '@/hooks/useText';

const TEXT = defineText(
  {
    installTitle: 'እንደ መተግበሪያ ይጫኑት',
    iosA: 'በSafari ውስጥ',
    iosB: 'ን ይጫኑ፣ ከዚያ “Add to Home Screen” ይምረጡ። ያለ ኢንተርኔትም ይሰራል።',
    installText: 'ከመነሻ ማያ ገጽዎ በአንድ ንክኪ ይክፈቱት። ያለ ኢንተርኔትም ይሰራል፣ ቦታም አይይዝም።',
    install: 'ጫን',
    onAt: (h: string) => `በየቀኑ ${h} ላይ እናስታውስዎታለን።`,
    denied: 'ማሳወቂያ አልተፈቀደም። በአሳሽዎ የጣቢያ ቅንብር ውስጥ ማሳወቂያን ይፍቀዱ፣ ከዚያ እንደገና ይሞክሩ።',
    failed: 'ማስታወሻውን ማብራት አልተቻለም። ትንሽ ቆይተው ይሞክሩ።',
    offDone: 'ማስታወሻው ጠፍቷል።',
    title: 'ዕለታዊ ማስታወሻ',
    onState: (h: string) => `በርቷል · ${h}`,
    offState: 'ጠፍቷል',
    text: 'በመረጡት ሰዓት በቀን አንድ ጊዜ ብቻ ስለ ዕለታዊ ፈተናው እናስታውስዎታለን። በፈለጉ ጊዜ ማጥፋት ይችላሉ።',
    hour: 'ሰዓት',
    changing: 'እየተቀየረ…',
    change: 'ሰዓቱን ቀይር',
    turningOff: 'እየጠፋ…',
    off: 'አጥፋ',
    turningOn: 'እየበራ…',
    on: 'አብራ',
    offline: 'ከኢንተርኔት ጋር ሲገናኙ ማስታወሻውን መቀየር ይችላሉ።',
    blocked: 'ለዚህ ጣቢያ ማሳወቂያ ታግዷል። በአሳሽዎ የጣቢያ ቅንብር ውስጥ ይፍቀዱት።',
  },
  {
    installTitle: 'Install it as an app',
    iosA: 'In Safari, tap',
    iosB: ', then choose “Add to Home Screen”. It works offline too.',
    installText: 'Open it from your home screen in one tap. It works offline and takes almost no space.',
    install: 'Install',
    onAt: (h: string) => `We'll remind you every day at ${h}.`,
    denied: 'Notifications are not allowed. Allow them in your browser\'s site settings, then try again.',
    failed: 'Could not turn on the reminder. Try again in a little while.',
    offDone: 'The reminder is off.',
    title: 'Daily reminder',
    onState: (h: string) => `On · ${h}`,
    offState: 'Off',
    text: 'Once a day, at the hour you pick, we remind you about the daily challenge. Turn it off any time.',
    hour: 'Time',
    changing: 'Changing…',
    change: 'Change time',
    turningOff: 'Turning off…',
    off: 'Turn off',
    turningOn: 'Turning on…',
    on: 'Turn on',
    offline: 'You can change the reminder when you are online.',
    blocked: 'Notifications are blocked for this site. Allow them in your browser\'s site settings.',
  },
);


const HOURS = Array.from({ length: 24 }, (_, h) => h);

function hourLabel(h: number): string {
  return new Date(2026, 0, 1, h).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

/** "Install the app": a home-screen icon that opens the site like an app and works offline. */
export function InstallAppCard() {
  const T = useText(TEXT);
  const { state, install } = useInstallPrompt();
  if (state === 'unsupported' || state === 'installed') return null;
  return (
    <section className="flex flex-col gap-3 panel sm:flex-row sm:items-center sm:p-5" data-testid="install-card">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-main/15 text-main">
        <Icon name="keyboard" size={26} motion="enter" />
      </span>
      <div className="flex-1">
        <h2 className="font-semibold text-main">{T.installTitle}</h2>
        {state === 'ios' ? (
          <p className="text-sm text-sub">
            {T.iosA} <Share size={14} className="inline align-[-2px]" aria-label="Share" />{T.iosB}
          </p>
        ) : (
          <p className="text-sm text-sub">{T.installText}</p>
        )}
      </div>
      {state === 'available' && (
        <button type="button" onClick={install} className="btn-primary shrink-0">
          <Download size={16} /> {T.install}
        </button>
      )}
    </section>
  );
}

/** A daily reminder at a chosen hour. Shown only once the site's reminder service is set up. */
export function ReminderCard() {
  const T = useText(TEXT);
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
        ? { text: T.onAt(hourLabel(hour)), tone: 'ok' }
        : result === 'denied'
          ? { text: T.denied, tone: 'error' }
          : { text: T.failed, tone: 'error' },
    );
  };

  const turnOff = async () => {
    setBusy('off');
    setMessage(null);
    await disableReminder();
    setBusy(null);
    setMessage({ text: T.offDone, tone: 'ok' });
  };

  const disabled = busy !== null || !online;

  return (
    <section className="panel" data-testid="reminder-card">
      <div className="mb-1 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-semibold text-main">
          <Icon name="calendar" size={18} motion="enter" /> {T.title}
        </h2>
        <span
          className={`rounded-full px-2 py-0.5 text-xs ${setting.enabled ? 'bg-main/15 text-main' : 'bg-sub-alt text-sub'}`}
          data-testid="reminder-state"
        >
          {setting.enabled ? T.onState(hourLabel(setting.hour)) : T.offState}
        </span>
      </div>
      <p className="text-sm text-sub">{T.text}</p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm text-text">
          {T.hour}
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
              {busy === 'on' ? T.changing : T.change}
            </button>
            <button type="button" onClick={turnOff} className="btn-secondary" disabled={disabled}>
              {busy === 'off' ? T.turningOff : T.off}
            </button>
          </>
        ) : (
          <button type="button" onClick={turnOn} className="btn-primary" disabled={disabled}>
            {busy === 'on' ? T.turningOn : T.on}
          </button>
        )}
      </div>
      <p className={`mt-2 min-h-5 text-sm ${message?.tone === 'error' ? 'text-error' : 'text-text'}`} aria-live="polite" data-testid="reminder-message">
        {!online
          ? T.offline
          : message
            ? message.text
            : blocked && !setting.enabled
              ? T.blocked
              : ''}
      </p>
    </section>
  );
}
