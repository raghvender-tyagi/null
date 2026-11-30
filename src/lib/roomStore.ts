import type { RoomState } from "@/types/game";

const ROOM_TTL_SECONDS = 60 * 60 * 24; // 24 hours
const KEY_PREFIX = "ttt:room:";

const globalForRooms = globalThis as typeof globalThis & {
  __ticTacToeRooms?: Map<string, RoomState>;
};

const memoryStore =
  globalForRooms.__ticTacToeRooms ?? new Map<string, RoomState>();
if (!globalForRooms.__ticTacToeRooms) {
  globalForRooms.__ticTacToeRooms = memoryStore;
}

function getRedisConfig(): { url: string; token: string } | null {
  const url =
    process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token =
    process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    return { url: url.replace(/\/$/, ""), token };
  }
  return null;
}

export function isPersistentStoreConfigured(): boolean {
  return getRedisConfig() !== null;
}

export async function getRoom(code: string): Promise<RoomState | null> {
  const normalized = code.trim().toUpperCase();
  const redis = getRedisConfig();

  if (redis) {
    const res = await fetch(
      `${redis.url}/get/${encodeURIComponent(KEY_PREFIX + normalized)}`,
      {
        headers: { Authorization: `Bearer ${redis.token}` },
        cache: "no-store",
      },
    );
    if (!res.ok) {
      throw new Error(`Redis GET failed with status ${res.status}`);
    }
    const data = (await res.json()) as { result: string | null };
    if (!data.result) return null;
    return JSON.parse(data.result) as RoomState;
  }

  return memoryStore.get(normalized) ?? null;
}

export async function saveRoom(room: RoomState): Promise<void> {
  const normalized = room.code.trim().toUpperCase();
  const redis = getRedisConfig();

  if (redis) {
    const key = encodeURIComponent(KEY_PREFIX + normalized);
    const value = encodeURIComponent(JSON.stringify(room));
    const res = await fetch(
      `${redis.url}/set/${key}/${value}?EX=${ROOM_TTL_SECONDS}`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${redis.token}` },
        cache: "no-store",
      },
    );
    if (!res.ok) {
      throw new Error(`Redis SET failed with status ${res.status}`);
    }
    return;
  }

  memoryStore.set(normalized, room);
}

const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateRoomCode(length = 6): string {
  let code = "";
  for (let i = 0; i < length; i++) {
    code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  }
  return code;
}
