'use client';

import Link from 'next/link';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Lane } from '@/components/games/CarRace';
import { Icon } from '@/components/icons/Icon';
import { TypingArea, type TypingAreaHandle } from '@/components/typing/TypingArea';
import { useOnline } from '@/hooks/useOnline';
import { useTypingSession, type FinishDetails } from '@/hooks/useTypingSession';
import { getProfile, type Profile } from '@/lib/profile';
import { recordPractice } from '@/lib/progress';
import { COUNTDOWN_MS, hostOf, isValidRoomCode, MAX_RACERS, privateRoomCode, quickRoom, roomPassage, standings } from '@/lib/race/race';
import { raceProvider } from '@/lib/race/providers';
import type { RaceConnection, RaceMessage, RacePlayer, RaceProgress, RaceProvider } from '@/lib/race/types';
import { isHumanResult } from '@/lib/typing/metrics';
import type { TypingResult } from '@/lib/typing/types';
import { NameField } from './NameField';

const COLORS = ['#e2b714', '#3b82f6', '#22c55e', '#a855f7', '#ef4444', '#14b8a6', '#f97316', '#ec4899'];
/** How often progress is sent to the other racers. */
const SEND_EVERY_MS = 250;

type Phase = 'waiting' | 'countdown' | 'racing' | 'done';

interface Room {
  name: string;
  kind: 'quick' | 'private';
  /** Private room code, shown to share. */
  code?: string;
}

function correctPrefix(text: string, input: string): number {
  let i = 0;
  while (i < input.length && i < text.length && input[i] === text[i]) i++;
  return i;
}

function placeLabel(place: number): string {
  return `${place}ኛ`;
}

export function LiveRace({ provider = raceProvider(), profile: profileOverride }: { provider?: RaceProvider; profile?: Profile }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [room, setRoom] = useState<Room | null>(null);
  const [roomKey, setRoomKey] = useState(0);
  const [joinCode, setJoinCode] = useState('');
  const [codeError, setCodeError] = useState(false);
  const online = useOnline();

  useEffect(() => {
    setProfile(profileOverride ?? getProfile());
    // A shared link: /race?room=CODE
    const code = new URLSearchParams(window.location.search).get('room')?.toUpperCase() ?? '';
    if (isValidRoomCode(code)) setJoinCode(code);
  }, [profileOverride]);

  if (!profile) return null;

  if (!provider.available) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-sub-alt p-6 text-center" data-testid="race-unavailable">
        <Icon name="car" motion="enter" size={36} className="mx-auto text-main" />
        <h2 className="mt-3 text-lg font-semibold text-text">የቀጥታ ውድድር ገና አልተከፈተም</h2>
        <p className="mt-2 text-sm text-sub">ከሌሎች ሰዎች ጋር በቀጥታ መወዳደር በቅርቡ ይመጣል። እስከዚያው ከኮምፒውተር ተወዳዳሪዎች ጋር ይወዳደሩ።</p>
        <Link href="/games/car-race" className="btn-primary mt-5 inline-flex">
          የመኪና ውድድር
        </Link>
      </div>
    );
  }

  if (!profile.name) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-sub-alt p-6">
        <h2 className="mb-1 text-lg font-semibold text-text">ሌሎች የሚያዩት ስምዎ</h2>
        <p className="mb-4 text-sm text-sub">ስምዎ በውድድሩ እና በዕለታዊ ሰንጠረዡ ላይ ይታያል።</p>
        <NameField onSaved={(name) => setProfile({ ...profile, name })} />
      </div>
    );
  }

  if (room) {
    return (
      <RaceRoom
        key={roomKey}
        provider={provider}
        profile={profile}
        room={room}
        onLeave={() => setRoom(null)}
        onNextQuick={() => setRoomKey((k) => k + 1)}
        onRetry={() => setRoomKey((k) => k + 1)}
      />
    );
  }

  const joinPrivate = (event: React.FormEvent) => {
    event.preventDefault();
    const code = joinCode.trim().toUpperCase();
    if (!isValidRoomCode(code)) {
      setCodeError(true);
      return;
    }
    setRoom({ name: `p${code}`, kind: 'private', code });
  };

  return (
    <div className="mx-auto grid max-w-3xl gap-4 sm:grid-cols-2" data-testid="race-lobby">
      {!online && <OfflineNotice className="sm:col-span-2" />}
      <section className="rounded-2xl border border-sub-alt p-5">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-text">
          <Icon name="zap" motion="enter" size={20} className="text-main" /> ፈጣን ውድድር
        </h2>
        <p className="mt-2 text-sm text-sub">አሁን በመስመር ላይ ካሉ ሰዎች ጋር ይወዳደሩ። ውድድር በየ15 ሰከንዱ ይጀምራል።</p>
        <button type="button" className="btn-primary mt-4" disabled={!online} onClick={() => setRoom({ name: 'quick', kind: 'quick' })}>
          ተወዳደር
        </button>
      </section>
      <section className="rounded-2xl border border-sub-alt p-5">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-text">
          <Icon name="swords" motion="enter" size={20} className="text-main" /> ከጓደኞች ጋር
        </h2>
        <p className="mt-2 text-sm text-sub">የግል ክፍል ፈጥረው ኮዱን ለጓደኞችዎ ይላኩ፤ ወይም የተላከልዎትን ኮድ ያስገቡ።</p>
        <button
          type="button"
          className="btn-secondary mt-4"
          disabled={!online}
          onClick={() => {
            const code = privateRoomCode();
            setRoom({ name: `p${code}`, kind: 'private', code });
          }}
        >
          የግል ክፍል ፍጠር
        </button>
        <form onSubmit={joinPrivate} className="mt-3 flex gap-2">
          <input
            value={joinCode}
            onChange={(e) => {
              setJoinCode(e.target.value.toUpperCase());
              setCodeError(false);
            }}
            maxLength={5}
            aria-label="Room code"
            aria-invalid={codeError}
            placeholder="ኮድ"
            className="w-28 rounded-lg border border-sub-alt bg-transparent px-3 py-2 font-mono uppercase tracking-widest text-text outline-none focus:border-main"
          />
          <button type="submit" className="btn-secondary" disabled={!online}>
            ግባ
          </button>
        </form>
        {codeError && <p className="mt-2 text-xs text-error">ኮዱ 5 ፊደላትና ቁጥሮች ነው።</p>}
      </section>
      <p className="text-xs text-sub sm:col-span-2">
        ስም: <span className="text-text">{profile.name}</span> ·{' '}
        <button type="button" className="underline hover:text-text" onClick={() => setProfile({ ...profile, name: '' })}>
          ቀይር
        </button>
      </p>
    </div>
  );
}

function OfflineNotice({ className = '' }: { className?: string }) {
  return (
    <p role="status" className={`rounded-xl border border-error/40 bg-error/10 px-4 py-3 text-sm text-text ${className}`} data-testid="race-offline">
      ከኢንተርኔት ጋር አልተገናኙም። ውድድሩ ኢንተርኔት ይፈልጋል፤ ሲገናኙ እዚሁ ይቀጥሉ።
    </p>
  );
}

function RaceRoom({
  provider,
  profile,
  room,
  onLeave,
  onNextQuick,
  onRetry,
}: {
  provider: RaceProvider;
  profile: Profile;
  room: Room;
  onLeave: () => void;
  onNextQuick: () => void;
  onRetry: () => void;
}) {
  /** The realtime room joined: a private room's own name, or the quick race picked by the clock. */
  const [activeName, setActiveName] = useState(room.kind === 'private' ? room.name : '');
  const [quickTry, setQuickTry] = useState(0);
  const [players, setPlayers] = useState<RacePlayer[]>([]);
  const [progress, setProgress] = useState<Map<string, RaceProgress>>(new Map());
  const [phase, setPhase] = useState<Phase>('waiting');
  const [startAt, setStartAt] = useState<number | null>(null);
  const [round, setRound] = useState(0);
  const [now, setNow] = useState(0);
  const [inProgressElsewhere, setInProgressElsewhere] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [emptyTries, setEmptyTries] = useState(0);
  const [connected, setConnected] = useState(false);
  const [copied, setCopied] = useState(false);
  const online = useOnline();
  const offsetRef = useRef(0);
  const connectionRef = useRef<RaceConnection | null>(null);
  const areaRef = useRef<TypingAreaHandle>(null);
  const roundRef = useRef(0);
  roundRef.current = round;
  const phaseRef = useRef<Phase>('waiting');
  phaseRef.current = phase;

  const serverNow = useCallback(() => Date.now() + offsetRef.current, []);

  const beginCountdown = useCallback((at: number, nextRound: number) => {
    setProgress(new Map());
    setRound(nextRound);
    setStartAt(at);
    setPhase('countdown');
    setInProgressElsewhere(false);
  }, []);

  // Join the room (a quick room is picked by the server's clock).
  useEffect(() => {
    let cancelled = false;
    let connection: RaceConnection | null = null;
    (async () => {
      try {
        const serverTime = await provider.serverNow();
        offsetRef.current = serverTime - Date.now();
        let name = room.name;
        if (room.kind === 'quick') {
          const quick = quickRoom(serverTime);
          name = quick.room;
          beginCountdown(quick.startAt, 0);
        }
        setActiveName(name);
        const me: RacePlayer = { id: profile.id, name: profile.name, joinedAt: serverTime };
        connection = await provider.join(name, me, {
          onPlayers: (list) => !cancelled && setPlayers(list),
          onMessage: (message: RaceMessage) => {
            if (cancelled) return;
            if (message.type === 'start') {
              beginCountdown(message.at, message.round);
            } else if (message.round === roundRef.current && phaseRef.current !== 'waiting') {
              setProgress((p) => new Map(p).set(message.id, message));
            } else if (phaseRef.current === 'waiting') {
              setInProgressElsewhere(true);
            }
          },
        });
        if (cancelled) connection.leave();
        else {
          connectionRef.current = connection;
          setConnected(true);
        }
      } catch {
        if (!cancelled) setError('ከውድድሩ ጋር መገናኘት አልተቻለም። በይነመረብዎን አረጋግጠው እንደገና ይሞክሩ።');
      }
    })();
    return () => {
      cancelled = true;
      connection?.leave();
      connectionRef.current = null;
    };
    // Joins once per room, and again for each new quick race.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quickTry]);

  const createText = useCallback(() => (activeName ? roomPassage(activeName, round) : ''), [activeName, round]);

  const send = useCallback((message: RaceMessage) => connectionRef.current?.send(message), []);
  const lastSentRef = useRef(0);

  const onFinish = useCallback(
    (result: TypingResult, details: FinishDetails) => {
      const length = details.text.length;
      const done: RaceProgress = { id: profile.id, chars: length, total: length, wpm: Math.round(result.wpm), finishedMs: Math.round(result.elapsedMs) };
      send({ type: 'progress', round: roundRef.current, ...done });
      setProgress((p) => new Map(p).set(profile.id, done));
      if (isHumanResult(result)) recordPractice(result.elapsedMs / 1000, { language: 'amharic', ...details });
      setPhase('done');
    },
    [profile.id, send],
  );

  const session = useTypingSession({
    createText,
    language: 'amharic',
    configKey: `${activeName}-${round}`,
    startOnType: false,
    requireCorrect: true,
    onFinish,
  });

  // Clock for the countdown.
  useEffect(() => {
    if (phase !== 'countdown') return;
    const tick = () => setNow(serverNow());
    tick();
    const id = window.setInterval(tick, 100);
    return () => window.clearInterval(id);
  }, [phase, serverNow]);

  const startSession = session.start;
  const remaining = startAt !== null ? startAt - now : 0;
  useEffect(() => {
    if (phase !== 'countdown' || startAt === null || remaining > 0) return;
    // A quick race with nobody else: wait for the next one.
    if (room.kind === 'quick' && players.length < 2) {
      setEmptyTries((n) => n + 1);
      setPhase('waiting');
      setStartAt(null);
      setQuickTry((n) => n + 1);
      return;
    }
    startSession();
    setPhase('racing');
    requestAnimationFrame(() => areaRef.current?.focus());
  }, [phase, startAt, remaining, room.kind, players.length, startSession]);

  // Send my progress while racing.
  const myChars = correctPrefix(session.text, session.input);
  useEffect(() => {
    if (phase !== 'racing') return;
    const at = Date.now();
    const mine: RaceProgress = { id: profile.id, chars: myChars, total: session.text.length, wpm: Math.round(session.liveWpm), finishedMs: null };
    setProgress((p) => new Map(p).set(profile.id, mine));
    if (at - lastSentRef.current < SEND_EVERY_MS) return;
    lastSentRef.current = at;
    send({ type: 'progress', round, ...mine });
  }, [phase, myChars, session.text.length, session.liveWpm, profile.id, round, send]);

  const isHost = hostOf(players)?.id === profile.id;
  const lanes = useMemo(() => {
    const ordered = [...players].sort((a, b) => a.joinedAt - b.joinedAt || a.id.localeCompare(b.id)).slice(0, MAX_RACERS);
    return ordered.map((p, i) => ({ player: p, color: COLORS[i % COLORS.length] }));
  }, [players]);
  const table = standings(players, progress);
  const myPlace = table.find((s) => s.id === profile.id);
  const crowded = room.kind === 'private' && players.length > MAX_RACERS;

  const startPrivate = () => {
    const at = serverNow() + COUNTDOWN_MS;
    const next = phase === 'done' ? round + 1 : round;
    send({ type: 'start', at, round: next });
    beginCountdown(at, next);
  };

  if (error) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-sub-alt p-6 text-center">
        <p className="text-sm text-text" role="alert">
          {error}
        </p>
        <div className="mt-4 flex justify-center gap-2">
          <button type="button" className="btn-primary" onClick={onRetry}>
            እንደገና ሞክር
          </button>
          <button type="button" className="btn-secondary" onClick={onLeave}>
            ተመለስ
          </button>
        </div>
      </div>
    );
  }

  const shareLink = room.code && typeof window !== 'undefined' ? `${window.location.origin}/race?room=${room.code}` : '';

  return (
    <div className="mx-auto max-w-4xl space-y-4" data-testid="race-room">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm text-sub">
          {room.kind === 'private' ? (
            <>
              የክፍል ኮድ: <span className="font-mono text-lg font-semibold tracking-widest text-main" data-testid="room-code">{room.code}</span>
              {shareLink && (
                <button
                  type="button"
                  className="ml-3 underline hover:text-text"
                  onClick={async () => {
                    try {
                      if (navigator.share) await navigator.share({ url: shareLink, title: 'የቀጥታ ውድድር' });
                      else {
                        await navigator.clipboard.writeText(shareLink);
                        setCopied(true);
                        window.setTimeout(() => setCopied(false), 2000);
                      }
                    } catch {
                      // The share sheet was closed.
                    }
                  }}
                >
                  {copied ? 'ተቀድቷል!' : 'ሊንኩን አጋራ'}
                </button>
              )}
            </>
          ) : (
            'ፈጣን ውድድር'
          )}
          {connected && <span className="ml-3">· {players.length} ተወዳዳሪዎች</span>}
        </div>
        <button type="button" className="btn-secondary" onClick={onLeave}>
          ውጣ
        </button>
      </div>

      {!online && <OfflineNotice />}

      <div className="min-h-8 text-center" aria-live="polite" data-testid="race-status">
        {!connected && (
          <p className="flex items-center justify-center gap-2 text-sm text-sub">
            <span className="h-3 w-3 animate-spin rounded-full border-2 border-sub border-t-main motion-reduce:animate-none" aria-hidden="true" />
            ከውድድሩ ጋር እየተገናኘ ነው…
          </p>
        )}
        {connected && phase === 'countdown' && room.kind === 'quick' && players.length < 2 && (
          <p className="text-sm text-sub">
            ተወዳዳሪ እየጠበቅን ነው… {Math.max(0, Math.ceil(remaining / 1000))}
            {emptyTries >= 2 && (
              <>
                {' '}· <Link href="/games/car-race" className="underline hover:text-text">ከኮምፒውተር ጋር ይወዳደሩ</Link>
              </>
            )}
          </p>
        )}
        {connected && phase === 'countdown' && (room.kind === 'private' || players.length >= 2) && (
          <p className="text-3xl font-semibold tabular-nums text-main">{remaining > 3000 ? 'ተዘጋጁ' : Math.max(1, Math.ceil(remaining / 1000))}</p>
        )}
        {connected && phase === 'waiting' && room.kind === 'private' && (
          <div className="flex flex-col items-center gap-2">
            {inProgressElsewhere ? (
              <p className="text-sm text-sub">ውድድር እየተካሄደ ነው፤ ቀጣዩን ይጠብቁ።</p>
            ) : isHost ? (
              <>
                <button type="button" className="btn-primary" onClick={startPrivate} disabled={players.length < 2 || !online}>
                  ውድድሩን ጀምር
                </button>
                {players.length < 2 && <p className="text-xs text-sub">ኮዱን ለጓደኛዎ ይላኩ፤ ሲገቡ መጀመር ይችላሉ።</p>}
              </>
            ) : (
              <p className="text-sm text-sub">ክፍሉን የከፈተው ሰው እስኪጀምር ይጠብቁ።</p>
            )}
          </div>
        )}
        {phase === 'done' && myPlace && (
          <div className="flex flex-col items-center gap-2">
            <p className="text-xl font-semibold text-main" data-testid="race-place">
              {placeLabel(myPlace.place)} ከ{table.length} · {myPlace.wpm} WPM
            </p>
            {room.kind === 'quick' ? (
              <button type="button" className="btn-primary" onClick={onNextQuick}>
                ቀጣይ ውድድር
              </button>
            ) : isHost ? (
              <button type="button" className="btn-primary" onClick={startPrivate}>
                እንደገና ተወዳደሩ
              </button>
            ) : (
              <p className="text-sm text-sub">ክፍሉን የከፈተው ሰው ቀጣዩን ውድድር ሲጀምር ይጀምራል።</p>
            )}
          </div>
        )}
        {crowded && <p className="text-xs text-sub">በአንድ ክፍል እስከ {MAX_RACERS} ሰዎች ይወዳደራሉ።</p>}
      </div>

      <div className="space-y-2 rounded-2xl border border-sub-alt p-3 sm:p-4" data-testid="race-lanes">
        {lanes.map(({ player, color }) => {
          const p = progress.get(player.id);
          const share = p && p.total > 0 ? Math.min(1, p.chars / p.total) : 0;
          const you = player.id === profile.id;
          return <Lane key={player.id} name={you ? `${player.name} (እርስዎ)` : player.name} progress={share} color={color} you={you} wpm={p ? p.wpm : undefined} />;
        })}
        <div className="pt-4">
          <TypingArea
            ref={areaRef}
            text={session.text}
            input={session.input}
            language="amharic"
            onInput={session.handleInput}
            disabled={phase !== 'racing'}
            lines={3}
          />
        </div>
      </div>

      {table.some((s) => s.finishedMs !== null) && (
        <ol className="mx-auto max-w-md divide-y divide-sub-alt rounded-xl bg-sub-alt/40 p-3 text-sm" data-testid="race-standings">
          {table.map((s) => (
            <li key={s.id} className={`flex justify-between py-1.5 ${s.id === profile.id ? 'font-semibold text-main' : 'text-text'}`}>
              <span>
                {placeLabel(s.place)} · {s.name}
              </span>
              <span className="tabular-nums">{s.finishedMs !== null ? `${s.wpm} WPM · ${(s.finishedMs / 1000).toFixed(1)}ሰ` : 'እየተወዳደረ…'}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
