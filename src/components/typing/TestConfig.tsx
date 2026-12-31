'use client';

import Link from 'next/link';
import React, { useEffect, useRef, useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { OptionGroup } from '@/components/ui/OptionGroup';
import { difficultyLabel, languageLabel, modeLabel } from '@/lib/typing/labels';
import { useT } from '@/hooks/useT';
import { translate, type Locale } from '@/lib/i18n/messages';
import { TOPICS, topicApplies, type TopicId } from '@/lib/topics/texts';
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
  return <span className="mx-1 hidden h-5 w-px shrink-0 bg-sub/25 sm:block" aria-hidden="true" />;
}

/** An on/off option shown as a pressed or unpressed button, like Monkeytype's punctuation toggle. */
function Toggle({ pressed, onChange, symbol, label }: { pressed: boolean; onChange: (v: boolean) => void; symbol: string; label: string }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={() => onChange(!pressed)}
      className={`config-button flex items-center gap-1.5 px-2.5 py-1 sm:px-3 ${pressed ? 'active' : ''}`}
    >
      <span className="font-mono text-xs opacity-80" aria-hidden="true">
        {symbol}
      </span>
      {label}
    </button>
  );
}

/** Every group of options, used by both the bar and the phone sheet. */
function Groups({ settings, update, stacked = false }: { settings: TestSettings; update: (patch: Partial<TestSettings>) => void; stacked?: boolean }) {
  const amharic = settings.language === 'amharic';
  const { t, locale } = useT();
  const groups: { key: string; label: string; node: React.ReactNode }[] = [];

  if (settings.mode === 'words') {
    groups.push({
      key: 'extras',
      label: t('config.extras'),
      node: (
        <div className="flex flex-wrap items-center">
          <Toggle pressed={!!settings.punctuation} onChange={(punctuation) => update({ punctuation })} symbol={amharic ? '፣' : ','} label={t('config.punctuation')} />
          <Toggle pressed={!!settings.numbers} onChange={(numbers) => update({ numbers })} symbol="#" label={t('config.numbers')} />
        </div>
      ),
    });
  }
  groups.push({
    key: 'mode',
    label: t('config.mode'),
    node: (
      <div className="flex flex-wrap items-center">
        <OptionGroup label="Mode" options={MODES} value={settings.mode} onChange={(mode) => update({ mode })} format={(m) => modeLabel(locale, m)} />
        <Link href="/custom" className="config-button px-2.5 py-1 sm:px-3" title="Type your own text">
          {modeLabel(locale, 'custom')}
        </Link>
      </div>
    ),
  });
  if (settings.mode === 'time') {
    groups.push({
      key: 'length',
      label: t('config.seconds'),
      node: <OptionGroup label="Seconds" options={TIME_OPTIONS} value={settings.duration} onChange={(duration) => update({ duration })} />,
    });
  }
  if (settings.mode === 'words') {
    groups.push({
      key: 'length',
      label: t('config.wordCount'),
      node: <OptionGroup label="Words" options={WORD_OPTIONS} value={settings.wordCount} onChange={(wordCount) => update({ wordCount })} />,
    });
  }
  const showTopics = topicApplies(settings.language, settings.mode);
  const topic: TopicId = showTopics ? (settings.topic ?? 'general') : 'general';
  if (showTopics && stacked) {
    groups.push({
      key: 'topic',
      label: t('config.topic'),
      node: <OptionGroup label="Topic" options={TOPICS.map((t) => t.id)} value={topic} onChange={(id) => update({ topic: id })} format={(id) => { const tp = TOPICS.find((x) => x.id === id); return locale === 'en' ? tp?.english : tp?.label; }} />,
    });
  }
  // A topic's passages come at one level, so difficulty only applies to the general texts.
  if (settings.mode !== 'zen' && topic === 'general') {
    groups.push({
      key: 'difficulty',
      label: t('config.difficulty'),
      node: (
        <OptionGroup
          label="Difficulty"
          options={DIFFICULTIES}
          value={settings.difficulty}
          onChange={(difficulty) => update({ difficulty })}
          format={(d) => difficultyLabel(locale, d)}
        />
      ),
    });
  }
  groups.push({
    key: 'language',
    label: t('config.language'),
    node: (
      <OptionGroup label="Language" options={LANGUAGES} value={settings.language} onChange={(language) => update({ language })} format={(l) => languageLabel(l)} />
    ),
  });

  if (stacked) {
    return (
      <div className="space-y-4">
        {groups.map((g) => (
          <div key={g.key}>
            <p className="eyebrow mb-1.5">{g.label}</p>
            <div className="-ml-1 flex [&_[role=radiogroup]]:justify-start">{g.node}</div>
          </div>
        ))}
      </div>
    );
  }
  return (
    <>
      {groups.map((g, i) => (
        <React.Fragment key={g.key}>
          {i > 0 && <Divider />}
          {g.node}
        </React.Fragment>
      ))}
    </>
  );
}

function topicLabel(settings: TestSettings, locale: Locale): string | null {
  if (!topicApplies(settings.language, settings.mode) || !settings.topic || settings.topic === 'general') return null;
  const found = TOPICS.find((t) => t.id === settings.topic);
  return (locale === 'en' ? found?.english : found?.label) ?? null;
}

function summary(settings: TestSettings, locale: Locale): string {
  const topic = topicLabel(settings, locale);
  return [
    modeLabel(locale, settings.mode),
    topic,
    settings.mode === 'time' ? (locale === 'en' ? `${settings.duration}s` : `${settings.duration}ሰ`) : settings.mode === 'words' ? translate(locale, 'config.words', { n: settings.wordCount }) : null,
    settings.mode !== 'zen' && !topic ? difficultyLabel(locale, settings.difficulty) : null,
    languageLabel(settings.language, locale),
  ]
    .filter(Boolean)
    .join(' · ');
}

/** The topic row under the bar: a scrolling row of chips, Amharic passage tests only. */
function TopicRow({ settings, update }: { settings: TestSettings; update: (patch: Partial<TestSettings>) => void }) {
  if (!topicApplies(settings.language, settings.mode)) return null;
  const topic = settings.topic ?? 'general';
  return <TopicChips topic={topic} update={update} />;
}

function TopicChips({ topic, update }: { topic: TopicId; update: (patch: Partial<TestSettings>) => void }) {
  const { t: tr, locale } = useT();
  return (
    <div className="mx-auto mt-2 hidden max-w-full items-center gap-2 text-sm sm:flex sm:w-fit" data-testid="topic-picker">
      <span className="eyebrow shrink-0">{tr('config.topic')}</span>
      <div className="max-w-full overflow-x-auto [scrollbar-width:none]">
        <div role="radiogroup" aria-label="Topic" className="flex w-max items-center gap-0.5">
          {TOPICS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={topic === t.id}
              title={locale === 'en' ? t.label : t.english}
              onClick={() => update({ topic: t.id })}
              className={`config-button whitespace-nowrap px-2.5 py-1 ${topic === t.id ? 'active' : ''}`}
            >
              {locale === 'en' ? t.english : t.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * The test options. On wider screens it is one bar, like Monkeytype's; on phones
 * a single button shows the current choice and opens a sheet with every option.
 */
export function TestConfig({ settings, onChange }: TestConfigProps) {
  const update = (patch: Partial<TestSettings>) => onChange({ ...settings, ...patch });
  const [sheet, setSheet] = useState(false);
  const { t, locale } = useT();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!sheet) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSheet(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sheet]);

  return (
    <>
      <div
        className="mx-auto hidden w-fit max-w-full flex-wrap items-center justify-center gap-y-1 rounded-xl bg-sub-alt/55 px-2 py-1.5 text-sm sm:flex"
        data-testid="test-config"
      >
        <Groups settings={settings} update={update} />
      </div>
      <TopicRow settings={settings} update={update} />

      <div className="flex justify-center sm:hidden">
        <button
          type="button"
          onClick={() => setSheet(true)}
          className="flex max-w-full items-center gap-2 rounded-xl bg-sub-alt/55 px-4 py-2.5 text-sm text-text"
          aria-haspopup="dialog"
          aria-label="Test settings"
        >
          <SlidersHorizontal size={16} className="shrink-0 text-main" />
          <span className="truncate">{summary(settings, locale)}</span>
        </button>
      </div>

      {sheet && (
        <div className="fixed inset-0 z-50 flex items-end sm:hidden" role="dialog" aria-modal="true" aria-label="Test settings">
          <button type="button" className="absolute inset-0 bg-black/40" aria-label="Close" tabIndex={-1} onClick={() => setSheet(false)} />
          <div className="relative max-h-[85vh] w-full overflow-y-auto rounded-t-2xl bg-bg px-5 pb-8 pt-4 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-semibold text-text">{t('config.sheetTitle')}</h2>
              <button ref={closeRef} type="button" className="config-button p-2" onClick={() => setSheet(false)} aria-label="Done">
                <X size={18} />
              </button>
            </div>
            <Groups settings={settings} update={update} stacked />
            <button type="button" className="btn-primary mt-6 w-full" onClick={() => setSheet(false)}>
              {t('config.done')}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
