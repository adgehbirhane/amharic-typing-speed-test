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
import { defineText, useText } from '@/hooks/useText';

const TEXT = defineText(
  {
    place: (n: number) => `${n}ኛ`,
    of: (n: number) => `ከ${n}`,
    closedTitle: 'የቀጥታ ውድድር ገና አልተከፈተም',
    closedText: 'ከሌሎች ሰዎች ጋር በቀጥታ መወዳደር በቅርቡ ይመጣል። እስከዚያው ከኮምፒውተር ተወዳዳሪዎች ጋር ይወዳደሩ።',
    carRace: 'የመኪና ውድድር',
    nameTitle: 'ሌሎች የሚያዩት ስምዎ',
    nameText: 'ስምዎ በውድድሩ እና በዕለታዊ ሰንጠረዡ ላይ ይታያል።',
    quick: 'ፈጣን ውድድር',
    quickText: 'አሁን በመስመር ላይ ካሉ ሰዎች ጋር ይወዳደሩ። ውድድር በየ15 ሰከንዱ ይጀምራል።',
    race: 'ተወዳደር',
    friends: 'ከጓደኞች ጋር',
    friendsText: 'የግል ክፍል ፈጥረው ኮዱን ለጓደኞችዎ ይላኩ፤ ወይም የተላከልዎትን ኮድ ያስገቡ።',
    create: 'የግል ክፍል ፍጠር',
    code: 'ኮድ',
    join: 'ግባ',
    codeError: 'ኮዱ 5 ፊደላትና ቁጥሮች ነው።',
    name: 'ስም:',
    change: 'ቀይር',
    offline: 'ከኢንተርኔት ጋር አልተገናኙም። ውድድሩ ኢንተርኔት ይፈልጋል፤ ሲገናኙ እዚሁ ይቀጥሉ።',
    connectError: 'ከውድድሩ ጋር መገናኘት አልተቻለም። በይነመረብዎን አረጋግጠው እንደገና ይሞክሩ።',
    retry: 'እንደገና ሞክር',
    back: 'ተመለስ',
    roomCode: 'የክፍል ኮድ:',
    liveRace: 'የቀጥታ ውድድር',
    copied: 'ተቀድቷል!',
    share: 'ሊንኩን አጋራ',
    racers: (n: number) => `${n} ተወዳዳሪዎች`,
    leave: 'ውጣ',
    connecting: 'ከውድድሩ ጋር እየተገናኘ ነው…',
    waiting: 'ተወዳዳሪ እየጠበቅን ነው…',
    vsComputer: 'ከኮምፒውተር ጋር ይወዳደሩ',
    ready: 'ተዘጋጁ',
    inProgress: 'ውድድር እየተካሄደ ነው፤ ቀጣዩን ይጠብቁ።',
    start: 'ውድድሩን ጀምር',
    sendCode: 'ኮዱን ለጓደኛዎ ይላኩ፤ ሲገቡ መጀመር ይችላሉ።',
    waitHost: 'ክፍሉን የከፈተው ሰው እስኪጀምር ይጠብቁ።',
    next: 'ቀጣይ ውድድር',
    again: 'እንደገና ተወዳደሩ',
    waitHostNext: 'ክፍሉን የከፈተው ሰው ቀጣዩን ውድድር ሲጀምር ይጀምራል።',
    crowded: (n: number) => `በአንድ ክፍል እስከ ${n} ሰዎች ይወዳደራሉ።`,
    you: '(እርስዎ)',
    racing: 'እየተወዳደረ…',
    sec: 'ሰ',
  },
  {
    place: (n: number) => `${n}${n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th'}`,
    of: (n: number) => `of ${n}`,
    closedTitle: 'Live races are not open yet',
    closedText: 'Racing other people live is coming soon. Until then, race the computer.',
    carRace: 'Car race',
    nameTitle: 'The name others will see',
    nameText: 'Your name shows in races and on the daily leaderboard.',
    quick: 'Quick race',
    quickText: 'Race whoever is online now. A race starts every 15 seconds.',
    race: 'Race',
    friends: 'With friends',
    friendsText: 'Make a private room and send the code to friends, or enter a code you were sent.',
    create: 'Create a private room',
    code: 'Code',
    join: 'Join',
    codeError: 'The code is 5 letters and numbers.',
    name: 'Name:',
    change: 'Change',
    offline: 'You are offline. Races need the internet; carry on here once you are back online.',
    connectError: 'Could not connect to the race. Check your internet and try again.',
    retry: 'Try again',
    back: 'Back',
    roomCode: 'Room code:',
    liveRace: 'Live race',
    copied: 'Copied!',
    share: 'Share link',
    racers: (n: number) => `${n} racers`,
    leave: 'Leave',
    connecting: 'Connecting to the race…',
    waiting: 'Waiting for racers…',
    vsComputer: 'Race the computer',
    ready: 'Get ready',
    inProgress: 'A race is under way; wait for the next one.',
    start: 'Start the race',
    sendCode: 'Send the code to a friend; you can start once they join.',
    waitHost: 'Wait for the person who made the room to start.',
    next: 'Next race',
    again: 'Race again',
    waitHostNext: 'The next race starts when the room maker starts it.',
    crowded: (n: number) => `Up to ${n} people can race in one room.`,
    you: '(you)',
    racing: 'Racing…',
    sec: 's',
  },
);


const COLORS = ['#4fd1a1', '#3b82f6', '#f59e0b', '#a855f7', '#ef4444', '#14b8a6', '#f97316', '#ec4899'];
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


export function LiveRace({ provider = raceProvider(), profile: profileOverride }: { provider?: RaceProvider; profile?: Profile }) {
  const T = useText(TEXT);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [room, setRoom] = useState<Room | null>(null);
  const [roomKey, setRoomKey] = useState(0);
  const [joinCode, setJoinCode] = useState('');
  const [codeError, setCodeError] = useState(false);
  const online = useOnline();

  useEffect(() => {
    setProfile(profileOverride ?? getProfile());
    // A shared link: /games/live-race?room=CODE
    const code = new URLSearchParams(window.location.search).get('room')?.toUpperCase() ?? '';
    if (isValidRoomCode(code)) setJoinCode(code);
  }, [profileOverride]);

  if (!profile) return null;

  if (!provider.available) {
    return (
      <div className="mx-auto max-w-xl panel text-center" data-testid="race-unavailable">
        <Icon name="car" motion="enter" size={36} className="mx-auto text-main" />
        <h2 className="mt-3 text-lg font-semibold text-text">{T.closedTitle}</h2>
        <p className="mt-2 text-sm text-sub">{T.closedText}</p>
        <Link href="/games/car-race" className="btn-primary mt-5 inline-flex">
          {T.carRace}
        </Link>
      </div>
    );
  }

  if (!profile.name) {
    return (
      <div className="mx-auto max-w-md panel">
        <h2 className="mb-1 text-lg font-semibold text-text">{T.nameTitle}</h2>
        <p className="mb-4 text-sm text-sub">{T.nameText}</p>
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
      <section className="panel">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-text">
          <Icon name="zap" motion="enter" size={20} className="text-main" /> {T.quick}
        </h2>
        <p className="mt-2 text-sm text-sub">{T.quickText}</p>
        <button type="button" className="btn-primary mt-4" disabled={!online} onClick={() => setRoom({ name: 'quick', kind: 'quick' })}>
          {T.race}
        </button>
      </section>
      <section className="panel">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-text">
          <Icon name="swords" motion="enter" size={20} className="text-main" /> {T.friends}
        </h2>
        <p className="mt-2 text-sm text-sub">{T.friendsText}</p>
        <button
          type="button"
          className="btn-secondary mt-4"
          disabled={!online}
          onClick={() => {
            const code = privateRoomCode();
            setRoom({ name: `p${code}`, kind: 'private', code });
          }}
        >
          {T.create}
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
            placeholder={T.code}
            className="w-28 rounded-lg border border-sub-alt bg-transparent px-3 py-2 font-mono uppercase tracking-widest text-text outline-none focus:border-main"
          />
          <button type="submit" className="btn-secondary" disabled={!online}>
            {T.join}
          </button>
        </form>
        {codeError && <p className="mt-2 text-xs text-error">{T.codeError}</p>}
      </section>
      <p className="text-xs text-sub sm:col-span-2">
        {T.name} <span className="text-text">{profile.name}</span> ·{' '}
        <button type="button" className="underline hover:text-text" onClick={() => setProfile({ ...profile, name: '' })}>
          {T.change}
        </button>
      </p>
    </div>
  );
}

function OfflineNotice({ className = '' }: { className?: string }) {
  const T = useText(TEXT);
  return (
    <p role="status" className={`rounded-xl border border-error/40 bg-error/10 px-4 py-3 text-sm text-text ${className}`} data-testid="race-offline">
      {T.offline}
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
  const T = useText(TEXT);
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
        if (!cancelled) setError('connect');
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
      <div className="mx-auto max-w-xl panel text-center">
        <p className="text-sm text-text" role="alert">
          {error === 'connect' ? T.connectError : error}
        </p>
        <div className="mt-4 flex justify-center gap-2">
          <button type="button" className="btn-primary" onClick={onRetry}>
            {T.retry}
          </button>
          <button type="button" className="btn-secondary" onClick={onLeave}>
            {T.back}
          </button>
        </div>
      </div>
    );
  }

  const shareLink = room.code && typeof window !== 'undefined' ? `${window.location.origin}/games/live-race?room=${room.code}` : '';

  return (
    <div className="mx-auto max-w-4xl space-y-4" data-testid="race-room">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm text-sub">
          {room.kind === 'private' ? (
            <>
              {T.roomCode} <span className="font-mono text-lg font-semibold tracking-widest text-main" data-testid="room-code">{room.code}</span>
              {shareLink && (
                <button
                  type="button"
                  className="ml-3 underline hover:text-text"
                  onClick={async () => {
                    try {
                      if (navigator.share) await navigator.share({ url: shareLink, title: T.liveRace });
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
                  {copied ? T.copied : T.share}
                </button>
              )}
            </>
          ) : (
            T.quick
          )}
          {connected && <span className="ml-3">· {T.racers(players.length)}</span>}
        </div>
        <button type="button" className="btn-secondary" onClick={onLeave}>
          {T.leave}
        </button>
      </div>

      {!online && <OfflineNotice />}

      <div className="min-h-8 text-center" aria-live="polite" data-testid="race-status">
        {!connected && (
          <p className="flex items-center justify-center gap-2 text-sm text-sub">
            <span className="h-3 w-3 animate-spin rounded-full border-2 border-sub border-t-main motion-reduce:animate-none" aria-hidden="true" />
            {T.connecting}
          </p>
        )}
        {connected && phase === 'countdown' && room.kind === 'quick' && players.length < 2 && (
          <p className="text-sm text-sub">
            {T.waiting} {Math.max(0, Math.ceil(remaining / 1000))}
            {emptyTries >= 2 && (
              <>
                {' '}· <Link href="/games/car-race" className="underline hover:text-text">{T.vsComputer}</Link>
              </>
            )}
          </p>
        )}
        {connected && phase === 'countdown' && (room.kind === 'private' || players.length >= 2) && (
          <p className="text-3xl font-semibold tabular-nums text-main">{remaining > 3000 ? T.ready : Math.max(1, Math.ceil(remaining / 1000))}</p>
        )}
        {connected && phase === 'waiting' && room.kind === 'private' && (
          <div className="flex flex-col items-center gap-2">
            {inProgressElsewhere ? (
              <p className="text-sm text-sub">{T.inProgress}</p>
            ) : isHost ? (
              <>
                <button type="button" className="btn-primary" onClick={startPrivate} disabled={players.length < 2 || !online}>
                  {T.start}
                </button>
                {players.length < 2 && <p className="text-xs text-sub">{T.sendCode}</p>}
              </>
            ) : (
              <p className="text-sm text-sub">{T.waitHost}</p>
            )}
          </div>
        )}
        {phase === 'done' && myPlace && (
          <div className="flex flex-col items-center gap-2">
            <p className="text-xl font-semibold text-main" data-testid="race-place">
              {T.place(myPlace.place)} {T.of(table.length)} · {myPlace.wpm} WPM
            </p>
            {room.kind === 'quick' ? (
              <button type="button" className="btn-primary" onClick={onNextQuick}>
                {T.next}
              </button>
            ) : isHost ? (
              <button type="button" className="btn-primary" onClick={startPrivate}>
                {T.again}
              </button>
            ) : (
              <p className="text-sm text-sub">{T.waitHostNext}</p>
            )}
          </div>
        )}
        {crowded && <p className="text-xs text-sub">{T.crowded(MAX_RACERS)}</p>}
      </div>

      <div className="space-y-2 rounded-2xl border border-sub-alt p-3 sm:p-4" data-testid="race-lanes">
        {lanes.map(({ player, color }) => {
          const p = progress.get(player.id);
          const share = p && p.total > 0 ? Math.min(1, p.chars / p.total) : 0;
          const you = player.id === profile.id;
          return <Lane key={player.id} name={you ? `${player.name} ${T.you}` : player.name} progress={share} color={color} you={you} wpm={p ? p.wpm : undefined} />;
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
                {T.place(s.place)} · {s.name}
              </span>
              <span className="tabular-nums">{s.finishedMs !== null ? `${s.wpm} WPM · ${(s.finishedMs / 1000).toFixed(1)}${T.sec}` : T.racing}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
