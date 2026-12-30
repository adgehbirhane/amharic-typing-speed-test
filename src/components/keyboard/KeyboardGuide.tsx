'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { Icon } from '@/components/icons/Icon';
import { Switch } from '@/components/ui/Switch';
import { useAmharicKeyboard } from '@/hooks/useAmharicKeyboard';
import { useOptions } from '@/hooks/useOptions';
import { GUIDE_ROWS, keysFor } from '@/lib/input/amharicKeyboard';
import { setOptions } from '@/lib/options';

const FORMS: { offset: number; key: string; name: string }[] = [
  { offset: 0, key: 'e', name: 'ግዕዝ' },
  { offset: 1, key: 'u', name: 'ካዕብ' },
  { offset: 2, key: 'i', name: 'ሣልስ' },
  { offset: 3, key: 'a', name: 'ራብዕ' },
  { offset: 4, key: 'ie', name: 'ኃምስ' },
  { offset: 5, key: '—', name: 'ሳድስ' },
  { offset: 6, key: 'o', name: 'ሳብዕ' },
  { offset: 7, key: 'wa', name: 'ዘመድ' },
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
  const options = useOptions();
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8 sm:px-8">
      <div className="text-center">
        <h1 className="icon-trigger inline-flex items-center gap-2 text-2xl font-semibold text-main">
          <Icon name="keyboard" size={28} motion="enter hover" /> አማርኛን በማንኛውም ኪቦርድ ይጻፉ
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-sub">
          የአማርኛ ኪቦርድ መጫን አያስፈልግም። የላቲን ፊደላትን ይጫኑ፤ ድረ-ገጹ ወደ ፊደል ይቀይራቸዋል። መጀመሪያ ተነባቢውን፣ ከዚያ አናባቢውን ይጫኑ።
        </p>
      </div>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl bg-sub-alt/40 p-5">
          <h2 className="mb-2 font-semibold text-main">ይሞክሩት</h2>
          <TryBox enabled={options.builtInKeyboard} />
          <p className="mt-3 text-sm text-sub">
            ለምሳሌ <kbd className="kbd">s</kbd> → ስ፣ <kbd className="kbd">s</kbd> <kbd className="kbd">e</kbd> → ሰ፣{' '}
            <kbd className="kbd">s</kbd> <kbd className="kbd">a</kbd> → ሳ። ሁለት ፊደላት እንዳይጣመሩ <kbd className="kbd">&apos;</kbd> ይጠቀሙ (s&apos;h → ስህ)።
          </p>
        </div>
        <div className="rounded-xl bg-sub-alt/40 p-5">
          <h2 className="mb-1 font-semibold text-main">ቅንብሮች</h2>
          <Switch
            label="የተሰራ የአማርኛ ኪቦርድ"
            description="የራስዎ የአማርኛ ኪቦርድ (Keyman፣ Google) ካለዎት ማብራቱ ችግር የለውም፤ ጽሑፉን አይነካውም።"
            checked={options.builtInKeyboard}
            onChange={(v) => setOptions({ builtInKeyboard: v })}
          />
          <Switch
            label="የቀጣዩን ፊደል ቁልፎች አሳይ"
            description="በፈተናው ጊዜ ከጽሑፉ ስር የሚጫኑትን ቁልፎች ያሳያል።"
            checked={options.keyHints}
            onChange={(v) => setOptions({ keyHints: v })}
          />
          <p className="mt-2 text-xs text-sub">በስልክ ላይ የስልክዎን የአማርኛ ኪቦርድ መጠቀም ይመረጣል።</p>
        </div>
      </section>

      <section className="rounded-xl bg-sub-alt/40 p-5">
        <h2 className="mb-1 font-semibold text-main">አናባቢዎች</h2>
        <p className="mb-3 text-sm text-sub">ከተነባቢው በኋላ የሚጫነው ቁልፍ የፊደሉን ዘር ይወስናል። ለብቻቸው ሲጻፉ: a → አ፣ u → ኡ፣ i → ኢ፣ ie → ኤ፣ e → እ፣ o → ኦ።</p>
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
              <div className="mt-1 text-[11px] text-sub">{f.name}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl bg-sub-alt/40 p-5">
        <h2 className="mb-3 font-semibold text-main">ሙሉ የፊደል ገበታ</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-separate border-spacing-1 text-center" data-testid="keyboard-table">
            <thead>
              <tr className="text-xs text-sub">
                <th className="px-2 text-left font-normal">ቁልፍ</th>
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
          ቋ፣ ኳ፣ ጓ፣ ኋ: <kbd className="kbd">q</kbd> <kbd className="kbd">wa</kbd>። ሥርዓተ ነጥብ: <kbd className="kbd">::</kbd> → ።፣{' '}
          <kbd className="kbd">,</kbd> → ፣፣ <kbd className="kbd">;</kbd> → ፤
        </p>
      </section>

      <p className="text-center">
        <Link href="/" className="btn-primary">
          ፈተና ይጀምሩ
        </Link>
      </p>
    </div>
  );
}
