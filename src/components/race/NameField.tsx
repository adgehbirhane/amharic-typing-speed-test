'use client';

import React, { useState } from 'react';
import { cleanName } from '@/lib/race/race';
import { saveProfileName } from '@/lib/profile';
import { defineText, useText } from '@/hooks/useText';

const TEXT = defineText(
  {
    label: 'ስምዎ',
    placeholder: 'ለምሳሌ: ሰላም',
    save: 'አስቀምጥ',
    error: 'ከ2 እስከ 20 ፊደላት ያለው ስም ያስገቡ (ሊንክ አይፈቀድም)።',
  },
  {
    label: 'Your name',
    placeholder: 'For example: Selam',
    save: 'Save',
    error: 'Enter a name of 2 to 20 letters (no links).',
  },
);


/** Asks for the public name once; it is kept on this device. */
export function NameField({ initial = '', onSaved, label }: { initial?: string; onSaved: (name: string) => void; label?: string }) {
  const T = useText(TEXT);
  const [value, setValue] = useState(initial);
  const [error, setError] = useState(false);
  const save = (event: React.FormEvent) => {
    event.preventDefault();
    const name = cleanName(value);
    if (!name) {
      setError(true);
      return;
    }
    saveProfileName(name);
    onSaved(name);
  };
  return (
    <form onSubmit={save} className="flex flex-wrap items-end gap-2">
      <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm text-sub">
        {label ?? T.label}
        <input
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setError(false);
          }}
          maxLength={20}
          placeholder={T.placeholder}
          aria-invalid={error}
          className="rounded-lg border border-sub-alt bg-transparent px-3 py-2 text-text outline-none focus:border-main"
        />
      </label>
      <button type="submit" className="btn-primary">
        {T.save}
      </button>
      {error && <p className="w-full text-xs text-error">{T.error}</p>}
    </form>
  );
}
