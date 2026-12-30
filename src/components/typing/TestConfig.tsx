'use client';

import React from 'react';
import { OptionGroup } from '@/components/ui/OptionGroup';
import { DIFFICULTY_LABELS, LANGUAGE_LABELS, MODE_LABELS } from '@/lib/typing/labels';
import {
  TIME_OPTIONS,
  WORD_OPTIONS,
  type Difficulty,
  type Language,
  type TestMode,
  type TestSettings,
} from '@/lib/typing/types';

interface TestConfigProps {
  settings: TestSettings;
  onChange: (settings: TestSettings) => void;
}

const MODES: TestMode[] = ['time', 'words', 'quote', 'zen'];
const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard'];
const LANGUAGES: Language[] = ['amharic', 'english'];

function Divider() {
  return <span className="hidden text-sub-alt sm:inline" aria-hidden="true">|</span>;
}

export function TestConfig({ settings, onChange }: TestConfigProps) {
  const update = (patch: Partial<TestSettings>) => onChange({ ...settings, ...patch });

  return (
    <div className="mx-auto flex w-fit max-w-full flex-wrap items-center justify-center gap-x-3 gap-y-2 rounded-xl bg-sub-alt/40 px-3 py-2 text-sm">
      <OptionGroup label="Mode" options={MODES} value={settings.mode} onChange={(mode) => update({ mode })} format={(m) => MODE_LABELS[m]} />

      {settings.mode === 'time' && (
        <>
          <Divider />
          <OptionGroup label="Seconds" options={TIME_OPTIONS} value={settings.duration} onChange={(duration) => update({ duration })} />
        </>
      )}
      {settings.mode === 'words' && (
        <>
          <Divider />
          <OptionGroup label="Words" options={WORD_OPTIONS} value={settings.wordCount} onChange={(wordCount) => update({ wordCount })} />
        </>
      )}

      <Divider />
      <OptionGroup
        label="Difficulty"
        options={DIFFICULTIES}
        value={settings.difficulty}
        onChange={(difficulty) => update({ difficulty })}
        format={(d) => DIFFICULTY_LABELS[d]}
      />

      <Divider />
      <OptionGroup
        label="Language"
        options={LANGUAGES}
        value={settings.language}
        onChange={(language) => update({ language })}
        format={(l) => LANGUAGE_LABELS[l]}
      />
    </div>
  );
}
