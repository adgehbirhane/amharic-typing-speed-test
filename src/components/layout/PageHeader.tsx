'use client';

import React from 'react';
import { useT } from '@/hooks/useT';
import type { MessageKey } from '@/lib/i18n/messages';
import { Icon, type IconName } from '@/components/icons/Icon';

/**
 * The heading every page starts with: an icon tile, the title, a short line under it, and optional actions.
 * Pass titleKey and subtitleKey to show them in the person's interface language.
 */
export function PageHeader({
  icon,
  title,
  subtitle,
  actions,
  titleKey,
  subtitleKey,
  vars,
}: {
  icon?: IconName;
  title?: React.ReactNode;
  titleKey?: MessageKey;
  subtitleKey?: MessageKey;
  vars?: Record<string, string | number>;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  const { t } = useT();
  if (titleKey) title = t(titleKey, vars);
  if (subtitleKey) subtitle = t(subtitleKey, vars);
  return (
    <header className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex min-w-0 items-start gap-3 sm:gap-4">
        {icon && (
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-main/12 text-main sm:h-12 sm:w-12" aria-hidden="true">
            <Icon name={icon} size={24} motion="enter" strokeWidth={1.75} />
          </span>
        )}
        <div className="min-w-0">
          <h1 className="text-[1.6rem] font-semibold leading-tight text-text sm:text-[1.85rem]">{title}</h1>
          {subtitle && <p className="mt-1 max-w-2xl text-[0.95rem] leading-relaxed text-sub">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}
