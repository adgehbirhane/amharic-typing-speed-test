'use client';

import React, { useId } from 'react';

/**
 * An on/off setting: the label and description on the left, the switch on the right.
 * The whole row can be clicked; the switch itself is a real button with role="switch",
 * so keyboards (Space, Enter) and screen readers work. Colours come from the theme.
 */
export function Switch({
  checked,
  onChange,
  label,
  description,
  disabled = false,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <div className={`switch-row ${disabled ? 'is-disabled' : ''}`} onClick={() => !disabled && onChange(!checked)}>
      <span className="min-w-0 flex-1">
        <span id={`${id}-label`} className="block text-text">
          {label}
        </span>
        {description && (
          <span id={`${id}-desc`} className="mt-0.5 block text-xs leading-relaxed text-sub">
            {description}
          </span>
        )}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-label`}
        aria-describedby={description ? `${id}-desc` : undefined}
        disabled={disabled}
        // The row handles the click, so a click on the switch is not counted twice.
        onClick={(e) => {
          e.stopPropagation();
          onChange(!checked);
        }}
        className="switch"
      >
        <span className="switch-thumb" aria-hidden="true">
          <svg viewBox="0 0 12 12" className="switch-check">
            <path d="M2.5 6.2l2.3 2.3 4.7-4.9" />
          </svg>
        </span>
      </button>
    </div>
  );
}
