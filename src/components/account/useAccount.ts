'use client';

import { useEffect, useState } from 'react';
import { watchAccount, type Account } from '@/lib/sync/account';

/** The signed-in account, or null. `undefined` until it is known. */
export function useAccount(): Account | null | undefined {
  const [account, setAccount] = useState<Account | null | undefined>(undefined);
  useEffect(() => {
    let stop = () => {};
    let alive = true;
    void watchAccount((a) => alive && setAccount(a)).then((s) => {
      if (alive) stop = s;
      else s();
    });
    return () => {
      alive = false;
      stop();
    };
  }, []);
  return account;
}
