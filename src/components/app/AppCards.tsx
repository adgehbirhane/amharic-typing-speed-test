'use client';

import React, { useEffect, useState } from 'react';
import { Download, Share } from 'lucide-react';
import { Icon } from '@/components/icons/Icon';
import { useInstallPrompt } from '@/hooks/useInstallPrompt';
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
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setAvailable(reminderProvider().available && remindersSupported());
  }, []);
  useEffect(() => {
    setHour(setting.hour);
  }, [setting.hour]);

  if (!available) return null;

  const turnOn = async () => {
    setBusy(true);
    const result = await enableReminder(hour);
    setBusy(false);
    setMessage(
      result === 'on'
        ? `በየቀኑ ${hourLabel(hour)} ላይ እናስታውስዎታለን።`
        : result === 'denied'
          ? 'ማሳወቂያ አልተፈቀደም። በአሳሽዎ ቅንብር ውስጥ ሊፈቅዱት ይችላሉ።'
          : 'ማስታወሻውን ማብራት አልተቻለም። ትንሽ ቆይተው ይሞክሩ።',
    );
  };

  const turnOff = async () => {
    setBusy(true);
    await disableReminder();
    setBusy(false);
    setMessage('ማስታወሻው ጠፍቷል።');
  };

  return (
    <section className="rounded-xl bg-sub-alt/40 p-4 sm:p-5" data-testid="reminder-card">
      <h2 className="mb-1 flex items-center gap-2 font-semibold text-main">
        <Icon name="calendar" size={18} motion="enter" /> ዕለታዊ ማስታወሻ
      </h2>
      <p className="text-sm text-sub">በመረጡት ሰዓት በቀን አንድ ጊዜ ብቻ ስለ ዕለታዊ ፈተናው እናስታውስዎታለን። በፈለጉ ጊዜ ማጥፋት ይችላሉ።</p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm text-text">
          ሰዓት
          <select
            value={hour}
            onChange={(e) => setHour(Number(e.target.value))}
            className="rounded-lg bg-bg/60 px-2 py-1 text-text"
            disabled={busy}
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
            <button type="button" onClick={turnOn} className="btn-secondary" disabled={busy}>
              ሰዓቱን ቀይር
            </button>
            <button type="button" onClick={turnOff} className="btn-secondary" disabled={busy}>
              አጥፋ
            </button>
          </>
        ) : (
          <button type="button" onClick={turnOn} className="btn-primary" disabled={busy}>
            አብራ
          </button>
        )}
      </div>
      {message && (
        <p className="mt-2 text-sm text-text" aria-live="polite">
          {message}
        </p>
      )}
    </section>
  );
}
