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
import { defineText, useText } from '@/hooks/useText';

const TEXT = defineText(
  {
    loc: 'am',
    s1: 'ኪቦርድ',
    s2: 'የመነሻ ፍጥነት',
    s3: 'ዕለታዊ ግብ',
    howTitle: 'አማርኛ እንዴት ይጽፋሉ?',
    builtIn: 'በዚሁ ድረ-ገጽ ኪቦርድ',
    builtInHint: 'የላቲን ቁልፎችን ይጫኑ (s + e → ሰ)። ቁልፎቹ ከጽሑፉ ስር ይታያሉ።',
    own: 'የራሴ የአማርኛ ኪቦርድ አለኝ',
    ownHint: 'Keyman፣ Google ወይም የስልክ ኪቦርድ። የቁልፍ ፍንጮች አይታዩም።',
    tryIt: (w: string) => `ለመሞከር “${w}” ብለው ይጻፉ`,
    ok: 'በትክክል ጽፈዋል! ኪቦርድዎ ዝግጁ ነው።',
    goOn: 'ይቀጥሉ…',
    next: 'ቀጥል',
    baseline: (n: number) => `የመነሻ ፍጥነትዎ ${n} ቃላት በደቂቃ ነው። ከዚህ ተነስተው እድገትዎን ይከታተላሉ።`,
    measure: 'የመነሻ ፍጥነትዎን እንለካ',
    measureHint: '10 ቀላል ቃላት ናቸው። በተለመደው ፍጥነትዎ ይጻፉ፤ ስህተት ቢኖርም ችግር የለውም።',
    placementKind: 'የመነሻ ፈተና · 10 ቃላት',
    goalTitle: 'በቀን ስንት ደቂቃ መለማመድ ይፈልጋሉ?',
    goalHint: 'ትንሽ ግን በየቀኑ መለማመድ ከረጅም ግን አልፎ አልፎ ከሚደረግ ልምምድ የበለጠ ፍጥነት ይጨምራል።',
    min: (n: number) => `${n} ደቂቃ`,
    suggested: 'የሚመከርዎ',
    welcome: 'እንኳን ደህና መጡ!',
    welcomeHint: 'በአንድ ደቂቃ እናዘጋጅልዎ።',
    skip: 'ይዝለሉ፣ በቀጥታ ወደ ፈተናው',
    local: 'ውጤቶችዎ ካላጋሩ በስተቀር በዚህ መሣሪያ ላይ ብቻ ይቀመጣሉ።',
    privacy: 'ግላዊነት',
  },
  {
    loc: 'en',
    s1: 'Keyboard',
    s2: 'Starting speed',
    s3: 'Daily goal',
    howTitle: 'How do you type Amharic?',
    builtIn: 'With this site\'s keyboard',
    builtInHint: 'Press Latin keys (s + e → ሰ). The keys show under the text.',
    own: 'I have my own Amharic keyboard',
    ownHint: 'Keyman, Google or a phone keyboard. Key hints are hidden.',
    tryIt: (w: string) => `Type “${w}” to try it`,
    ok: 'Well typed! Your keyboard is ready.',
    goOn: 'Keep going…',
    next: 'Continue',
    baseline: (n: number) => `Your starting speed is ${n} WPM. Your progress is measured from here.`,
    measure: 'Let\'s measure your starting speed',
    measureHint: 'Ten easy words. Type at your usual speed; mistakes are fine.',
    placementKind: 'Starting test · 10 words',
    goalTitle: 'How many minutes a day would you like to practise?',
    goalHint: 'A little every day builds speed faster than long sessions now and then.',
    min: (n: number) => `${n} min`,
    suggested: 'Suggested for you',
    welcome: 'Welcome!',
    welcomeHint: 'Let\'s get you set up in a minute.',
    skip: 'Skip and go straight to the test',
    local: 'Your results stay on this device unless you choose to share them.',
    privacy: 'Privacy',
  },
);


const TRY_WORD = 'ሰላም';

function Steps({ step }: { step: number }) {
  const T = useText(TEXT);
  return (
    <ol className="mx-auto mb-8 flex max-w-md items-center justify-between gap-2 text-sm" aria-label="Setup steps">
      {[T.s1, T.s2, T.s3].map((label, i) => (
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
  const T = useText(TEXT);
  const options = useOptions();
  const ref = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState('');
  useAmharicKeyboard(ref, { enabled: options.builtInKeyboard, onValue: setValue });
  const ok = value.trim() === TRY_WORD;

  return (
    <div className="mx-auto max-w-xl space-y-5 text-center">
      <h2 className="text-xl font-semibold text-main">{T.howTitle}</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => setOptions({ builtInKeyboard: true, keyHints: true })}
          className={`rounded-xl border-2 p-4 text-left transition-colors ${options.keyHints ? 'border-main bg-main/10' : 'border-sub-alt bg-sub-alt/30 hover:border-sub'}`}
          aria-pressed={options.keyHints}
        >
          <span className="flex items-center gap-2 font-semibold text-text">
            <Icon name="keyboard" size={20} motion="enter" /> {T.builtIn}
          </span>
          <span className="mt-1 block text-sm text-sub">{T.builtInHint}</span>
        </button>
        <button
          type="button"
          onClick={() => setOptions({ builtInKeyboard: true, keyHints: false })}
          className={`rounded-xl border-2 p-4 text-left transition-colors ${!options.keyHints ? 'border-main bg-main/10' : 'border-sub-alt bg-sub-alt/30 hover:border-sub'}`}
          aria-pressed={!options.keyHints}
        >
          <span className="flex items-center gap-2 font-semibold text-text">
            <Icon name="check" size={20} motion="enter" /> {T.own}
          </span>
          <span className="mt-1 block text-sm text-sub">{T.ownHint}</span>
        </button>
      </div>

      <div className="panel">
        <label className="block text-sm text-sub" htmlFor="try-word">
          {T.tryIt(TRY_WORD)} {options.keyHints && <span>(s e l a m)</span>}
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
          {ok ? T.ok : value ? T.goOn : ''}
        </p>
      </div>

      <button type="button" onClick={onNext} className="btn-primary">
        {T.next}
      </button>
    </div>
  );
}

function PlacementStep({ onDone }: { onDone: (wpm: number) => void }) {
  const T = useText(TEXT);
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
        notice: { icon: 'flame', text: T.baseline(wpm) },
        actions: (
          <button type="button" onClick={() => onDone(wpm)} className="btn-primary" data-testid="placement-continue">
            {T.next}
          </button>
        ),
      };
    },
    [onDone, T],
  );
  return (
    <div>
      <div className="mb-6 text-center">
        <h2 className="text-xl font-semibold text-main">{T.measure}</h2>
        <p className="mt-1 text-sm text-sub">{T.measureHint}</p>
      </div>
      <FixedTextTest createText={createText} configKey="placement" language="amharic" kindLabel={T.placementKind} onFinish={onFinish} />
    </div>
  );
}

function GoalStep({ wpm, onFinish }: { wpm: number | undefined; onFinish: (href: string) => void }) {
  const T = useText(TEXT);
  const [goal, setGoal] = useState<(typeof GOAL_OPTIONS)[number]>(() => {
    const current = getDailyGoalMinutes();
    return (GOAL_OPTIONS as readonly number[]).includes(current) ? (current as (typeof GOAL_OPTIONS)[number]) : 10;
  });
  const next = recommendedStart(wpm, T.loc as 'am' | 'en');
  return (
    <div className="mx-auto max-w-xl space-y-5 text-center">
      <h2 className="text-xl font-semibold text-main">{T.goalTitle}</h2>
      <p className="text-sm text-sub">{T.goalHint}</p>
      <div className="flex justify-center text-lg">
        <OptionGroup label="Daily goal in minutes" options={GOAL_OPTIONS} value={goal} onChange={setGoal} format={(m) => T.min(m)} />
      </div>
      <div className="panel text-left">
        <p className="flex items-center gap-2 font-semibold text-text">
          <Icon name="target" size={18} motion="enter loop" className="text-main" /> {T.suggested}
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
  const T = useText(TEXT);
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [wpm, setWpm] = useState<number | undefined>(undefined);

  const skip = () => {
    finishOnboarding('skipped', wpm);
    router.push('/');
  };

  return (
    <div className="page page-gutter page-narrow">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-semibold text-main">{T.welcome}</h1>
        <p className="mt-1 text-sm text-sub">{T.welcomeHint}</p>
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
          {T.skip}
        </button>
      </p>
      <p className="mt-2 text-center text-xs text-sub">
        {T.local} <Link href="/about#privacy" className="underline">{T.privacy}</Link>
      </p>
    </div>
  );
}
