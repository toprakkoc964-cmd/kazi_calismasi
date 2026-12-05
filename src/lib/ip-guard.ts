import { NextRequest } from "next/server";

interface IpGuardState {
  ips: Set<string>;
  locked: boolean;
}

declare global {
  // eslint-disable-next-line no-var
  var __arkeoIpGuard: IpGuardState | undefined;
}

function getMemoryState(): IpGuardState {
  if (!globalThis.__arkeoIpGuard) {
    globalThis.__arkeoIpGuard = {
      ips: new Set<string>(),
      locked: false,
    };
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

function getLockThreshold(): number {
  const parsed = Number(process.env.LOCK_AT_UNIQUE_IPS || "3");
  return Number.isFinite(parsed) && parsed >= 1 ? Math.floor(parsed) : 3;
}

async function upstashCommand(
  baseUrl: string,
  token: string,
  command: string[]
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

/**
 * Tracks distinct client IPs and permanently locks AI API access once
 * `LOCK_AT_UNIQUE_IPS` (default: 3) distinct IPs have been observed.
 *
 * Uses Upstash Redis (Vercel Storage) when UPSTASH_REDIS_REST_URL and
 * UPSTASH_REDIS_REST_TOKEN are configured, and falls back to server-instance
 * memory otherwise.
 */
export async function checkAndRecordIp(req: NextRequest): Promise<IpGuardResult> {
  const threshold = getLockThreshold();
  const ip = extractClientIp(req);

  const redisUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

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

  // Fallback: in-memory per serverless instance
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
