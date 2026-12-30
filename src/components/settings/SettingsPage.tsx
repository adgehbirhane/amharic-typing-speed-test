'use client';

import React, { useId } from 'react';
import { useTheme } from '@/components/ThemeProvider';
import { Switch } from '@/components/ui/Switch';
import { useOptions } from '@/hooks/useOptions';
import {
  CARET_STYLES,
  DEFAULT_OPTIONS,
  KEY_SOUNDS,
  setOptions,
  TEXT_SIZES,
  TYPING_FONTS,
  type CaretStyle,
  type KeySound,
  type TextSize,
  type TypingFont,
} from '@/lib/options';
import { playError, playKey } from '@/lib/sound';

const SOUND_LABELS: Record<KeySound, string> = { off: 'ጠፍቷል', click: 'ጠቅታ', typewriter: 'የታይፕራይተር', soft: 'ለስላሳ' };
const CARET_LABELS: Record<CaretStyle, string> = { line: 'መስመር', block: 'ሳጥን', underline: 'ከስር መስመር', off: 'የለም' };
const SIZE_LABELS: Record<TextSize, string> = { small: 'ትንሽ', medium: 'መካከለኛ', large: 'ትልቅ', xlarge: 'በጣም ትልቅ' };
const FONT_LABELS: Record<TypingFont, string> = { abyssinica: 'አቢሲኒካ', noto: 'ኖቶ' };

/** A row of buttons where one is picked. */
function Choice<T extends string>({
  label,
  description,
  value,
  options,
  labels,
  onChange,
}: {
  label: string;
  description?: string;
  value: T;
  options: readonly T[];
  labels: Record<T, string>;
  onChange: (value: T) => void;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <span id={id} className="block text-text">
          {label}
        </span>
        {description && <span className="mt-0.5 block text-xs text-sub">{description}</span>}
      </div>
      <div role="radiogroup" aria-labelledby={id} className="flex flex-wrap gap-1">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={value === option}
            onClick={() => onChange(option)}
            className={`config-button ${value === option ? 'active' : ''}`}
          >
            {labels[option]}
          </button>
        ))}
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-sub-alt p-4 sm:p-5">
      <h2 className="mb-1 text-sm font-semibold uppercase tracking-wide text-sub">{title}</h2>
      <div className="divide-y divide-sub-alt">{children}</div>
    </section>
  );
}

/** A still sample of the passage, so the look can be judged without starting a test. */
function Preview() {
  const typed = 'ሰላም ለ';
  const rest = 'ሁላችሁ ይሁን';
  return (
    <div className="rounded-xl bg-sub-alt/30 px-4 py-3" data-testid="settings-preview" aria-hidden="true">
      <div className="typing-text relative" style={{ lineHeight: 'var(--typing-line-height)' }}>
        {[...typed].map((c, i) => (
          <span key={i} className={`char correct ${c === ' ' ? 'space' : ''}`}>
            {c === ' ' ? '\u00A0' : c}
          </span>
        ))}
        <span className="relative inline-block h-[1.2em] w-0 align-[-0.2em]">
          <span className="caret" style={{ height: '100%', transform: 'none' }} />
        </span>
        {[...rest].map((c, i) => (
          <span key={i} className="char">
            {c === ' ' ? '\u00A0' : c}
          </span>
        ))}
      </div>
    </div>
  );
}

export function SettingsPage() {
  const options = useOptions();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 px-4 pb-10 pt-4 sm:px-8 sm:pt-8">
      <div className="mb-4 text-center">
        <h1 className="text-2xl font-semibold text-main">ቅንብሮች</h1>
        <p className="mt-2 text-sm text-sub">ለውጦቹ ወዲያው ይሠራሉ፤ በዚህ መሣሪያ ላይ ይቀመጣሉ።</p>
      </div>

      <Section title="ድምፅ">
        <Choice
          label="የቁልፍ ድምፅ"
          description="በእያንዳንዱ ፊደል የሚሰማ ድምፅ።"
          value={options.keySound}
          options={KEY_SOUNDS}
          labels={SOUND_LABELS}
          onChange={(keySound) => {
            setOptions({ keySound });
            playKey(keySound, options.volume);
          }}
        />
        <Switch
          label="የስህተት ድምፅ"
          description="የተሳሳተ ፊደል ሲተይቡ ዝቅተኛ ድምፅ ይሰማል።"
          checked={options.errorSound}
          onChange={(errorSound) => {
            setOptions({ errorSound });
            if (errorSound) playError(options.volume);
          }}
        />
        <label className="flex items-center justify-between gap-4 py-3">
          <span className="text-text">መጠን</span>
          <span className="flex items-center gap-3">
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={options.volume}
              aria-label="Volume"
              onChange={(e) => setOptions({ volume: Number(e.target.value) })}
              onPointerUp={() => playKey(options.keySound === 'off' ? 'click' : options.keySound, options.volume)}
              className="w-40 accent-[var(--main-color)]"
            />
            <span className="w-9 text-right text-sm tabular-nums text-sub">{options.volume}</span>
          </span>
        </label>
      </Section>

      <Section title="መልክ">
        <div className="py-3">
          <Preview />
        </div>
        <Choice
          label="ገጽታ"
          value={theme}
          options={['dark', 'light'] as const}
          labels={{ dark: 'ጨለማ', light: 'ብሩህ' }}
          onChange={(next) => next !== theme && toggleTheme()}
        />
        <Choice label="የጠቋሚ ቅርጽ" value={options.caretStyle} options={CARET_STYLES} labels={CARET_LABELS} onChange={(caretStyle) => setOptions({ caretStyle })} />
        <Switch
          label="ጠቋሚው በለስላሳ ይንቀሳቀስ"
          description="ሲጠፋ ጠቋሚው ከፊደል ወደ ፊደል ይዘላል።"
          checked={options.smoothCaret}
          onChange={(smoothCaret) => setOptions({ smoothCaret })}
        />
        <Choice label="የጽሑፍ መጠን" value={options.textSize} options={TEXT_SIZES} labels={SIZE_LABELS} onChange={(textSize) => setOptions({ textSize })} />
        <Choice label="የጽሑፍ ፊደል" value={options.typingFont} options={TYPING_FONTS} labels={FONT_LABELS} onChange={(typingFont) => setOptions({ typingFont })} />
      </Section>

      <Section title="መተየብ">
        <Switch
          label="አብሮ የተሠራ የአማርኛ ኪቦርድ"
          description="የላቲን ቁልፎች አማርኛ ይጽፋሉ (ለምሳሌ s + e = ሰ)። የራስዎ የአማርኛ ኪቦርድ ካለዎት ያጥፉት።"
          checked={options.builtInKeyboard}
          onChange={(builtInKeyboard) => setOptions({ builtInKeyboard })}
        />
        <Switch
          label="የቁልፍ ፍንጭ"
          description="ለሚቀጥለው ፊደል የሚጫኑትን ቁልፎች ከአንቀጹ ስር ያሳያል።"
          checked={options.keyHints}
          onChange={(keyHints) => setOptions({ keyHints })}
        />
      </Section>

      <div className="text-center">
        <button type="button" className="btn-secondary" onClick={() => setOptions(DEFAULT_OPTIONS)}>
          ወደ መጀመሪያው መልስ
        </button>
      </div>
    </div>
  );
}
