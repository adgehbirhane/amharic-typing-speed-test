/** Someone in a race room. */
export interface RacePlayer {
  id: string;
  name: string;
  joinedAt: number;
}

export interface RaceProgress {
  id: string;
  /** Characters typed correctly so far. */
  chars: number;
  total: number;
  wpm: number;
  /** Milliseconds from the start to the finish, once finished. */
  finishedMs: number | null;
}

export type RaceMessage = { type: 'start'; at: number; round: number } | ({ type: 'progress'; round: number } & RaceProgress);

export interface RaceHandlers {
  onPlayers: (players: RacePlayer[]) => void;
  onMessage: (message: RaceMessage) => void;
}

export interface RaceConnection {
  send: (message: RaceMessage) => void;
  leave: () => void;
}

/**
 * How racers find each other. Live races need a realtime server; this is the
 * seam for it (Supabase Realtime in production, an in-memory bus in tests).
 */
export interface RaceProvider {
  readonly available: boolean;
  /** Current time by the server's clock, so everyone starts together. */
  serverNow: () => Promise<number>;
  join: (room: string, me: RacePlayer, handlers: RaceHandlers) => Promise<RaceConnection>;
}
