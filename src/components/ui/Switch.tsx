'use client';

import React from 'react';

/** An on/off switch with its label, keyboard and screen-reader friendly. */
export function Switch({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 py-2">
      <span>
        <span className="block text-text">{label}</span>
        {description && <span className="mt-0.5 block text-xs text-sub">{description}</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? 'bg-main' : 'bg-sub-alt'}`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-bg shadow transition-transform ${checked ? 'translate-x-5' : 'translate-x-0.5'}`}
        />
      </button>
    </label>
  );
}
