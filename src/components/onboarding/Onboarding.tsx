'use client';

import React, { useCallback, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FixedTextTest, type FinishOutcome } from '@/components/typing/FixedTextTest';
import { Icon } from '@/components/icons/Icon';
import { OptionGroup } from '@/components/ui/OptionGroup';
import { useAmharicKeyboard } from '@/hooks/useAmharicKeyboard';
import { useOptions } from '@/hooks/useOptions';
import { finishOnboarding, recommendedStart } from '@/lib/onboarding';
import { setOptions } from '@/lib/options';
import { recordPractice } from '@/lib/progress';
import { addHistory, GOAL_OPTIONS, getDailyGoalMinutes, setDailyGoalMinutes } from '@/lib/storage';
import { generateText } from '@/lib/typing/text';
import type { FinishDetails } from '@/hooks/useTypingSession';
import type { TypingResult } from '@/lib/typing/types';

const TRY_WORD = 'ሰላም';
const STEPS = ['ኪቦርድ', 'የመነሻ ፍጥነት', 'ዕለታዊ ግብ'] as const;

function Steps({ step }: { step: number }) {
  return (
    <ol className="mx-auto mb-8 flex max-w-md items-center justify-between gap-2 text-sm" aria-label="Setup steps">
      {STEPS.map((label, i) => (
        <li key={label} className="flex flex-1 items-center gap-2" aria-current={i === step ? 'step' : undefined}>
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
              i < step ? 'bg-success text-bg' : i === step ? 'bg-main text-bg' : 'bg-sub-alt text-sub'
            }`}
          >
            {i < step ? <Icon name="check" size={14} strokeWidth={3} motion="enter" /> : i + 1}
          </span>
          <span className={i === step ? 'text-text' : 'text-sub'}>{label}</span>
        </li>
      ))}
    </ol>
  );
}

function KeyboardStep({ onNext }: { onNext: () => void }) {
  const options = useOptions();
  const ref = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState('');
  useAmharicKeyboard(ref, { enabled: options.builtInKeyboard, onValue: setValue });
  const ok = value.trim() === TRY_WORD;

  return (
    <div className="mx-auto max-w-xl space-y-5 text-center">
      <h2 className="text-xl font-semibold text-main">አማርኛ እንዴት ይጽፋሉ?</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => setOptions({ builtInKeyboard: true, keyHints: true })}
          className={`rounded-xl border-2 p-4 text-left transition-colors ${options.keyHints ? 'border-main bg-main/10' : 'border-sub-alt bg-sub-alt/30 hover:border-sub'}`}
          aria-pressed={options.keyHints}
        >
          <span className="flex items-center gap-2 font-semibold text-text">
            <Icon name="keyboard" size={20} motion="enter" /> በዚሁ ድረ-ገጽ ኪቦርድ
          </span>
          <span className="mt-1 block text-sm text-sub">የላቲን ቁልፎችን ይጫኑ (s + e → ሰ)። ቁልፎቹ ከጽሑፉ ስር ይታያሉ።</span>
        </button>
        <button
          type="button"
          onClick={() => setOptions({ builtInKeyboard: true, keyHints: false })}
          className={`rounded-xl border-2 p-4 text-left transition-colors ${!options.keyHints ? 'border-main bg-main/10' : 'border-sub-alt bg-sub-alt/30 hover:border-sub'}`}
          aria-pressed={!options.keyHints}
        >
          <span className="flex items-center gap-2 font-semibold text-text">
            <Icon name="check" size={20} motion="enter" /> የራሴ የአማርኛ ኪቦርድ አለኝ
          </span>
          <span className="mt-1 block text-sm text-sub">Keyman፣ Google ወይም የስልክ ኪቦርድ። የቁልፍ ፍንጮች አይታዩም።</span>
        </button>
      </div>

      <div className="rounded-xl bg-sub-alt/40 p-4">
        <label className="block text-sm text-sub" htmlFor="try-word">
          ለመሞከር &ldquo;{TRY_WORD}&rdquo; ብለው ይጻፉ {options.keyHints && <span>(s e l a m)</span>}
        </label>
        <input
          id="try-word"
          ref={ref}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          lang="am"
          className={`game-input mt-2 w-full rounded-xl border-2 bg-bg/60 px-4 py-3 text-center text-2xl text-text outline-none ${ok ? 'border-success' : 'border-transparent focus:border-main'}`}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          data-testid="onboarding-try"
        />
        <p className={`mt-2 h-5 text-sm ${ok ? 'text-success' : 'text-sub'}`} aria-live="polite">
          {ok ? 'በትክክል ጽፈዋል! ኪቦርድዎ ዝግጁ ነው።' : value ? 'ይቀጥሉ…' : ''}
        </p>
      </div>

      <button type="button" onClick={onNext} className="btn-primary">
        ቀጥል
      </button>
    </div>
  );
}

function PlacementStep({ onDone }: { onDone: (wpm: number) => void }) {
  const createText = useCallback(() => generateText('words', 'amharic', 'easy', 10), []);
  const onFinish = useCallback(
    (result: TypingResult, details: FinishDetails): FinishOutcome => {
      const wpm = Math.round(result.wpm);
      recordPractice(result.elapsedMs / 1000, { language: 'amharic', ...details });
      if (result.correctChars > 0) {
        addHistory({
          mode: 'words',
          length: 10,
          language: 'amharic',
          difficulty: 'easy',
          wpm,
          rawWpm: Math.round(result.rawWpm),
          cpm: Math.round(result.cpm),
          accuracy: Math.round(result.accuracy * 10) / 10,
          consistency: Math.round(result.consistency),
          elapsedMs: result.elapsedMs,
        });
      }
      return {
        previousBest: null,
        notice: { icon: 'flame', text: `የመነሻ ፍጥነትዎ ${wpm} ቃላት በደቂቃ ነው። ከዚህ ተነስተው እድገትዎን ይከታተላሉ።` },
        actions: (
          <button type="button" onClick={() => onDone(wpm)} className="btn-primary" data-testid="placement-continue">
            ቀጥል
          </button>
        ),
      };
    },
    [onDone],
  );
  return (
    <div>
      <div className="mb-6 text-center">
        <h2 className="text-xl font-semibold text-main">የመነሻ ፍጥነትዎን እንለካ</h2>
        <p className="mt-1 text-sm text-sub">10 ቀላል ቃላት ናቸው። በተለመደው ፍጥነትዎ ይጻፉ፤ ስህተት ቢኖርም ችግር የለውም።</p>
      </div>
      <FixedTextTest createText={createText} configKey="placement" language="amharic" kindLabel="የመነሻ ፈተና · 10 ቃላት" onFinish={onFinish} />
    </div>
  );
}

function GoalStep({ wpm, onFinish }: { wpm: number | undefined; onFinish: (href: string) => void }) {
  const [goal, setGoal] = useState<(typeof GOAL_OPTIONS)[number]>(() => {
    const current = getDailyGoalMinutes();
    return (GOAL_OPTIONS as readonly number[]).includes(current) ? (current as (typeof GOAL_OPTIONS)[number]) : 10;
  });
  const next = recommendedStart(wpm);
  return (
    <div className="mx-auto max-w-xl space-y-5 text-center">
      <h2 className="text-xl font-semibold text-main">በቀን ስንት ደቂቃ መለማመድ ይፈልጋሉ?</h2>
      <p className="text-sm text-sub">ትንሽ ግን በየቀኑ መለማመድ ከረጅም ግን አልፎ አልፎ ከሚደረግ ልምምድ የበለጠ ፍጥነት ይጨምራል።</p>
      <div className="flex justify-center text-lg">
        <OptionGroup label="Daily goal in minutes" options={GOAL_OPTIONS} value={goal} onChange={setGoal} format={(m) => `${m} ደቂቃ`} />
      </div>
      <div className="rounded-xl bg-sub-alt/40 p-4 text-left">
        <p className="flex items-center gap-2 font-semibold text-text">
          <Icon name="target" size={18} motion="enter loop" className="text-main" /> የሚመከርዎ
        </p>
        <p className="mt-1 text-sm text-sub">{next.reason}</p>
      </div>
      <button
        type="button"
        className="btn-primary"
        onClick={() => {
          setDailyGoalMinutes(goal);
          onFinish(next.href);
        }}
      >
        {next.label}
      </button>
    </div>
  );
}

/** A three-step first visit: keyboard, starting speed, daily goal. Skippable at any point. */
export function Onboarding() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [wpm, setWpm] = useState<number | undefined>(undefined);

  const skip = () => {
    finishOnboarding('skipped', wpm);
    router.push('/');
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-10 pt-6 sm:px-8">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-semibold text-main">እንኳን ደህና መጡ!</h1>
        <p className="mt-1 text-sm text-sub">በአንድ ደቂቃ እናዘጋጅልዎ።</p>
      </div>
      <Steps step={step} />
      {step === 0 && <KeyboardStep onNext={() => setStep(1)} />}
      {step === 1 && (
        <PlacementStep
          onDone={(w) => {
            setWpm(w);
            setStep(2);
          }}
        />
      )}
      {step === 2 && (
        <GoalStep
          wpm={wpm}
          onFinish={(href) => {
            finishOnboarding('done', wpm);
            router.push(href);
          }}
        />
      )}
      <p className="mt-8 text-center">
        <button type="button" onClick={skip} className="text-sm text-sub underline-offset-4 hover:text-text hover:underline">
          ይዝለሉ፣ በቀጥታ ወደ ፈተናው
        </button>
      </p>
      <p className="mt-2 text-center text-xs text-sub">
        ሁሉም ነገር በዚህ መሣሪያ ላይ ብቻ ይቀመጣል። <Link href="/about#privacy" className="underline">ግላዊነት</Link>
      </p>
    </div>
  );
}
