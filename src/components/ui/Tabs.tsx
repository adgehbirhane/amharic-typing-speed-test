'use client';

import React, { useId, useRef } from 'react';

export interface TabItem<T extends string> {
  id: T;
  label: React.ReactNode;
}

/** Page tabs (WAI-ARIA tabs pattern): arrow keys move between them, Home and End jump to the ends. */
export function Tabs<T extends string>({ tabs, value, onChange, label }: { tabs: readonly TabItem<T>[]; value: T; onChange: (id: T) => void; label: string }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const base = useId();
  const onKeyDown = (e: React.KeyboardEvent, index: number) => {
    const last = tabs.length - 1;
    const next = e.key === 'ArrowRight' ? (index === last ? 0 : index + 1) : e.key === 'ArrowLeft' ? (index === 0 ? last : index - 1) : e.key === 'Home' ? 0 : e.key === 'End' ? last : null;
    if (next === null) return;
    e.preventDefault();
    onChange(tabs[next].id);
    refs.current[next]?.focus();
  };
  return (
    <div role="tablist" aria-label={label} className="-mx-1 flex gap-1 overflow-x-auto border-b border-sub-alt px-1 [scrollbar-width:none]">
      {tabs.map((tab, i) => {
        const selected = tab.id === value;
        return (
          <button
            key={tab.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            id={`${base}-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={`relative -mb-px whitespace-nowrap border-b-2 px-3 py-2.5 text-[0.95rem] transition-colors ${
              selected ? 'border-main text-main' : 'border-transparent text-sub hover:text-text'
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
