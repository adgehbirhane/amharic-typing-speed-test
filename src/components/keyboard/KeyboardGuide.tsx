'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { Switch } from '@/components/ui/Switch';
import { useAmharicKeyboard } from '@/hooks/useAmharicKeyboard';
import { useOptions } from '@/hooks/useOptions';
import { GUIDE_ROWS, keysFor } from '@/lib/input/amharicKeyboard';
import { setOptions } from '@/lib/options';
import { PageHeader } from '@/components/layout/PageHeader';
import { defineText, useText } from '@/hooks/useText';

const TEXT = defineText(
  {
    loc: 'am',
    stop: '።',
    title: 'አማርኛን በማንኛውም ኪቦርድ ይጻፉ',
    subtitle: 'የአማርኛ ኪቦርድ መጫን አያስፈልግም። የላቲን ፊደላትን ይጫኑ፤ ድረ-ገጹ ወደ ፊደል ይቀይራቸዋል። መጀመሪያ ተነባቢውን፣ ከዚያ አናባቢውን ይጫኑ።',
    try: 'ይሞክሩት',
    eg: 'ለምሳሌ',
    noJoin: 'ሁለት ፊደላት እንዳይጣመሩ',
    noJoin2: 'ይጠቀሙ',
    settings: 'ቅንብሮች',
    builtIn: 'የተሰራ የአማርኛ ኪቦርድ',
    builtInHint: 'የራስዎ የአማርኛ ኪቦርድ (Keyman፣ Google) ካለዎት ማብራቱ ችግር የለውም፤ ጽሑፉን አይነካውም።',
    hints: 'የቀጣዩን ፊደል ቁልፎች አሳይ',
    hintsHint: 'በፈተናው ጊዜ ከጽሑፉ ስር የሚጫኑትን ቁልፎች ያሳያል።',
    phone: 'በስልክ ላይ የስልክዎን የአማርኛ ኪቦርድ መጠቀም ይመረጣል።',
    vowels: 'አናባቢዎች',
    vowelsHint: 'ከተነባቢው በኋላ የሚጫነው ቁልፍ የፊደሉን ዘር ይወስናል። ለብቻቸው ሲጻፉ: a → አ፣ u → ኡ፣ i → ኢ፣ ie → ኤ፣ e → እ፣ o → ኦ።',
    chart: 'ሙሉ የፊደል ገበታ',
    key: 'ቁልፍ',
    punct: 'ሥርዓተ ነጥብ:',
    start: 'ፈተና ይጀምሩ',
  },
  {
    loc: 'en',
    stop: '.',
    title: 'Type Amharic on any keyboard',
    subtitle: 'No need to install an Amharic keyboard. Press Latin letters and the site turns them into fidel: first the consonant, then the vowel.',
    try: 'Try it',
    eg: 'For example',
    noJoin: 'To keep two letters from joining, use',
    noJoin2: '',
    settings: 'Settings',
    builtIn: 'Built-in Amharic keyboard',
    builtInHint: 'Leaving it on is fine if you have your own Amharic keyboard (Keyman, Google); it does not change that text.',
    hints: 'Show the keys for the next letter',
    hintsHint: 'Shows the keys to press under the passage during a test.',
    phone: 'On a phone, your phone\'s own Amharic keyboard works best.',
    vowels: 'Vowels',
    vowelsHint: 'The key after the consonant picks the form of the letter. On their own: a → አ, u → ኡ, i → ኢ, ie → ኤ, e → እ, o → ኦ.',
    chart: 'Full fidel chart',
    key: 'Key',
    punct: 'Punctuation:',
    start: 'Start a test',
  },
);


const FORMS: { offset: number; key: string; name: string; english: string }[] = [
  { offset: 0, key: 'e', name: 'ግዕዝ', english: '1st' },
  { offset: 1, key: 'u', name: 'ካዕብ', english: '2nd' },
  { offset: 2, key: 'i', name: 'ሣልስ', english: '3rd' },
  { offset: 3, key: 'a', name: 'ራብዕ', english: '4th' },
  { offset: 4, key: 'ie', name: 'ኃምስ', english: '5th' },
  { offset: 5, key: '—', name: 'ሳድስ', english: '6th' },
  { offset: 6, key: 'o', name: 'ሳብዕ', english: '7th' },
  { offset: 7, key: 'wa', name: 'ዘመድ', english: 'with wa' },
];

function TryBox({ enabled }: { enabled: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState('');
  useAmharicKeyboard(ref, { enabled, onValue: setValue });
  return (
    <input
      ref={ref}
      value={value}
      onChange={(e) => setValue(e.target.value)}
      placeholder="selam → ሰላም"
      lang="am"
      className="game-input w-full rounded-xl border-2 border-transparent bg-bg/60 px-4 py-3 text-center text-2xl text-text outline-none placeholder:text-sub/70 focus:border-main"
      autoCapitalize="off"
      autoComplete="off"
      autoCorrect="off"
      spellCheck={false}
      aria-label="Try the Amharic keyboard"
      data-testid="keyboard-try"
    />
  );
}

export function KeyboardGuide() {
  const T = useText(TEXT);
  const options = useOptions();
  return (
    <div className="page page-gutter space-y-6">
      <div>
        <PageHeader
          icon="keyboard"
          title={T.title}
          subtitle={T.subtitle}
        />
      </div>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="panel">
          <h2 className="mb-2 font-semibold text-main">{T.try}</h2>
          <TryBox enabled={options.builtInKeyboard} />
          <p className="mt-3 text-sm text-sub">
            {T.eg} <kbd className="kbd">s</kbd> → ስ፣ <kbd className="kbd">s</kbd> <kbd className="kbd">e</kbd> → ሰ፣{' '}
            <kbd className="kbd">s</kbd> <kbd className="kbd">a</kbd> → ሳ። {T.noJoin} <kbd className="kbd">&apos;</kbd>{T.noJoin2 && ` ${T.noJoin2}`} (s&apos;h → ስህ){T.stop}
          </p>
        </div>
        <div className="panel">
          <h2 className="mb-1 font-semibold text-main">{T.settings}</h2>
          <Switch
            label={T.builtIn}
            description={T.builtInHint}
            checked={options.builtInKeyboard}
            onChange={(v) => setOptions({ builtInKeyboard: v })}
          />
          <Switch
            label={T.hints}
            description={T.hintsHint}
            checked={options.keyHints}
            onChange={(v) => setOptions({ keyHints: v })}
          />
          <p className="mt-2 text-xs text-sub">{T.phone}</p>
        </div>
      </section>

      <section className="panel">
        <h2 className="mb-1 font-semibold text-main">{T.vowels}</h2>
        <p className="mb-3 text-sm text-sub">{T.vowelsHint}</p>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
          {FORMS.map((f) => (
            <div key={f.offset} className="rounded-lg bg-bg/50 p-2 text-center">
              <div className="text-2xl text-text">{String.fromCodePoint(0x1230 + f.offset)}</div>
              <div className="mt-1 text-sm">
                <kbd className="kbd">s</kbd>
                {f.key !== '—' && (
                  <>
                    {' '}
                    <kbd className="kbd">{f.key}</kbd>
                  </>
                )}
              </div>
              <div className="mt-1 text-[11px] text-sub">{T.loc === 'en' ? f.english : f.name}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2 className="mb-3 font-semibold text-main">{T.chart}</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-separate border-spacing-1 text-center" data-testid="keyboard-table">
            <thead>
              <tr className="text-xs text-sub">
                <th className="px-2 text-left font-normal">{T.key}</th>
                {FORMS.map((f) => (
                  <th key={f.offset} className="font-normal">
                    {f.key}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {GUIDE_ROWS.map(({ key, row }) => (
                <tr key={key}>
                  <td className="px-2 text-left">
                    <kbd className="kbd">{key}</kbd>
                  </td>
                  {FORMS.map((f) => {
                    const ch = String.fromCodePoint(row + f.offset);
                    const keys = keysFor(ch);
                    return (
                      <td key={f.offset} className="rounded-md bg-bg/40 py-1" title={keys ?? undefined}>
                        {keys ? <span className="text-lg text-text">{ch}</span> : <span className="text-sub/40">·</span>}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-sub">
          ቋ፣ ኳ፣ ጓ፣ ኋ: <kbd className="kbd">q</kbd> <kbd className="kbd">wa</kbd>{T.stop} {T.punct} <kbd className="kbd">::</kbd> → ።፣{' '}
          <kbd className="kbd">,</kbd> → ፣፣ <kbd className="kbd">;</kbd> → ፤
        </p>
      </section>

      <p className="text-center">
        <Link href="/" className="btn-primary">
          {T.start}
        </Link>
      </p>
    </div>
  );
}
