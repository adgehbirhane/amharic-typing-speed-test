'use client';

import React from 'react';

interface OptionGroupProps<T extends string | number> {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  format?: (value: T) => React.ReactNode;
  disabled?: boolean;
}

/** A row of toggle buttons where exactly one is selected. */
export function OptionGroup<T extends string | number>({
  label,
  options,
  value,
  onChange,
  format = (v) => String(v),
  disabled = false,
}: OptionGroupProps<T>) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap items-center justify-center">
      {options.map((option) => (
        <button
          key={String(option)}
          type="button"
          role="radio"
          aria-checked={option === value}
          disabled={disabled}
          onClick={() => onChange(option)}
          className={`config-button px-2.5 py-1 sm:px-3 ${option === value ? 'active' : ''}`}
        >
          {format(option)}
        </button>
      ))}
    </div>
  );
}
