'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { OptionGroup } from '@/components/ui/OptionGroup';
import { Switch } from '@/components/ui/Switch';
import { FixedTextTest, type FinishOutcome } from './FixedTextTest';
import type { FinishDetails } from '@/hooks/useTypingSession';
import { customPassage, DEFAULT_CUSTOM, getCustomText, MAX_CUSTOM_CHARS, saveCustomText, type CustomTextSetting } from '@/lib/customText';
import { recordPractice } from '@/lib/progress';
import { addHistory } from '@/lib/storage';
import type { Language, TypingResult } from '@/lib/typing/types';
import { defineText, useText } from '@/hooks/useText';

const TEXT = defineText(
  {
    change: 'ጽሑፉን ቀይር',
    kind: 'የራስዎ ጽሑፍ',
    label: 'ጽሑፍ',
    count: (w: number, n: number, max: number) => `${w} ቃላት · ${n}/${max} ፊደላት`,
    sample: 'ምሳሌ ጽሑፍ ይጠቀሙ',
    shuffle: 'ቃላቱን አደባልቅ',
    shuffleHint: 'ቃላቱን በዘፈቀደ ቅደም ተከተል ይተይቡ።',
    repeat: 'ስንት ጊዜ',
    start: 'መተየብ ጀምር',
  },
  {
    change: 'Change the text',
    kind: 'Your own text',
    label: 'Text',
    count: (w: number, n: number, max: number) => `${w} words · ${n}/${max} characters`,
    sample: 'Use a sample text',
    shuffle: 'Shuffle the words',
    shuffleHint: 'Type the words in a random order.',
    repeat: 'How many times',
    start: 'Start typing',
  },
);


/** Amharic when most letters are Ethiopic, so speed is counted the Amharic way. */
export function detectLanguage(text: string): Language {
  const letters = [...text].filter((c) => /\p{L}/u.test(c));
  if (letters.length === 0) return 'amharic';
  const ethiopic = letters.filter((c) => /\p{Script=Ethiopic}/u.test(c)).length;
  return ethiopic / letters.length >= 0.5 ? 'amharic' : 'english';
}

const SAMPLE = 'ኢትዮጵያ ውብ ሀገር ናት። ተራሮቿ፣ ወንዞቿ እና ሕዝቦቿ ልዩ ውበት አላቸው።';

/** Type any text: paste an article, your own notes or a passage you must learn. */
export function CustomTextPage() {
  const T = useText(TEXT);
  const [setting, setSetting] = useState<CustomTextSetting>(DEFAULT_CUSTOM);
  const [typing, setTyping] = useState<{ text: string; language: Language; round: number } | null>(null);

  useEffect(() => setSetting(getCustomText()), []);

  const update = (patch: Partial<CustomTextSetting>) => {
    const next = { ...setting, ...patch };
    setSetting(next);
    saveCustomText(next);
  };

  const start = (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = customPassage(setting);
    if (!text) return;
    setTyping((t) => ({ text, language: detectLanguage(text), round: (t?.round ?? 0) + 1 }));
  };

  const onFinish = useCallback(
    (result: TypingResult, details: FinishDetails): FinishOutcome => {
      const language = typing?.language ?? 'amharic';
      const notice = recordPractice(result.elapsedMs / 1000, { language, ...details });
      if (result.correctChars > 0) {
        addHistory({
          mode: 'custom',
          language,
          wpm: Math.round(result.wpm),
          rawWpm: Math.round(result.rawWpm),
          cpm: Math.round(result.cpm),
          accuracy: Math.round(result.accuracy * 10) / 10,
          consistency: Math.round(result.consistency),
          elapsedMs: result.elapsedMs,
        });
      }
      return {
        previousBest: null,
        notice,
        actions: (
          <button type="button" className="btn-secondary" onClick={() => setTyping(null)}>
            {T.change}
          </button>
        ),
      };
    },
    [typing?.language, T],
  );

  const length = setting.text.length;
  const words = setting.text.trim() ? setting.text.trim().split(/\s+/).length : 0;

  return (
    <div className="page page-gutter">
      <PageHeader
        icon="keyboard"
        titleKey="page.custom"
        subtitleKey="page.customSub"
        actions={
          typing && (
            <button type="button" className="btn-secondary" onClick={() => setTyping(null)}>
              {T.change}
            </button>
          )
        }
      />

      {typing ? (
        <FixedTextTest
          createText={() => typing.text}
          configKey={`custom-${typing.round}`}
          language={typing.language}
          kindLabel={T.kind}
          onFinish={onFinish}
          allowNext={false}
        />
      ) : (
        <form onSubmit={start} className="panel space-y-4">
          <label htmlFor="custom-text" className="block font-semibold text-text">
            {T.label}
          </label>
          <textarea
            id="custom-text"
            value={setting.text}
            onChange={(e) => update({ text: e.target.value.slice(0, MAX_CUSTOM_CHARS) })}
            rows={7}
            placeholder={SAMPLE}
            className="amharic-text w-full resize-y rounded-xl border border-sub-alt bg-bg px-4 py-3 text-lg leading-relaxed text-text outline-none focus:border-main"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-sub">
            <span>
              {T.count(words, length, MAX_CUSTOM_CHARS)}
            </span>
            {!setting.text && (
              <button type="button" className="config-button text-xs" onClick={() => update({ text: SAMPLE })}>
                {T.sample}
              </button>
            )}
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <Switch label={T.shuffle} description={T.shuffleHint} checked={setting.shuffle} onChange={(shuffle) => update({ shuffle })} />
            <div className="flex items-center justify-between gap-4 py-2">
              <span className="text-text">{T.repeat}</span>
              <OptionGroup label="Repeat" options={[1, 2, 3] as const} value={setting.repeat} onChange={(repeat) => update({ repeat })} format={(n) => `${n}×`} />
            </div>
          </div>
          <button type="submit" className="btn-primary" disabled={!setting.text.trim()}>
            {T.start}
          </button>
        </form>
      )}
    </div>
  );
}
