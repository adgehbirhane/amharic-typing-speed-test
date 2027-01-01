'use client';

import React, { useState } from 'react';
import type { Account } from '@/lib/sync/account';

/** The Google photo when there is one, otherwise the first letter of the name or email. */
export function Avatar({ account, size = 28, className = '' }: { account: Account; size?: number; className?: string }) {
  const [broken, setBroken] = useState(false);
  const letter = (account.name ?? account.email).trim()[0] ?? '?';
  const style = { width: size, height: size };
  if (account.avatar && !broken) {
    return (
      // A plain img: Google photos come from many hosts, and Next's image optimiser is not needed here.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={account.avatar}
        alt=""
        width={size}
        height={size}
        style={style}
        referrerPolicy="no-referrer"
        className={`shrink-0 rounded-full object-cover ${className}`}
        onError={() => setBroken(true)}
      />
    );
  }
  return (
    <span
      style={{ ...style, fontSize: Math.round(size * 0.45) }}
      className={`flex shrink-0 items-center justify-center rounded-full bg-main font-semibold uppercase leading-none text-bg ${className}`}
      aria-hidden="true"
    >
      {letter}
    </span>
  );
}
