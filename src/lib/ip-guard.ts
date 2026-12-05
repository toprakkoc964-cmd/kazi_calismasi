import { NextRequest } from "next/server";

interface IpGuardState {
  ips: Set<string>;
  locked: boolean;
  lastCallByIp: Map<string, number>;
  windowCallsByIp: Map<string, number[]>;
  inFlightByIp: Set<string>;
  dailyDate: string;
  dailyCount: number;
}

declare global {
  // eslint-disable-next-line no-var
  var __arkeoIpGuard: IpGuardState | undefined;
}

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10); // YYYY-MM-DD (UTC)
}

function getMemoryState(): IpGuardState {
  if (!globalThis.__arkeoIpGuard) {
    globalThis.__arkeoIpGuard = {
      ips: new Set<string>(),
      locked: false,
      lastCallByIp: new Map<string, number>(),
      windowCallsByIp: new Map<string, number[]>(),
      inFlightByIp: new Set<string>(),
      dailyDate: getTodayKey(),
      dailyCount: 0,
    };
  }
  const today = getTodayKey();
  if (globalThis.__arkeoIpGuard.dailyDate !== today) {
    globalThis.__arkeoIpGuard.dailyDate = today;
    globalThis.__arkeoIpGuard.dailyCount = 0;
  }
  return globalThis.__arkeoIpGuard;
}

export function extractClientIp(req: NextRequest): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}

function envInt(name: string, fallback: number, min = 1): number {
  const parsed = Number(process.env[name] || String(fallback));
  return Number.isFinite(parsed) && parsed >= min ? Math.floor(parsed) : fallback;
}

async function upstashCommand(
  baseUrl: string,
  token: string,
  command: (string | number)[]
): Promise<unknown> {
  const res = await fetch(`${baseUrl.replace(/\/$/, "")}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Upstash error ${res.status}`);
  const data = (await res.json()) as { result?: unknown };
  return data.result;
}

export interface IpGuardResult {
  allowed: boolean;
  locked: boolean;
  uniqueIpCount: number;
  threshold: number;
  persistent: boolean;
}

export interface AiAccessResult {
  allowed: boolean;
  status: 200 | 403 | 429;
  errorCode?: "API_LOCKED" | "RATE_LIMITED" | "DAILY_LIMIT";
  message?: string;
  retryAfterSeconds?: number;
  release: () => void;
}

/**
 * 1) 3-IP Kill-Switch: Tracks distinct client IPs and locks AI access once
 *    LOCK_AT_UNIQUE_IPS (default: 3) distinct IPs are observed.
 */
export async function checkAndRecordIp(req: NextRequest): Promise<IpGuardResult> {
  const threshold = envInt("LOCK_AT_UNIQUE_IPS", 3, 1);
  const ip = extractClientIp(req);

  const redisUrl = (
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL ||
    ""
  ).trim();
  const redisToken = (
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    ""
  ).trim();

  if (redisUrl && redisToken) {
    try {
      const alreadyLocked = await upstashCommand(redisUrl, redisToken, [
        "GET",
        "arkeo:api_locked",
      ]);

      if (alreadyLocked === "1") {
        const countRaw = await upstashCommand(redisUrl, redisToken, [
          "SCARD",
          "arkeo:unique_ips",
        ]);
        return {
          allowed: false,
          locked: true,
          uniqueIpCount: Number(countRaw) || threshold,
          threshold,
          persistent: true,
        };
      }

      if (ip !== "unknown") {
        await upstashCommand(redisUrl, redisToken, ["SADD", "arkeo:unique_ips", ip]);
      }

      const countRaw = await upstashCommand(redisUrl, redisToken, [
        "SCARD",
        "arkeo:unique_ips",
      ]);
      const count = Number(countRaw) || 0;

      if (count >= threshold) {
        await upstashCommand(redisUrl, redisToken, ["SET", "arkeo:api_locked", "1"]);
        return {
          allowed: false,
          locked: true,
          uniqueIpCount: count,
          threshold,
          persistent: true,
        };
      }

      return {
        allowed: true,
        locked: false,
        uniqueIpCount: count,
        threshold,
        persistent: true,
      };
    } catch (err) {
      console.error("IP guard Redis fallback:", err);
    }
  }

  const state = getMemoryState();
  if (state.locked) {
    return {
      allowed: false,
      locked: true,
      uniqueIpCount: state.ips.size,
      threshold,
      persistent: false,
    };
  }

  if (ip !== "unknown") {
    state.ips.add(ip);
  }

  if (state.ips.size >= threshold) {
    state.locked = true;
    return {
      allowed: false,
      locked: true,
      uniqueIpCount: state.ips.size,
      threshold,
      persistent: false,
    };
  }

  return {
    allowed: true,
    locked: false,
    uniqueIpCount: state.ips.size,
    threshold,
    persistent: false,
  };
}

/**
 * 2) Anti-Spam & Cost Shield for all AI endpoints:
 *    - Enforces the 3-IP kill-switch
 *    - Blocks concurrent parallel spam from the same IP
 *    - Enforces cooldown between requests (default: 8s)
 *    - Enforces sliding 10-minute window limit per IP (default: 6 calls / 10m)
 *    - Enforces global daily hard cap (default: 40 calls / day)
 */
export async function guardAiEndpoint(req: NextRequest): Promise<AiAccessResult> {
  const noop = () => {};

  const ipGuard = await checkAndRecordIp(req);
  if (!ipGuard.allowed) {
    return {
      allowed: false,
      status: 403,
      errorCode: "API_LOCKED",
      message:
        "Güvenlik limiti aşıldı (farklı IP sınırı). API erişimi otomatik olarak kapatıldı.",
      release: noop,
    };
  }

  const ip = extractClientIp(req);
  const cooldownSec = envInt("AI_COOLDOWN_SECONDS", 3, 1);
  const maxPer10Min = envInt("AI_MAX_PER_10MIN", 15, 1);
  const maxPerDay = envInt("AI_MAX_PER_DAY", 50, 1);

  const redisUrl = (
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL ||
    ""
  ).trim();
  const redisToken = (
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    ""
  ).trim();

  // Persistent Redis rate limiting when Upstash is configured
  if (redisUrl && redisToken) {
    try {
      const today = getTodayKey();
      const cooldownKey = `arkeo:cd:${ip}`;
      const windowKey = `arkeo:win:${ip}`;
      const dailyKey = `arkeo:day:${today}`;

      // 1. Burst cooldown check
      const cdSet = await upstashCommand(redisUrl, redisToken, [
        "SET",
        cooldownKey,
        "1",
        "EX",
        cooldownSec,
        "NX",
      ]);
      if (cdSet !== "OK") {
        return {
          allowed: false,
          status: 429,
          errorCode: "RATE_LIMITED",
          retryAfterSeconds: cooldownSec,
          message: `Çok hızlı istek gönderildi. Lütfen ${cooldownSec} saniye bekleyip tekrar dene.`,
          release: noop,
        };
      }

      // 2. 10-minute window check
      const winCount = Number(
        await upstashCommand(redisUrl, redisToken, ["INCR", windowKey])
      );
      if (winCount === 1) {
        await upstashCommand(redisUrl, redisToken, ["EXPIRE", windowKey, 600]);
      }
      if (winCount > maxPer10Min) {
        return {
          allowed: false,
          status: 429,
          errorCode: "RATE_LIMITED",
          retryAfterSeconds: 60,
          message:
            "Kısa sürede çok fazla AI isteği yapıldı. Lütfen birkaç dakika sonra tekrar dene.",
          release: noop,
        };
      }

      // 3. Global daily cap
      const dayCount = Number(
        await upstashCommand(redisUrl, redisToken, ["INCR", dailyKey])
      );
      if (dayCount === 1) {
        await upstashCommand(redisUrl, redisToken, ["EXPIRE", dailyKey, 90000]);
      }
      if (dayCount > maxPerDay) {
        return {
          allowed: false,
          status: 429,
          errorCode: "DAILY_LIMIT",
          message:
            "Günlük AI üretim kotasına ulaşıldı. Hazır kartlar ve geçmiş sorularla çalışmaya devam edebilirsin.",
          release: noop,
        };
      }

      return { allowed: true, status: 200, release: noop };
    } catch (err) {
      console.error("Rate limit Redis fallback:", err);
    }
  }

  // In-memory rate limiting (works immediately with zero setup)
  const state = getMemoryState();
  const now = Date.now();

  // 1. Concurrent request block (stops rapid double-clicks / parallel bots)
  if (state.inFlightByIp.has(ip)) {
    return {
      allowed: false,
      status: 429,
      errorCode: "RATE_LIMITED",
      retryAfterSeconds: cooldownSec,
      message: "Önceki AI isteği henüz tamamlanmadı, lütfen bekle.",
      release: noop,
    };
  }

  // 2. Cooldown check
  const lastCall = state.lastCallByIp.get(ip) || 0;
  const elapsedSec = (now - lastCall) / 1000;
  if (elapsedSec < cooldownSec) {
    const wait = Math.ceil(cooldownSec - elapsedSec);
    return {
      allowed: false,
      status: 429,
      errorCode: "RATE_LIMITED",
      retryAfterSeconds: wait,
      message: `Çok hızlı istek gönderildi. Lütfen ${wait} saniye bekle.`,
      release: noop,
    };
  }

  // 3. Sliding 10-minute per-IP window
  const tenMinAgo = now - 10 * 60 * 1000;
  const recent = (state.windowCallsByIp.get(ip) || []).filter((ts) => ts > tenMinAgo);
  if (recent.length >= maxPer10Min) {
    return {
      allowed: false,
      status: 429,
      errorCode: "RATE_LIMITED",
      retryAfterSeconds: 60,
      message:
        "10 dakika içinde maksimum AI isteğine ulaşıldı. Biraz sonra tekrar dene.",
      release: noop,
    };
  }

  // 4. Global daily hard cap
  if (state.dailyCount >= maxPerDay) {
    return {
      allowed: false,
      status: 429,
      errorCode: "DAILY_LIMIT",
      message:
        "Günlük AI üretim kotasına ulaşıldı. Mevcut kartlarla çalışmaya devam edebilirsin.",
      release: noop,
    };
  }

  // Record accepted request
  state.inFlightByIp.add(ip);
  state.lastCallByIp.set(ip, now);
  recent.push(now);
  state.windowCallsByIp.set(ip, recent);
  state.dailyCount += 1;

  return {
    allowed: true,
    status: 200,
    release: () => {
      state.inFlightByIp.delete(ip);
    },
  };
}
