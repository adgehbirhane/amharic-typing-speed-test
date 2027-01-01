'use client';

import React, { useId } from 'react';
import { ThemePicker } from './ThemePicker';
import { FontPicker } from './FontPicker';
import { Switch } from '@/components/ui/Switch';
import { useOptions } from '@/hooks/useOptions';
import {
  CARET_STYLES,
  DEFAULT_OPTIONS,
  KEY_SOUNDS,
  setOptions,
  TEXT_SIZES,
  LOCALE_OPTIONS,
  STOP_ON_ERROR,
} from '@/lib/options';
import { playError, playKey } from '@/lib/sound';
import { PageHeader } from '@/components/layout/PageHeader';
import { useT } from '@/hooks/useT';
import { NameField } from '@/components/race/NameField';
import { accountsAvailable } from '@/lib/sync/account';
import { getProfile } from '@/lib/profile';
import { useStoredValue } from '@/hooks/useStoredValue';

function readProfileName(): string {
  return getProfile().name;
}
import { LOCALE_NAMES, type MessageKey } from '@/lib/i18n/messages';

type T = (key: MessageKey) => string;
const labelsFor = <K extends string>(keys: readonly K[], prefix: string, t: T) =>
  Object.fromEntries(keys.map((k) => [k, t(`${prefix}.${k}` as MessageKey)])) as Record<K, string>;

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
    <section className="panel">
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
  const profileName = useStoredValue(readProfileName, '');
  const { t } = useT();
  const SOUND_LABELS = labelsFor(KEY_SOUNDS, 'sound', t);
  const CARET_LABELS = labelsFor(CARET_STYLES, 'caret', t);
  const SIZE_LABELS = labelsFor(TEXT_SIZES, 'size', t);
  const STOP_LABELS = labelsFor(STOP_ON_ERROR, 'stop', t);

  return (
    <div className="page page-gutter page-narrow space-y-4">
      <PageHeader icon="target" title={t('settings.title')} subtitle={t('settings.subtitle')} />

      <Section title={t('language.label')}>
        <Choice
          label={t('language.label')}
          description={t('language.hint')}
          value={options.locale}
          options={LOCALE_OPTIONS}
          labels={LOCALE_NAMES}
          onChange={(locale) => setOptions({ locale })}
        />
      </Section>

      <Section title={t('settings.sound')}>
        <Choice
          label={t('settings.keySound')}
          description={t('settings.keySoundHint')}
          value={options.keySound}
          options={KEY_SOUNDS}
          labels={SOUND_LABELS}
          onChange={(keySound) => {
            setOptions({ keySound });
            playKey(keySound, options.volume);
          }}
        />
        <Switch
          label={t('settings.errorSound')}
          description={t('settings.errorSoundHint')}
          checked={options.errorSound}
          onChange={(errorSound) => {
            setOptions({ errorSound });
            if (errorSound) playError(options.volume);
          }}
        />
        <label className="flex items-center justify-between gap-4 py-3">
          <span className="text-text">{t('settings.volume')}</span>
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

      <Section title={t('settings.look')}>
        <div className="py-3">
          <Preview />
        </div>
        <ThemePicker />
        <Choice label={t('settings.caret')} value={options.caretStyle} options={CARET_STYLES} labels={CARET_LABELS} onChange={(caretStyle) => setOptions({ caretStyle })} />
        <Switch
          label={t('settings.smoothCaret')}
          description={t('settings.smoothCaretHint')}
          checked={options.smoothCaret}
          onChange={(smoothCaret) => setOptions({ smoothCaret })}
        />
        <Choice label={t('settings.textSize')} value={options.textSize} options={TEXT_SIZES} labels={SIZE_LABELS} onChange={(textSize) => setOptions({ textSize })} />
        <FontPicker />
      </Section>

      <Section title={t('settings.typing')}>
        <Switch
          label={t('settings.keyboard')}
          description={t('settings.keyboardHint')}
          checked={options.builtInKeyboard}
          onChange={(builtInKeyboard) => setOptions({ builtInKeyboard })}
        />
        <Switch
          label={t('settings.keyHints')}
          description={t('settings.keyHintsHint')}
          checked={options.keyHints}
          onChange={(keyHints) => setOptions({ keyHints })}
        />
        <Choice
          label={t('settings.stopOnError')}
          description={t('settings.stopOnErrorHint')}
          value={options.stopOnError}
          options={STOP_ON_ERROR}
          labels={STOP_LABELS}
          onChange={(stopOnError) => setOptions({ stopOnError })}
        />
        <Switch
          label={t('settings.noBackspace')}
          description={t('settings.noBackspaceHint')}
          checked={options.noBackspace}
          onChange={(noBackspace) => setOptions({ noBackspace })}
        />
        <Switch
          label={t('settings.blind')}
          description={t('settings.blindHint')}
          checked={options.blindMode}
          onChange={(blindMode) => setOptions({ blindMode })}
        />
        <Switch
          label={t('settings.liveSpeed')}
          description={t('settings.liveSpeedHint')}
          checked={options.liveSpeed}
          onChange={(liveSpeed) => setOptions({ liveSpeed })}
        />
      </Section>

      <section id="leaderboards" className="scroll-mt-8">
        <Section title={t('settings.leaderboards')}>
          <Switch
            label={t('settings.leaderboardVisible')}
            description={t('settings.leaderboardVisibleHint')}
            checked={options.leaderboardVisible}
            onChange={(leaderboardVisible) => setOptions({ leaderboardVisible })}
          />
          {accountsAvailable() && (
            <Switch
              label={t('settings.leaderboardPhoto')}
              description={t('settings.leaderboardPhotoHint')}
              checked={options.leaderboardPhoto}
              disabled={!options.leaderboardVisible}
              onChange={(leaderboardPhoto) => setOptions({ leaderboardPhoto })}
            />
          )}
          <div className="py-3">
            <NameField key={profileName} initial={profileName} label={t('settings.leaderboardName')} onSaved={() => {}} />
          </div>
        </Section>
      </section>

      <div className="text-center">
        <button type="button" className="btn-secondary" onClick={() => setOptions({ ...DEFAULT_OPTIONS, locale: options.locale })}>
          {t('settings.reset')}
        </button>
      </div>
    </div>
  );
}
