'use client';

import React, { useMemo, useState } from 'react';
import { ChevronDown, RotateCcw } from 'lucide-react';
import { missedWords, reviewWords, type ReviewLetter } from '@/lib/typing/review';
import { useT } from '@/hooks/useT';

const LETTER_CLASS: Record<ReviewLetter['state'], string> = {
  right: 'text-text',
  fixed: 'text-main underline decoration-main/60 decoration-2 underline-offset-4',
  wrong: 'text-error underline decoration-error decoration-2 underline-offset-4',
  missed: 'text-sub',
};

/**
 * After a test: the words with mistakes, letter by letter, and one tap to practise them.
 * All words can be shown too, like Monkeytype's word history.
 */
export function MistakeReview({
  text,
  input,
  mistakes,
  onPractice,
}: {
  text: string;
  input: string;
  mistakes: ReadonlySet<number>;
  onPractice: (words: string[]) => void;
}) {
  const words = useMemo(() => reviewWords(text, input, mistakes), [text, input, mistakes]);
  const missed = useMemo(() => missedWords(words), [words]);
  const [showAll, setShowAll] = useState(false);
  const { t, locale } = useT();
  const shown = showAll ? words : words.filter((w) => w.errors > 0);

  if (words.length === 0) return null;

  return (
    <section className="panel mt-8" aria-labelledby="review-title" data-testid="mistake-review">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="review-title" className="font-semibold text-text">
            {missed.length === 0 ? t('review.none') : t('review.count', { n: missed.length })}
          </h2>
          {missed.length > 0 && (
            <p className="text-sm text-sub">
              <span className="text-error underline decoration-2 underline-offset-4">{t('review.legendWrong')}</span> {t('review.legendWrongText')}{' '}
              <span className="text-main underline decoration-2 underline-offset-4">{t('review.legendFixed')}</span> {t('review.legendFixedText')}
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {missed.length > 0 && (
            <button type="button" className="btn-primary" onClick={() => onPractice(missed)}>
              <RotateCcw size={16} /> {t('review.practise')}
            </button>
          )}
          <button type="button" className="btn-secondary" aria-expanded={showAll} onClick={() => setShowAll((v) => !v)}>
            {showAll ? t('review.onlyMistakes') : t('review.allWords')}
            <ChevronDown size={16} className={`transition-transform ${showAll ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      {shown.length > 0 && (
        <ul className="amharic-text mt-4 flex flex-wrap gap-x-4 gap-y-3 text-xl leading-relaxed" aria-label="Words">
          {shown.map((w, i) => (
            <li key={i} className="flex flex-col" title={w.errors > 0 && w.typed !== w.word ? t('review.typed', { text: w.typed }) : undefined}>
              <span aria-label={w.errors > 0 ? `${w.word}, ${w.errors} ${locale === 'en' ? 'mistakes' : 'ስህተት'}` : w.word}>
                {w.letters.map((l, j) => (
                  <span key={j} className={LETTER_CLASS[l.state]} aria-hidden="true">
                    {l.char}
                  </span>
                ))}
              </span>
              {w.errors > 0 && w.typed && w.typed !== w.word && <span className="text-xs text-sub">{w.typed}</span>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
