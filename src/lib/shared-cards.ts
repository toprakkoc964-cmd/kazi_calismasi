import { StudyCard } from "@/types/card";

const REDIS_KEY = "arkeo:shared_cards_v1";
const MAX_SHARED_CARDS = 200;

declare global {
  // eslint-disable-next-line no-var
  var __arkeoSharedCards: StudyCard[] | undefined;
}

export function getRedisCredentials(): { url: string; token: string } | null {
  const url = (
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL ||
    ""
  ).trim();
  const token = (
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    ""
  ).trim();
  if (!url || !token) return null;
  return { url: url.replace(/\/$/, ""), token };
}

async function redisExec(
  url: string,
  token: string,
  command: (string | number)[]
): Promise<unknown> {
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Redis error ${res.status}`);
  const data = (await res.json()) as { result?: unknown };
  return data.result;
}

function getMemoryCards(): StudyCard[] {
  if (!globalThis.__arkeoSharedCards) {
    globalThis.__arkeoSharedCards = [];
  }
  return globalThis.__arkeoSharedCards;
}

/**
 * Returns all AI-generated cards shared across all visitors (newest first).
 */
export async function getSharedCards(): Promise<{
  cards: StudyCard[];
  persistent: boolean;
}> {
  const creds = getRedisCredentials();

  if (creds) {
    try {
      const rawList = await redisExec(creds.url, creds.token, [
        "LRANGE",
        REDIS_KEY,
        0,
        MAX_SHARED_CARDS - 1,
      ]);
      if (Array.isArray(rawList)) {
        const parsed: StudyCard[] = [];
        for (const item of rawList) {
          try {
            const card =
              typeof item === "string"
                ? (JSON.parse(item) as StudyCard)
                : (item as StudyCard);
            if (card && card.id && card.title) {
              parsed.push(card);
            }
          } catch {
            continue;
          }
        }
        return { cards: parsed, persistent: true };
      }
    } catch (err) {
      console.error("Shared cards Redis read error:", err);
    }
  }

  return { cards: [...getMemoryCards()], persistent: false };
}

/**
 * Saves newly generated AI cards to the shared pool so every device sees them.
 */
export async function saveSharedCards(newCards: StudyCard[]): Promise<void> {
  if (!newCards || newCards.length === 0) return;

  // Always update in-memory mirror too
  const mem = getMemoryCards();
  const existingIds = new Set(mem.map((c) => c.id));
  for (const c of [...newCards].reverse()) {
    if (!existingIds.has(c.id)) {
      mem.unshift(c);
      existingIds.add(c.id);
    }
  }
  if (mem.length > MAX_SHARED_CARDS) {
    mem.length = MAX_SHARED_CARDS;
  }

  const creds = getRedisCredentials();
  if (!creds) return;

  try {
    // Push newest cards to the front of the Redis list
    const serialized = [...newCards].reverse().map((c) => JSON.stringify(c));
    await redisExec(creds.url, creds.token, ["LPUSH", REDIS_KEY, ...serialized]);
    await redisExec(creds.url, creds.token, [
      "LTRIM",
      REDIS_KEY,
      0,
      MAX_SHARED_CARDS - 1,
    ]);
  } catch (err) {
    console.error("Shared cards Redis write error:", err);
  }
}
