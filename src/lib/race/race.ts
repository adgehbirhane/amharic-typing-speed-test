import { seededRandom } from '@/lib/daily';
import { racePassage } from '@/lib/typing/text';
import type { RacePlayer, RaceProgress } from './types';

/** Quick races start every 15 seconds: everyone who joins in the same window races together. */
export const QUICK_SLOT_MS = 15_000;
/** Countdown before a race starts. */
export const COUNTDOWN_MS = 4_000;
/** Most racers in one room. */
export const MAX_RACERS = 8;

export interface QuickRoom {
  room: string;
  startAt: number;
}

export function quickRoom(now: number): QuickRoom {
  let slot = Math.floor(now / QUICK_SLOT_MS);
  // Too close to the start to get ready: wait for the next race.
  if ((slot + 1) * QUICK_SLOT_MS - now < 5_000) slot += 1;
  return { room: `q${slot}`, startAt: (slot + 1) * QUICK_SLOT_MS + COUNTDOWN_MS };
}

/** A short code for a private room with friends, without letters that look alike. */
export function privateRoomCode(random: () => number = Math.random): string {
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 5; i++) code += alphabet[Math.floor(random() * alphabet.length)];
  return code;
}

export function isValidRoomCode(code: string): boolean {
  return /^[A-HJ-NP-Z2-9]{5}$/.test(code);
}

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Everyone in a room gets the same passage, worked out from the room name. */
export function roomPassage(room: string, round = 0): string {
  return racePassage('amharic', 'easy', seededRandom(hash(`${room}#${round}`)));
}

/** The host of a private room is whoever joined first (ties broken by id). */
export function hostOf(players: RacePlayer[]): RacePlayer | null {
  return [...players].sort((a, b) => a.joinedAt - b.joinedAt || a.id.localeCompare(b.id))[0] ?? null;
}

export interface Standing {
  id: string;
  name: string;
  chars: number;
  total: number;
  wpm: number;
  finishedMs: number | null;
  place: number;
}

/** Finished racers by time, then everyone else by how far they got. */
export function standings(players: RacePlayer[], progress: Map<string, RaceProgress>): Standing[] {
  const rows = players.map((p) => {
    const pr = progress.get(p.id);
    return { id: p.id, name: p.name, chars: pr?.chars ?? 0, total: pr?.total ?? 0, wpm: pr?.wpm ?? 0, finishedMs: pr?.finishedMs ?? null };
  });
  rows.sort((a, b) => {
    if (a.finishedMs !== null && b.finishedMs !== null) return a.finishedMs - b.finishedMs;
    if (a.finishedMs !== null) return -1;
    if (b.finishedMs !== null) return 1;
    return b.chars - a.chars;
  });
  return rows.map((r, i) => ({ ...r, place: i + 1 }));
}

/** A display name: trimmed, 2–20 characters, no links. */
export function cleanName(raw: string): string | null {
  const name = raw.replace(/\s+/g, ' ').trim().slice(0, 20);
  if (name.length < 2 || /https?:|www\.|\.(com|net|org|et)\b/i.test(name)) return null;
  return name;
}
