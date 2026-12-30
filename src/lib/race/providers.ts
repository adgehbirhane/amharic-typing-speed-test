import { getSupabase, SUPABASE_ANON_KEY, SUPABASE_URL, supabaseConfigured } from '@/lib/supabase/config';
import type { RaceConnection, RaceHandlers, RaceMessage, RacePlayer, RaceProvider } from './types';

let clockOffset: number | null = null;

/** Difference between the server's clock and this device's, from the Date header of one request. */
async function measureOffset(): Promise<number> {
  if (clockOffset !== null) return clockOffset;
  try {
    const sent = Date.now();
    const response = await fetch(`${SUPABASE_URL}/rest/v1/`, { method: 'HEAD', headers: { apikey: SUPABASE_ANON_KEY }, cache: 'no-store' });
    const received = Date.now();
    const server = Date.parse(response.headers.get('date') ?? '');
    // The header has whole seconds, so aim for the middle of that second.
    clockOffset = Number.isFinite(server) ? server + 500 - (sent + received) / 2 : 0;
  } catch {
    clockOffset = 0;
  }
  return clockOffset;
}

/** Live races over Supabase Realtime: presence says who is in the room, broadcast carries progress. */
export const supabaseRaceProvider: RaceProvider = {
  get available() {
    return supabaseConfigured();
  },
  async serverNow() {
    return Date.now() + (await measureOffset());
  },
  async join(room, me, handlers) {
    const db = await getSupabase();
    if (!db) throw new Error('Live races are not set up on this site yet.');
    const channel = db.channel(`race:${room}`, { config: { presence: { key: me.id }, broadcast: { self: false } } });
    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState<RacePlayer>();
        const players = Object.values(state)
          .map((entries) => entries[0])
          .filter((p): p is RacePlayer & { presence_ref: string } => !!p && typeof p.id === 'string')
          .map(({ id, name, joinedAt }) => ({ id, name, joinedAt }));
        handlers.onPlayers(players);
      })
      .on('broadcast', { event: 'race' }, ({ payload }) => handlers.onMessage(payload as RaceMessage));
    await new Promise<void>((resolve, reject) => {
      channel.subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track(me);
          resolve();
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          reject(new Error(status));
        }
      });
    });
    return {
      send: (message) => {
        void channel.send({ type: 'broadcast', event: 'race', payload: message });
      },
      leave: () => {
        void channel.untrack();
        void db.removeChannel(channel);
      },
    };
  },
};

/** Races between connections in the same page: used by the tests. */
export function memoryRaceProvider(): RaceProvider & { now: number } {
  const rooms = new Map<string, Set<{ me: RacePlayer; handlers: RaceHandlers }>>();
  const provider = {
    available: true,
    now: 0,
    async serverNow() {
      return provider.now || Date.now();
    },
    async join(room: string, me: RacePlayer, handlers: RaceHandlers): Promise<RaceConnection> {
      const members = rooms.get(room) ?? new Set();
      rooms.set(room, members);
      const entry = { me, handlers };
      members.add(entry);
      const sync = () => {
        const players = [...members].map((m) => m.me);
        for (const m of members) m.handlers.onPlayers(players);
      };
      sync();
      return {
        send: (message) => {
          for (const m of members) if (m !== entry) m.handlers.onMessage(message);
        },
        leave: () => {
          members.delete(entry);
          sync();
        },
      };
    },
  };
  return provider;
}

export function raceProvider(): RaceProvider {
  return supabaseRaceProvider;
}
