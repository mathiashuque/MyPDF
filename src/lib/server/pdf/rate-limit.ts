/**
 * Best-effort, per-instance request throttle. This is NOT reliable global
 * rate limiting: serverless Functions can run as multiple concurrent
 * instances with independent memory, and this state is lost on cold start.
 * It only raises the bar against a single instance being hammered by one
 * client; it does not protect against distributed abuse. A durable, shared
 * store (e.g. Redis/Upstash) would be required for real rate limiting, which
 * is out of scope for this single-app deployment.
 */

type Bucket = { count: number; windowStart: number }

const WINDOW_MS = 60_000
const MAX_REQUESTS_PER_WINDOW = 20

/**
 * Upper bound on distinct client keys tracked at once, so an instance that
 * happens to see many unique IPs before a cold start can't grow this map
 * without bound in the meantime.
 */
const MAX_TRACKED_CLIENTS = 5_000

const buckets = new Map<string, Bucket>()

function clientKey(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for")
  return forwardedFor?.split(",")[0]?.trim() || "unknown"
}

/** Drops buckets whose window has already expired. */
function pruneExpired(now: number): void {
  for (const [key, bucket] of buckets) {
    if (now - bucket.windowStart > WINDOW_MS) {
      buckets.delete(key)
    }
  }
}

/** Returns true if the request should be throttled. */
export function isRateLimited(request: Request): boolean {
  const key = clientKey(request)
  const now = Date.now()
  const bucket = buckets.get(key)

  if (!bucket || now - bucket.windowStart > WINDOW_MS) {
    if (buckets.size >= MAX_TRACKED_CLIENTS) {
      pruneExpired(now)
    }
    if (buckets.size >= MAX_TRACKED_CLIENTS) {
      // Still full after pruning: evict the oldest entry rather than growing further.
      const oldestKey = buckets.keys().next().value
      if (oldestKey !== undefined) {
        buckets.delete(oldestKey)
      }
    }
    buckets.set(key, { count: 1, windowStart: now })
    return false
  }

  bucket.count += 1
  return bucket.count > MAX_REQUESTS_PER_WINDOW
}
