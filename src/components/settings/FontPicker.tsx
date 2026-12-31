'use client';

import React from 'react';
import { LATIN_FONTS, setOptions, TYPING_FONTS, type LatinFont, type TypingFont } from '@/lib/options';
import { useOptions } from '@/hooks/useOptions';
import { useT } from '@/hooks/useT';

const ETHIOPIC: Record<TypingFont, { label: string; family: string }> = {
  abyssinica: { label: 'አቢሲኒካ', family: 'var(--font-amharic)' },
  noto: { label: 'ኖቶ ሳንስ', family: 'var(--font-ethiopic)' },
  'noto-serif': { label: 'ኖቶ ሰሪፍ', family: "'Noto Serif Ethiopic'" },
  menbere: { label: 'መንበረ', family: "'Menbere'" },
};

const LATIN: Record<LatinFont, { label: string; family: string | null }> = {
  match: { label: 'ከአማርኛው ጋር', family: null },
  jetbrains: { label: 'JetBrains Mono', family: "'JetBrains Mono'" },
  'roboto-mono': { label: 'Roboto Mono', family: "'Roboto Mono'" },
  'plex-mono': { label: 'IBM Plex Mono', family: "'IBM Plex Mono'" },
  system: { label: 'የመሣሪያው', family: 'ui-sans-serif, system-ui, sans-serif' },
};

function Card({ selected, onClick, label, sample, family }: { selected: boolean; onClick: () => void; label: string; sample: string; family: string }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-label={label}
      onClick={onClick}
      className={`rounded-xl border-2 bg-sub-alt/40 px-3 py-2.5 text-left transition-colors hover:bg-sub-alt/70 ${selected ? 'border-main' : 'border-transparent'}`}
    >
      <span className="block truncate text-xl leading-snug text-text" style={{ fontFamily: family }}>
        {sample}
      </span>
      <span className="mt-1 block truncate text-xs text-sub">{label}</span>
    </button>
  );
}

/** The typing fonts, each shown in its own letters. */
export function FontPicker() {
  const options = useOptions();
  const ethiopic = ETHIOPIC[options.typingFont].family;
  const { t } = useT();
  const latinLabel = (id: LatinFont) => (id === 'match' ? t('settings.latinMatch') : id === 'system' ? t('settings.latinSystem') : LATIN[id].label);
  return (
    <>
      <div className="py-3">
        <p id="ethiopic-font" className="mb-2 text-text">
          {t('settings.ethiopicFont')}
        </p>
        <div role="radiogroup" aria-labelledby="ethiopic-font" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {TYPING_FONTS.map((id) => (
            <Card key={id} selected={options.typingFont === id} onClick={() => setOptions({ typingFont: id })} label={ETHIOPIC[id].label} sample="ሰላም ነው" family={ETHIOPIC[id].family} />
          ))}
        </div>
      </div>
      <div className="py-3">
        <p id="latin-font" className="mb-0.5 text-text">
          {t('settings.latinFont')}
        </p>
        <p className="mb-2 text-xs text-sub">{t('settings.latinFontHint')}</p>
        <div role="radiogroup" aria-labelledby="latin-font" className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {LATIN_FONTS.map((id) => (
            <Card
              key={id}
              selected={options.latinFont === id}
              onClick={() => setOptions({ latinFont: id })}
              label={latinLabel(id)}
              sample="Typing"
              family={LATIN[id].family ? `${LATIN[id].family}, ${ethiopic}` : ethiopic}
            />
          ))}
        </div>
      </div>
    </>
  );
}
