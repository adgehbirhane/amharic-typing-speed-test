'use client';

import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { Icon, type IconName } from '@/components/icons/Icon';
import { badgeText, levelTitle, takeNewAchievements } from '@/lib/achievements';
import { getOptions } from '@/lib/options';
import { STORAGE_EVENT } from '@/lib/storage';

interface Toast {
  id: number;
  icon: IconName;
  title: string;
  text: string;
}

const SHOW_MS = 6000;

/** Announces each new badge and level once, in a small card at the bottom of the screen. */
export function AchievementToaster() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);

  useEffect(() => {
    let timer: number | undefined;
    const check = () => {
      const fresh = takeNewAchievements();
      const { locale } = getOptions();
      const added: Toast[] = [];
      if (fresh.level) {
        const title = levelTitle(fresh.level, locale);
        added.push(
          locale === 'en'
            ? { id: nextId.current++, icon: 'trophy', title: `You reached level ${fresh.level.level}!`, text: `You are now "${title}". Keep going!` }
            : { id: nextId.current++, icon: 'trophy', title: `ደረጃ ${fresh.level.level} ደረሱ!`, text: `አሁን "${title}" ነዎት። ይቀጥሉ!` },
        );
      }
      for (const badge of fresh.badges) {
        const text = badgeText(badge, locale);
        added.push({ id: nextId.current++, icon: badge.icon, title: `${locale === 'en' ? 'New badge' : 'አዲስ ባጅ'}: ${text.title}`, text: text.description });
      }
      if (added.length === 0) return;
      setToasts((t) => [...t, ...added].slice(-3));
      for (const toast of added) {
        window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== toast.id)), SHOW_MS);
      }
    };
    // Wait a moment after a save, so a finished test's history, practice time and letters are all in.
    const schedule = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(check, 400);
    };
    check();
    window.addEventListener(STORAGE_EVENT, schedule);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(STORAGE_EVENT, schedule);
    };
  }, []);

  if (toasts.length === 0) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4 sm:items-end sm:pr-6" aria-live="polite">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="toast-in pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border border-main/40 bg-sub-alt p-3 shadow-lg"
          role="status"
          data-testid="achievement-toast"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-main/15 text-main">
            <Icon name={toast.icon} size={22} motion="enter loop" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-text">{toast.title}</p>
            <p className="text-sm text-sub">{toast.text}</p>
          </div>
          <button
            type="button"
            onClick={() => setToasts((t) => t.filter((x) => x.id !== toast.id))}
            className="text-sub hover:text-text"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
