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

const LANGUAGES: Language[] = ['amharic', 'english'];

export function WeakLetterPractice() {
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
    <div className="mx-auto w-full max-w-5xl px-4 pb-10 pt-4 sm:px-8 sm:pt-8">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-semibold text-main">የደካማ ፊደላት ልምምድ</h1>
        <p className="mt-2 text-sm text-sub">ብዙ ጊዜ የሚሳሳቱባቸውን ፊደላት የያዙ ቃላት። ከእያንዳንዱ ዙር በኋላ ዝርዝሩ ይዘምናል።</p>
        <div className="mt-4 flex justify-center">
          <OptionGroup label="Language" options={LANGUAGES} value={language} onChange={setLanguage} format={(l) => LANGUAGE_LABELS[l]} />
        </div>
      </div>

      {weak.length === 0 ? (
        <div className="mx-auto max-w-lg rounded-xl bg-sub-alt/40 p-6 text-center">
          <p className="text-text">ደካማ ፊደላትዎን ለማወቅ ገና በቂ መረጃ የለም። ጥቂት ፈተናዎችን ይውሰዱ፤ ከዚያ እዚህ ይመለሱ።</p>
          <p className="mt-2 text-sm text-sub">እስከዚያው ድረስ የተለመዱ ቃላትን መለማመድ ይችላሉ።</p>
          <Link href="/" className="btn-primary mt-4">
            ፈተና ውሰድ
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
        kindLabel={`የደካማ ፊደላት ልምምድ · ${LANGUAGE_LABELS[language]}`}
        onFinish={onFinish}
      />
    </div>
  );
}
