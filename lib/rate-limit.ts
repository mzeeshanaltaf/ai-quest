import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

// One sliding-window limiter per server instance. Returns null when the Upstash
// variables are missing, so a local run without Redis still lets the form work.
let limiter: Ratelimit | null = null;

function getLimiter(): Ratelimit | null {
  if (limiter) return limiter;

  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  limiter = new Ratelimit({
    redis: new Redis({ url, token }),
    // 5 messages per 10 minutes per IP.
    limiter: Ratelimit.slidingWindow(5, "10 m"),
    prefix: "ai-quest-contact",
    analytics: false,
  });
  return limiter;
}

/** Fails open: with no limiter configured, or when Redis is unreachable, the message is allowed. */
export async function checkRateLimit(identifier: string): Promise<{ success: boolean }> {
  const rl = getLimiter();
  if (!rl) return { success: true };

  try {
    const { success } = await rl.limit(identifier);
    return { success };
  } catch (err) {
    console.error("[contact] Rate limiter failed, allowing the request:", err);
    return { success: true };
  }
}
