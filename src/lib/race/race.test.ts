import { describe, expect, it } from 'vitest';
import { cleanName, hostOf, isValidRoomCode, privateRoomCode, QUICK_SLOT_MS, quickRoom, roomPassage, standings } from './race';
import { memoryRaceProvider } from './providers';
import type { RaceMessage, RacePlayer } from './types';

describe('race rules', () => {
  it('puts people who join close together in the same quick race', () => {
    const a = quickRoom(QUICK_SLOT_MS * 10 + 1_000);
    const b = quickRoom(QUICK_SLOT_MS * 10 + 9_000);
    expect(a).toEqual(b);
    expect(a.startAt).toBeGreaterThan(QUICK_SLOT_MS * 10 + 9_000);
    // Too close to the start: the next race instead.
    expect(quickRoom(QUICK_SLOT_MS * 11 - 1_000).room).not.toBe(a.room);
  });

  it('gives everyone in a room the same passage, and a new one each round', () => {
    expect(roomPassage('ABCDE')).toBe(roomPassage('ABCDE'));
    expect(roomPassage('ABCDE', 1)).not.toBe(roomPassage('ABCDE', 0));
    expect(roomPassage('ABCDE').length).toBeGreaterThan(40);
  });

  it('makes readable private codes', () => {
    for (let i = 0; i < 50; i++) expect(isValidRoomCode(privateRoomCode())).toBe(true);
    expect(isValidRoomCode('AB0DE')).toBe(false);
  });

  it('ranks finishers by time, then the rest by distance', () => {
    const players: RacePlayer[] = [
      { id: 'a', name: 'A', joinedAt: 2 },
      { id: 'b', name: 'B', joinedAt: 1 },
      { id: 'c', name: 'C', joinedAt: 3 },
    ];
    const progress = new Map([
      ['a', { id: 'a', chars: 80, total: 80, wpm: 40, finishedMs: 30_000 }],
      ['b', { id: 'b', chars: 50, total: 80, wpm: 30, finishedMs: null }],
      ['c', { id: 'c', chars: 80, total: 80, wpm: 50, finishedMs: 25_000 }],
    ]);
    expect(standings(players, progress).map((s) => s.id)).toEqual(['c', 'a', 'b']);
    expect(hostOf(players)?.id).toBe('b');
  });

  it('accepts real names only', () => {
    expect(cleanName('  ሰላም   ተስፋ ')).toBe('ሰላም ተስፋ');
    expect(cleanName('a')).toBeNull();
    expect(cleanName('visit www.spam.com')).toBeNull();
  });

  it('passes presence and messages between racers', async () => {
    const provider = memoryRaceProvider();
    const seenByA: RacePlayer[][] = [];
    const messagesToB: RaceMessage[] = [];
    const a = await provider.join('r', { id: 'a', name: 'A', joinedAt: 1 }, { onPlayers: (p) => seenByA.push(p), onMessage: () => {} });
    const b = await provider.join('r', { id: 'b', name: 'B', joinedAt: 2 }, { onPlayers: () => {}, onMessage: (m) => messagesToB.push(m) });
    expect(seenByA.at(-1)?.map((p) => p.id)).toEqual(['a', 'b']);
    a.send({ type: 'start', at: 5, round: 0 });
    expect(messagesToB).toEqual([{ type: 'start', at: 5, round: 0 }]);
    b.leave();
    expect(seenByA.at(-1)?.map((p) => p.id)).toEqual(['a']);
  });
});
