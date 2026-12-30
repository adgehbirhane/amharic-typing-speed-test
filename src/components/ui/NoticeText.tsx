import React from 'react';
import { Icon, type IconName } from '@/components/icons/Icon';

/** A short message with an optional animated icon, e.g. "the daily goal is reached". */
export interface Notice {
  icon: IconName;
  text: string;
}

export function NoticeText({ notice, iconSize = 20 }: { notice: Notice | string; iconSize?: number }) {
  if (typeof notice === 'string') return <>{notice}</>;
  return (
    <span className="inline-flex items-center justify-center gap-2">
      <Icon name={notice.icon} size={iconSize} motion="enter loop" />
      <span>{notice.text}</span>
    </span>
  );
}
