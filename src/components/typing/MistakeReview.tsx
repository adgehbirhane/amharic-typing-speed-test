'use client';

import React, { useMemo, useState } from 'react';
import { ChevronDown, RotateCcw } from 'lucide-react';
import { missedWords, reviewWords, type ReviewLetter } from '@/lib/typing/review';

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
  const shown = showAll ? words : words.filter((w) => w.errors > 0);

  if (words.length === 0) return null;

  return (
    <section className="panel mt-8" aria-labelledby="review-title" data-testid="mistake-review">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="review-title" className="font-semibold text-text">
            {missed.length === 0 ? 'ምንም ስህተት የለም!' : `${missed.length} ቃላት ስህተት ነበረባቸው`}
          </h2>
          {missed.length > 0 && (
            <p className="text-sm text-sub">
              <span className="text-error underline decoration-2 underline-offset-4">ቀይ</span> እስከ መጨረሻ የቀሩ ስህተቶች ናቸው፤{' '}
              <span className="text-main underline decoration-2 underline-offset-4">ቢጫ</span> ያረሟቸው።
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {missed.length > 0 && (
            <button type="button" className="btn-primary" onClick={() => onPractice(missed)}>
              <RotateCcw size={16} /> እነዚህን ቃላት ተለማመድ
            </button>
          )}
          <button type="button" className="btn-secondary" aria-expanded={showAll} onClick={() => setShowAll((v) => !v)}>
            {showAll ? 'ስህተቶቹን ብቻ' : 'ሁሉንም ቃላት'}
            <ChevronDown size={16} className={`transition-transform ${showAll ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      {shown.length > 0 && (
        <ul className="amharic-text mt-4 flex flex-wrap gap-x-4 gap-y-3 text-xl leading-relaxed" aria-label="Words">
          {shown.map((w, i) => (
            <li key={i} className="flex flex-col" title={w.errors > 0 && w.typed !== w.word ? `የተየቡት: ${w.typed}` : undefined}>
              <span aria-label={w.errors > 0 ? `${w.word}, ${w.errors} ስህተት` : w.word}>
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
