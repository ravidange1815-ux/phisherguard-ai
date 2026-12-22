interface RateLimitEntry {
  timestamps: number[];
}

const WINDOW_MS = 60_000; // 1 minute
const MAX_REQUESTS = 15;

const store = new Map<string, RateLimitEntry>();

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "127.0.0.1";
}

export function checkRateLimit(request: Request): {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
} {
  const ip = getClientIp(request);
  const now = Date.now();
  const cutoff = now - WINDOW_MS;

  const entry = store.get(ip) ?? { timestamps: [] };
  entry.timestamps = entry.timestamps.filter((ts) => ts > cutoff);

  if (entry.timestamps.length >= MAX_REQUESTS) {
    const oldest = entry.timestamps[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + WINDOW_MS - now) / 1000));
    store.set(ip, entry);
    return { allowed: false, remaining: 0, retryAfterSec };
  }

  entry.timestamps.push(now);
  store.set(ip, entry);

  // Periodic lightweight cleanup to prevent unbounded memory growth
  if (store.size > 500) {
    for (const [key, val] of store.entries()) {
      if (val.timestamps.every((ts) => ts <= cutoff)) {
        store.delete(key);
      }
    }
  }

  return {
    allowed: true,
    remaining: MAX_REQUESTS - entry.timestamps.length,
    retryAfterSec: 0,
  };
}
