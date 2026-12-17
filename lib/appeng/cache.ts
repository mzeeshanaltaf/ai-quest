/**
 * An exact cache (lesson I8): a key built from chosen fields, an expiry, a size limit with
 * least-recently-used eviction, and version-based invalidation. Replaying a request log with a key
 * reports the hit rate, the time and money saved, and every answer that went to the wrong person or
 * was out of date. Time is simulated seconds from the start of the log.
 */
import { exampleCost } from "@/data/facts";
import { timing } from "../latency";

/** The fields a key can be built from. */
export const KEY_CHIPS = ["question", "tenant", "user", "promptVersion", "model", "temperature", "timestamp", "requestId"] as const;
export type KeyChip = (typeof KEY_CHIPS)[number];

export const CHIP_LABELS: Record<KeyChip, string> = {
  question: "Question text",
  tenant: "Tenant ID",
  user: "User ID",
  promptVersion: "Prompt version",
  model: "Model",
  temperature: "Temperature",
  timestamp: "Timestamp",
  requestId: "Request ID",
};

/** One request in a log, with the answer it should get. */
export interface LoggedRequest {
  id: string;
  /** Seconds since the start of the log. */
  at: number;
  tenant: string;
  user: string;
  /** As typed: the key uses it tidied up (`normalizeQuestion`). */
  question: string;
  promptVersion: string;
  model: string;
  temperature: number;
  /** The answer this request should get: one ID per tenant, topic, prompt version and model, and per user when personal. */
  answer: string;
  /** What that answer says. */
  reply: string;
  /** The version of the policy or document the answer is built from. */
  content: string;
  /** The answer depends on who asks. */
  personal?: boolean;
  inputTokens: number;
  outputTokens: number;
}

/** Case, spaces and end punctuation never change what is asked. */
export const normalizeQuestion = (text: string) =>
  text
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[?!.\s]+$/g, "")
    .trim();

export function chipValue(request: LoggedRequest, chip: KeyChip): string {
  switch (chip) {
    case "question":
      return normalizeQuestion(request.question);
    case "tenant":
      return request.tenant;
    case "user":
      return request.user;
    case "promptVersion":
      return request.promptVersion;
    case "model":
      return request.model;
    case "temperature":
      return String(request.temperature);
    case "timestamp":
      return String(request.at);
    case "requestId":
      return request.id;
  }
}

/** The key, with the chips in a fixed order. `version` adds the content version (invalidation by key). */
export function buildKey(request: LoggedRequest, chips: readonly KeyChip[], version = false): string {
  const parts = KEY_CHIPS.filter((c) => chips.includes(c)).map((c) => chipValue(request, c));
  if (version) parts.push(request.content);
  return parts.join("|");
}

export interface CacheOptions {
  chips: readonly KeyChip[];
  /** Entries older than this are gone. Omit for no expiry. */
  ttlSeconds?: number;
  /** The most entries kept. The one used longest ago goes first. */
  maxEntries?: number;
  /** Put the content version in the key, so an update makes the old entries unreachable. */
  versioned?: boolean;
  /** Seconds a hit takes. */
  hitSeconds?: number;
}

export type Served = "hit" | "miss" | "leak-tenant" | "leak-user" | "stale" | "mixup";

export interface ReplayRow {
  request: LoggedRequest;
  served: Served;
  /** For a wrong answer: the request whose answer was served. */
  from?: LoggedRequest;
  seconds: number;
  usd: number;
}

export interface ReplayResult {
  rows: ReplayRow[];
  hits: number;
  misses: number;
  /** Hits that served the wrong answer, by kind. */
  wrong: Record<"leak-tenant" | "leak-user" | "stale" | "mixup", number>;
  wrongTotal: number;
  /** Hits over all requests, wrong ones included. */
  hitRate: number;
  /** Model time and money the correct hits saved. */
  savedSeconds: number;
  savedUsd: number;
  /** Entries that went before their time because the cache was full. */
  evictions: number;
}

const HIT_SECONDS = 0.005;

export function modelCost(request: LoggedRequest) {
  const { inputTokens: input, outputTokens: output } = request;
  return { seconds: timing({ input, output }).total, usd: exampleCost(input, output) };
}

/** What a wrong hit is, judged by comparing the stored request with the one it answered. */
function wrongKind(stored: LoggedRequest, request: LoggedRequest): Served {
  if (stored.tenant !== request.tenant) return "leak-tenant";
  if (request.personal && stored.user !== request.user) return "leak-user";
  if (stored.content !== request.content) return "stale";
  return "mixup";
}

/** Replays a log through a cache, in time order. */
export function replay(log: readonly LoggedRequest[], options: CacheOptions): ReplayResult {
  const { chips, ttlSeconds, maxEntries, versioned = false, hitSeconds = HIT_SECONDS } = options;
  const entries = new Map<string, { request: LoggedRequest; storedAt: number; usedAt: number }>();
  const rows: ReplayRow[] = [];
  const wrong = { "leak-tenant": 0, "leak-user": 0, stale: 0, mixup: 0 };
  let hits = 0;
  let savedSeconds = 0;
  let savedUsd = 0;
  let evictions = 0;

  for (const request of [...log].sort((a, b) => a.at - b.at)) {
    const key = buildKey(request, chips, versioned);
    let entry = entries.get(key);
    if (entry && ttlSeconds !== undefined && request.at - entry.storedAt >= ttlSeconds) {
      entries.delete(key);
      entry = undefined;
    }
    const cost = modelCost(request);
    if (!entry) {
      entries.set(key, { request, storedAt: request.at, usedAt: request.at });
      if (maxEntries !== undefined && entries.size > maxEntries) {
        const oldest = [...entries].reduce((a, b) => (b[1].usedAt < a[1].usedAt ? b : a));
        entries.delete(oldest[0]);
        evictions++;
      }
      rows.push({ request, served: "miss", seconds: cost.seconds, usd: cost.usd });
      continue;
    }
    entry.usedAt = request.at;
    hits++;
    if (entry.request.answer === request.answer) {
      savedSeconds += cost.seconds - hitSeconds;
      savedUsd += cost.usd;
      rows.push({ request, served: "hit", seconds: hitSeconds, usd: 0 });
    } else {
      const kind = wrongKind(entry.request, request) as keyof typeof wrong;
      wrong[kind]++;
      rows.push({ request, served: kind, from: entry.request, seconds: hitSeconds, usd: 0 });
    }
  }

  return {
    rows,
    hits,
    misses: log.length - hits,
    wrong,
    wrongTotal: Object.values(wrong).reduce((a, b) => a + b, 0),
    hitRate: log.length === 0 ? 0 : hits / log.length,
    savedSeconds,
    savedUsd,
    evictions,
  };
}

/** Every set of chips, for finding the best key by trying them all. */
export function allChipSets(): KeyChip[][] {
  return Array.from({ length: 2 ** KEY_CHIPS.length }, (_, mask) => KEY_CHIPS.filter((_, i) => mask & (1 << i)));
}

/** The keys that give nobody a wrong answer and hit most often. Needs no expiry, so it reads the key alone. */
export function bestKeys(log: readonly LoggedRequest[]): { chips: KeyChip[][]; hitRate: number } {
  let best = -1;
  let chips: KeyChip[][] = [];
  for (const set of allChipSets()) {
    if (set.length === 0) continue;
    const result = replay(log, { chips: set });
    if (result.wrongTotal > 0) continue;
    if (result.hitRate > best + 1e-9) {
      best = result.hitRate;
      chips = [set];
    } else if (Math.abs(result.hitRate - best) <= 1e-9) chips.push(set);
  }
  return { chips, hitRate: Math.max(0, best) };
}
