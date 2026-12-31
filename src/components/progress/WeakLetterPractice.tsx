'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { FixedTextTest, type FinishOutcome } from '@/components/typing/FixedTextTest';
import { OptionGroup } from '@/components/ui/OptionGroup';
import { recordPractice } from '@/lib/progress';
import { addHistory, getCharStats, personalBest, weakestChars, type WeakChar } from '@/lib/storage';
import { LANGUAGE_LABELS } from '@/lib/typing/labels';
import { practiceText } from '@/lib/typing/practice';
import type { FinishDetails } from '@/hooks/useTypingSession';
import type { Language, TypingResult } from '@/lib/typing/types';
import { PageHeader } from '@/components/layout/PageHeader';
import { defineText, useText } from '@/hooks/useText';

const TEXT = defineText(
  {
    title: 'የደካማ ፊደላት ልምምድ',
    subtitle: 'ብዙ ጊዜ የሚሳሳቱባቸውን ፊደላት የያዙ ቃላት። ከእያንዳንዱ ዙር በኋላ ዝርዝሩ ይዘምናል።',
    empty: 'ደካማ ፊደላትዎን ለማወቅ ገና በቂ መረጃ የለም። ጥቂት ፈተናዎችን ይውሰዱ፤ ከዚያ እዚህ ይመለሱ።',
    meanwhile: 'እስከዚያው ድረስ የተለመዱ ቃላትን መለማመድ ይችላሉ።',
    take: 'ፈተና ውሰድ',
  },
  {
    title: 'Weak letter practice',
    subtitle: 'Words with the letters you miss most. The list updates after every round.',
    empty: 'There is not enough data yet to find your weak letters. Take a few tests, then come back.',
    meanwhile: 'Meanwhile you can practise common words.',
    take: 'Take a test',
  },
);


const LANGUAGES: Language[] = ['amharic', 'english'];

export function WeakLetterPractice() {
  const T = useText(TEXT);
  const [language, setLanguage] = useState<Language>('amharic');
  const [weak, setWeak] = useState<WeakChar[] | null>(null);
  const [round, setRound] = useState(0);

  useEffect(() => {
    setWeak(weakestChars(getCharStats(language), 6));
  }, [language, round]);

  // Read the weak letters fresh each time a text is made, so "next" uses the latest results.
  const createText = useCallback(
    () => practiceText(language, weakestChars(getCharStats(language), 6).map((w) => w.char)),
    [language],
  );

  const onFinish = useCallback(
    (result: TypingResult, details: FinishDetails): FinishOutcome => {
      const kind = { mode: 'practice' as const, language, length: undefined };
      const previousBest = personalBest(kind);
      const notice = recordPractice(result.elapsedMs / 1000, { language, ...details });
      if (result.correctChars > 0) {
        addHistory({ ...kind, wpm: Math.round(result.wpm), accuracy: Math.round(result.accuracy), elapsedMs: result.elapsedMs });
      }
      // Refresh the letters shown; the next text uses them too.
      setRound((r) => r + 1);
      return { previousBest, notice };
    },
    [language],
  );

  if (weak === null) return null;

  return (
    <div className="page page-gutter">
      <PageHeader
        icon="target"
        title={T.title}
        subtitle={T.subtitle}
        actions={<div className="rounded-xl bg-sub-alt/50 px-1 py-0.5"><OptionGroup label="Language" options={LANGUAGES} value={language} onChange={setLanguage} format={(l) => LANGUAGE_LABELS[l]} /></div>}
      />
      <div className="mb-6">
      </div>

      {weak.length === 0 ? (
        <div className="mx-auto max-w-lg panel text-center">
          <p className="text-text">{T.empty}</p>
          <p className="mt-2 text-sm text-sub">{T.meanwhile}</p>
          <Link href="/" className="btn-primary mt-4">
            {T.take}
          </Link>
        </div>
      ) : (
        <div className="mb-8 flex flex-wrap justify-center gap-2" aria-label="Letters in this practice">
          {weak.map((w) => (
            <span key={w.char} className="rounded-lg bg-sub-alt/60 px-3 py-1 text-center" title={`${w.mistakes} / ${w.attempts}`}>
              <span className="amharic-text text-2xl text-main">{w.char}</span>
              <span className="ml-2 text-xs text-error">{Math.round(w.errorRate * 100)}%</span>
            </span>
          ))}
        </div>
      )}

      <FixedTextTest
        createText={createText}
        configKey={`practice-${language}`}
        language={language}
        kindLabel={`${T.title} · ${LANGUAGE_LABELS[language]}`}
        onFinish={onFinish}
      />
    </div>
  );
}
