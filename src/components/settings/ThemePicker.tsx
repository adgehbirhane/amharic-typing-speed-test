'use client';

import React from 'react';
import { Check, MonitorSmartphone } from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';
import { THEMES, type ThemeChoice } from '@/lib/themes';
import { useT } from '@/hooks/useT';

/** Every theme as a small preview of the typing screen, plus "follow my device". */
export function ThemePicker() {
  const { choice, setTheme } = useTheme();
  const pick = (id: ThemeChoice) => setTheme(id);
  const { t: tr, locale } = useT();
  return (
    <div className="py-3">
      <div className="mb-2 flex items-center justify-between gap-3">
        <span id="theme-label" className="text-text">
          {tr('settings.theme')}
        </span>
        <button
          type="button"
          role="radio"
          aria-checked={choice === 'system'}
          onClick={() => pick('system')}
          className={`config-button flex items-center gap-1.5 text-sm ${choice === 'system' ? 'active' : ''}`}
        >
          <MonitorSmartphone size={15} /> {tr('settings.followDevice')}
        </button>
      </div>
      <div role="radiogroup" aria-labelledby="theme-label" className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
        {THEMES.map((t) => {
          const selected = choice === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={`${t.label} (${t.english})`}
              onClick={() => pick(t.id)}
              className={`group relative overflow-hidden rounded-xl border-2 p-2.5 text-left transition-[border-color,transform] hover:-translate-y-0.5 ${selected ? 'border-main' : 'border-transparent'}`}
              style={{ backgroundColor: t.colors.bg }}
            >
              <span className="amharic-text block truncate text-base leading-tight" style={{ color: t.colors.text }}>
                ሰላ<span style={{ color: t.colors.untyped }}>ም ነው</span>
              </span>
              <span className="mt-2 flex items-center gap-1" aria-hidden="true">
                <span className="h-1.5 w-6 rounded-full" style={{ backgroundColor: t.colors.main }} />
                <span className="h-1.5 w-3 rounded-full" style={{ backgroundColor: t.colors.sub }} />
                <span className="h-1.5 w-3 rounded-full" style={{ backgroundColor: t.colors.error }} />
              </span>
              <span className="mt-1.5 block truncate text-xs" style={{ color: t.colors.sub }}>
                {locale === 'en' ? t.english : t.label}
              </span>
              {selected && (
                <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full" style={{ backgroundColor: t.colors.main, color: t.colors.bg }}>
                  <Check size={13} strokeWidth={3} />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
