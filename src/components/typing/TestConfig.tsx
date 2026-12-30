"use client";

import React from "react";
import { OptionGroup } from "@/components/ui/OptionGroup";
import {
  DIFFICULTY_LABELS,
  LANGUAGE_LABELS,
  MODE_LABELS,
} from "@/lib/typing/labels";
import { TOPICS, topicApplies, type TopicId } from "@/lib/topics/texts";
import {
  TIME_OPTIONS,
  WORD_OPTIONS,
  type Difficulty,
  type Language,
  type TestMode,
  type TestSettings,
} from "@/lib/typing/types";

interface TestConfigProps {
  settings: TestSettings;
  onChange: (settings: TestSettings) => void;
}

const MODES: TestMode[] = ["time", "words", "quote", "zen"];
const DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard"];
const LANGUAGES: Language[] = ["amharic", "english"];

function Divider() {
  return (
    <span className="hidden text-sub-alt sm:inline" aria-hidden="true">
      |
    </span>
  );
}

export function TestConfig({ settings, onChange }: TestConfigProps) {
  const update = (patch: Partial<TestSettings>) =>
    onChange({ ...settings, ...patch });
  const showTopics = topicApplies(settings.language, settings.mode);
  const topic: TopicId = showTopics ? (settings.topic ?? "general") : "general";

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="mx-auto flex w-fit max-w-full flex-wrap items-center justify-center gap-x-3 gap-y-2 rounded-xl bg-sub-alt/40 px-3 py-2 text-sm">
        <OptionGroup
          label="Mode"
          options={MODES}
          value={settings.mode}
          onChange={(mode) => update({ mode })}
          format={(m) => MODE_LABELS[m]}
        />

        {settings.mode === "time" && (
          <>
            <Divider />
            <OptionGroup
              label="Seconds"
              options={TIME_OPTIONS}
              value={settings.duration}
              onChange={(duration) => update({ duration })}
            />
          </>
        )}
        {settings.mode === "words" && (
          <>
            <Divider />
            <OptionGroup
              label="Words"
              options={WORD_OPTIONS}
              value={settings.wordCount}
              onChange={(wordCount) => update({ wordCount })}
            />
          </>
        )}

        {topic === "general" && <Divider />}
        {topic === "general" && (
          <OptionGroup
            label="Difficulty"
            options={DIFFICULTIES}
            value={settings.difficulty}
            onChange={(difficulty) => update({ difficulty })}
            format={(d) => DIFFICULTY_LABELS[d]}
          />
        )}

        <Divider />
        <OptionGroup
          label="Language"
          options={LANGUAGES}
          value={settings.language}
          onChange={(language) => update({ language })}
          format={(l) => LANGUAGE_LABELS[l]}
        />
      </div>
      {showTopics && (
        <div
          className="flex max-w-full items-center gap-2 text-sm"
          data-testid="topic-picker"
        >
          <span className="shrink-0 text-xs text-sub">ርዕስ</span>
          <div className="-mx-1 max-w-full overflow-x-auto px-1 [scrollbar-width:none]">
            <div
              role="radiogroup"
              aria-label="Topic"
              className="flex w-max items-center gap-1"
            >
              {TOPICS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="radio"
                  aria-checked={topic === t.id}
                  title={t.english}
                  onClick={() => update({ topic: t.id })}
                  className={`config-button whitespace-nowrap px-2.5 py-1 ${topic === t.id ? "active" : ""}`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
