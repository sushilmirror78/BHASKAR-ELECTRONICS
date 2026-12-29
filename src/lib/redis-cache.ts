import { createHash } from "crypto";

const TTL_SECONDS = 60;
const MEMORY_LIMIT = 100;
const memoryCache = new Map<string, { value: unknown; expiresAt: number }>();

function redisConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL?.replace(/\/$/, "");
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url, token } : null;
}

async function command<T>(...args: Array<string | number>): Promise<T | null> {
  const config = redisConfig();
  if (!config) return null;
  try {
    const response = await fetch(config.url, {
      method: "POST",
      headers: { Authorization: `Bearer ${config.token}`, "Content-Type": "application/json" },
      body: JSON.stringify(args),
      cache: "no-store",
      signal: AbortSignal.timeout(1500),
    });
    if (!response.ok) return null;
    const data = await response.json() as { result?: T };
    return data.result ?? null;
  } catch {
    return null;
  }
}

export async function getCached<T>(key: string): Promise<T | null> {
  const redisValue = await command<string>("GET", key);
  if (typeof redisValue === "string") {
    try { return JSON.parse(redisValue) as T; } catch { return null; }
  }
  const memory = memoryCache.get(key);
  if (!memory || memory.expiresAt <= Date.now()) {
    memoryCache.delete(key);
    return null;
  }
  return memory.value as T;
}

export async function setCached<T>(key: string, value: T, ttlSeconds = TTL_SECONDS): Promise<void> {
  memoryCache.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 });
  if (memoryCache.size > MEMORY_LIMIT) {
    const oldest = memoryCache.keys().next().value;
    if (oldest) memoryCache.delete(oldest);
  }
  await command("SET", key, JSON.stringify(value), "EX", ttlSeconds);
}

export async function deleteCached(...keys: string[]): Promise<void> {
  keys.forEach((key) => memoryCache.delete(key));
  if (keys.length) await command("DEL", ...keys);
}

export async function redisRateLimit(key: string, maxRequests: number, windowMs: number): Promise<{ allowed: boolean; retryAfterSec: number } | null> {
  const config = redisConfig();
  if (!config) return null;
  const script = "local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('PEXPIRE',KEYS[1],ARGV[2]); end; local ttl=redis.call('PTTL',KEYS[1]); return {n,ttl}";
  const opaqueKey = createHash("sha256").update(key).digest("hex").slice(0, 32);
  try {
    const response = await fetch(config.url, {
      method: "POST",
      headers: { Authorization: `Bearer ${config.token}`, "Content-Type": "application/json" },
      body: JSON.stringify(["EVAL", script, "1", `be:rate:${opaqueKey}`, String(maxRequests), String(windowMs)]),
      cache: "no-store",
      signal: AbortSignal.timeout(1500),
    });
    if (!response.ok) return null;
    const payload = await response.json() as { result?: [number, number] };
    if (!Array.isArray(payload.result)) return null;
    const [count, ttlMs] = payload.result;
    return { allowed: count <= maxRequests, retryAfterSec: count <= maxRequests ? 0 : Math.max(1, Math.ceil(ttlMs / 1000)) };
  } catch {
    return null;
  }
}

export const PUBLIC_SETTINGS_CACHE_KEY = "be:public:settings:v1";
export const PUBLIC_SERVICES_CACHE_KEY = "be:public:services:v1";
