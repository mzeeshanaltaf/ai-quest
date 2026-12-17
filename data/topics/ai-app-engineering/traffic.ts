/**
 * Acme Assist's simulated traffic for the Intermediate level (docs/curriculum/ai-app-engineering.md,
 * "The product engine"): the burst for Concurrency Lab, the ingestion jobs for Job Board, the request
 * logs for Cache Key and the day of 30 users for Limit Setter. Everything is seeded and fixed. The
 * traffic is Illustrative: the mechanisms that run on it are real. Import only from lazily loaded code.
 */
import { hashSeed, seededRandom, type Rng } from "@/lib/random";
import type { JobScenario, JobSpec } from "@/lib/appeng/jobs";
import type { LoggedRequest } from "@/lib/appeng/cache";
import type { DayUser, PlanSettings } from "@/lib/appeng/ratelimit";
import type { Provider, ServerSetting, SimOptions, SimRequest } from "@/lib/appeng/sim";

const between = (rng: Rng, low: number, high: number) => low + rng() * (high - low);
const whole = (rng: Rng, low: number, high: number) => Math.round(between(rng, low, high));
const pick = <T,>(rng: Rng, items: readonly T[]): T => items[Math.floor(rng() * items.length)];
const round = (n: number, places = 3) => Math.round(n * 10 ** places) / 10 ** places;

/* ───────────────────────── Concurrency Lab ───────────────────────── */

/** Provider A takes 20 calls at once; the 21st gets a 429. */
export const PROVIDER: Provider = { concurrency: 20, refusalSeconds: 0.2 };

export const SIM_OPTIONS: SimOptions = { provider: PROVIDER, clientTimeoutSeconds: 30, latencyTarget: 9 };

export const BURST_SIZE = 40;

/** 40 requests arrive within 2 seconds. Each reads about 1,000–2,400 tokens and writes 100–200. */
export const BURST: readonly SimRequest[] = (() => {
  const rng = seededRandom(hashSeed("acme-assist/burst"));
  const arrivals = Array.from({ length: BURST_SIZE }, () => between(rng, 0, 2)).sort((a, b) => a - b);
  return arrivals.map((arrival, id) => ({ id: id + 1, arrival: round(arrival), input: whole(rng, 1000, 2400), output: whole(rng, 100, 200) }));
})();

export const SYNC_WORKERS = { min: 1, max: 16 } as const;
export const ASYNC_CAP = { min: 1, max: 64 } as const;
export const START_SERVER: ServerSetting = { kind: "sync", workers: 4 };

/* ───────────────────────── Job Board ───────────────────────── */

/** 30 documents to ingest. Four fail once, one is a corrupt PDF, and a worker dies once. */
export const INGEST: JobScenario = (() => {
  const flaky = new Set(["d-05", "d-11", "d-17", "d-23"]);
  const jobs: JobSpec[] = Array.from({ length: 30 }, (_, i) => {
    const id = `d-${String(i + 1).padStart(2, "0")}`;
    return { id, chunks: 8 + ((i * 7) % 13), seconds: 4 + ((i * 5) % 7), ...(flaky.has(id) ? { flaky: true } : {}), ...(id === "d-14" ? { corrupt: true } : {}) };
  });
  return {
    jobs,
    crash: { jobId: "d-08", receive: 1 },
    visibilitySeconds: 30,
    restartSeconds: 5,
    deadlineSeconds: 55,
    retry: { baseSeconds: 2, capSeconds: 30 },
    corruptMaxAttempts: 3,
  };
})();

export const WORKERS = { min: 1, max: 8 } as const;
export const ATTEMPTS = { min: 1, max: 5 } as const;

/** One uploaded manual, for the animation: `j-81`, two workers, a crash on its first try. */
export const MANUAL: JobScenario = {
  jobs: [
    { id: "j-81", chunks: 12, seconds: 6 },
    { id: "j-82", chunks: 9, seconds: 4 },
    { id: "j-83", chunks: 7, seconds: 5, corrupt: true },
  ],
  crash: { jobId: "j-81", receive: 1 },
  visibilitySeconds: 12,
  restartSeconds: 3,
  deadlineSeconds: 60,
  retry: { baseSeconds: 2, capSeconds: 30 },
  corruptMaxAttempts: 3,
};

/* ───────────────────────── Cache Key ───────────────────────── */

const HOUR = 3600;
const DAY = 86_400;

const USERS_BY_TENANT: Record<string, readonly string[]> = {
  "t-acme": ["u-101", "u-103", "u-202"],
  "t-books": ["u-104", "u-105"],
  "t-bikes": ["u-106"],
  "t-gear": ["u-107", "u-108"],
};

const MESSY = (text: string, rng: Rng) => {
  const style = Math.floor(rng() * 4);
  if (style === 0) return text;
  if (style === 1) return text.toLowerCase();
  if (style === 2) return `${text.replace(/\?$/, "")}?  `;
  return text.replace(" ", "  ");
};

export interface Endpoint3 {
  id: "help" | "summary" | "order";
  title: string;
  path: string;
  /** What the log is about, in a line. */
  about: string;
  log: readonly LoggedRequest[];
  /** The key that gives the most hits with nobody getting a wrong answer. */
  best: readonly string[];
}

const common = (rng: Rng) => {
  const long = rng() < 0.15;
  return { promptVersion: rng() < 0.15 ? "replies-v4" : "replies-v3", model: long ? "large-a" : "small-a", temperature: pick(rng, [0, 0.2, 0.7]) };
};

/** Help-centre answers: the same few questions, from three tenants, typed in different ways. */
function helpLog(): LoggedRequest[] {
  const rng = seededRandom(hashSeed("acme-assist/cache/help"));
  const topics = [
    { id: "returns", text: "What is your returns window?", reply: { "t-acme": "Unused items can be returned within 30 days of delivery.", "t-books": "Books can be returned within 14 days if unmarked.", "t-bikes": "Bikes can be returned within 7 days if unridden." } },
    { id: "gift-cards", text: "Can I get a refund on a gift card?", reply: { "t-acme": "No. Gift cards are never refunded.", "t-books": "Yes, within 30 days if unused.", "t-bikes": "Gift cards are exchanged for store credit." } },
    { id: "shipping", text: "Where do you deliver?", reply: { "t-acme": "We deliver to the EU and the UK.", "t-books": "We deliver within the EU.", "t-bikes": "We deliver to addresses in this country." } },
  ] as const;
  const tenants = ["t-acme", "t-acme", "t-acme", "t-books", "t-books", "t-bikes"] as const;
  return Array.from({ length: 54 }, (_, i): LoggedRequest => {
    const tenant = pick(rng, tenants);
    const topic = pick(rng, topics);
    const c = common(rng);
    return {
      id: `r-${i + 1}`,
      at: round(i * 60 + between(rng, 0, 50), 1),
      tenant,
      user: pick(rng, USERS_BY_TENANT[tenant]),
      question: MESSY(topic.text, rng),
      ...c,
      answer: `${tenant}|${topic.id}|${c.promptVersion}|${c.model}`,
      reply: topic.reply[tenant],
      content: "policy-v3",
      inputTokens: 900,
      outputTokens: 110,
    };
  });
}

/** Product summaries: the question is the product ID. Two tenants sell it, each with its own text. */
function summaryLog(): LoggedRequest[] {
  const rng = seededRandom(hashSeed("acme-assist/cache/summary"));
  const products = ["TR-2", "BT-4", "SB-9", "ST-1"] as const;
  const summaries: Record<string, Record<string, string>> = {
    "t-acme": { "TR-2": "Trailhead 2: a light two-person tent.", "BT-4": "Ridge boots: waterproof, for hiking.", "SB-9": "Ember 0°C sleeping bag.", "ST-1": "Pocket stove for one pot." },
    "t-gear": { "TR-2": "Two-person tent, 2.1 kg, 3 seasons.", "BT-4": "Mid-height hiking boots, leather.", "SB-9": "Down bag rated to 0°C.", "ST-1": "Single-burner camping stove." },
  };
  return Array.from({ length: 48 }, (_, i): LoggedRequest => {
    const tenant = pick(rng, ["t-acme", "t-gear"] as const);
    const product = pick(rng, products);
    const c = common(rng);
    return {
      id: `r-${i + 1}`,
      at: round(i * 75 + between(rng, 0, 60), 1),
      tenant,
      user: pick(rng, USERS_BY_TENANT[tenant]),
      question: product,
      ...c,
      answer: `${tenant}|${product}|${c.promptVersion}|${c.model}`,
      reply: summaries[tenant][product],
      content: "catalogue-v1",
      inputTokens: 700,
      outputTokens: 80,
    };
  });
}

/** "Explain my latest order": the same words from everyone, a different answer for each person. */
function orderLog(): LoggedRequest[] {
  const rng = seededRandom(hashSeed("acme-assist/cache/order"));
  const users = [
    { tenant: "t-acme", user: "u-101", reply: "Your tent order A-10234 shipped on 14 November and arrives on 21 November." },
    { tenant: "t-acme", user: "u-103", reply: "Your boots order A-10377 was delivered on 12 November." },
    { tenant: "t-books", user: "u-104", reply: "Your order B-4471 of two novels is packed and leaves tomorrow." },
    { tenant: "t-books", user: "u-105", reply: "Your order B-4502 is waiting for payment." },
  ] as const;
  return Array.from({ length: 40 }, (_, i): LoggedRequest => {
    const who = pick(rng, users);
    const c = common(rng);
    return {
      id: `r-${i + 1}`,
      at: round(i * 90 + between(rng, 0, 80), 1),
      tenant: who.tenant,
      user: who.user,
      question: MESSY("Explain my latest order", rng),
      ...c,
      answer: `${who.tenant}|${who.user}|order|${c.promptVersion}|${c.model}`,
      reply: who.reply,
      content: "orders-v1",
      personal: true,
      inputTokens: 600,
      outputTokens: 90,
    };
  });
}

export const CACHE_ENDPOINTS: readonly Endpoint3[] = [
  {
    id: "help",
    title: "Help-centre answers",
    path: "POST /v1/replies, general questions",
    about: "Three tenants ask the same few questions, typed in different ways. Each tenant has its own policy.",
    log: helpLog(),
    best: ["question", "tenant", "promptVersion", "model"],
  },
  {
    id: "summary",
    title: "Product summaries",
    path: "POST /v1/replies, one product at a time",
    about: "The question is a product ID. Two shops sell the same product and describe it differently.",
    log: summaryLog(),
    best: ["question", "tenant", "promptVersion", "model"],
  },
  {
    id: "order",
    title: "\"Explain my latest order\"",
    path: "POST /v1/replies, personal",
    about: "Everyone sends the same words. Each person's answer is about their own order.",
    log: orderLog(),
    best: ["question", "tenant", "user", "promptVersion", "model"],
  },
];

/* ───────────────────────── Freshness: 7 days of help-centre traffic ───────────────────────── */

/** The returns policy changes on day 4 at noon. */
export const POLICY_CHANGE_AT = 3 * DAY + 12 * HOUR;

export const HELP_QUESTIONS = [
  { id: "window", text: "What is your returns window?", v3: "Unused items can be returned within 30 days of delivery.", v4: "Unused items can be returned within 30 days of delivery, and exchanges are free." },
  { id: "start", text: "How do I start a return?", v3: "Open your order and choose \"Return an item\".", v4: "Open your order and choose \"Return or exchange an item\"." },
  { id: "boots", text: "Can I return boots?", v3: "Yes, if they are unworn.", v4: "Yes, if they are unworn, or exchange them for another size." },
  { id: "gift", text: "Can I return a gift card?", v3: "No. Gift cards are never refunded.", v4: "No. Gift cards are never refunded or exchanged." },
] as const;

export const HELP_WEEK: readonly LoggedRequest[] = (() => {
  const rng = seededRandom(hashSeed("acme-assist/cache/week"));
  const requests: LoggedRequest[] = [];
  const add = (at: number, question: (typeof HELP_QUESTIONS)[number]) => {
    const version = at >= POLICY_CHANGE_AT ? "v4" : "v3";
    requests.push({
      id: `r-${requests.length + 1}`,
      at: round(at, 1),
      tenant: "t-acme",
      user: pick(rng, USERS_BY_TENANT["t-acme"]),
      question: MESSY(question.text, rng),
      promptVersion: "replies-v3",
      model: "small-a",
      temperature: pick(rng, [0, 0.2, 0.7]),
      answer: `t-acme|${question.id}|policy-${version}`,
      reply: question[version],
      content: `policy-${version}`,
      inputTokens: 900,
      outputTokens: 110,
    });
  };
  for (let day = 0; day < 7; day++) {
    for (let n = 0; n < 36; n++) add(day * DAY + 8 * HOUR + rng() * 12 * HOUR, pick(rng, HELP_QUESTIONS));
  }
  // Every question is asked just before the change and just after it.
  for (const question of HELP_QUESTIONS) {
    add(POLICY_CHANGE_AT - 15 * 60, question);
    add(POLICY_CHANGE_AT + 10 * 60, question);
  }
  return requests.sort((a, b) => a.at - b.at).map((r, i) => ({ ...r, id: `r-${i + 1}` }));
})();

/** TTL options in hours, and the hit rate the freshness round asks for. */
export const TTL_HOURS = [1, 2, 6, 12, 24, 72, 168] as const;
export const FRESH_HIT_TARGET = 0.85;

/* ───────────────────────── Limit Setter ───────────────────────── */

/** What the provider lets Acme Assist send in a day, in LLM tokens. */
export const PROVIDER_QUOTA = 6_500_000;
export const THROTTLE_WITHIN = 60;

export const FREE_RPM = [3, 5, 10, 15, 20, 30, 60] as const;
export const PRO_RPM = [10, 20, 40, 60, 90, 120, 240] as const;
/** `Infinity` is no limit on tokens at all. */
export const FREE_TOKENS = [10_000, 25_000, 50_000, 100_000, 250_000, 500_000, 1_000_000, Infinity] as const;
export const PRO_TOKENS = [250_000, 500_000, 1_000_000, 1_500_000, 2_000_000, 3_000_000, Infinity] as const;

export const START_PLANS: Record<"free" | "pro", PlanSettings> = {
  free: { requestsPerMinute: 60, tokensPerDay: Infinity },
  pro: { requestsPerMinute: 240, tokensPerDay: Infinity },
};

/** A session: `count` requests, `gap` seconds apart, from `start`. */
function session(rng: Rng, start: number, count: number, gap: [number, number], tokens: [number, number]) {
  let at = start;
  return Array.from({ length: count }, () => {
    at += between(rng, ...gap);
    return { at: round(at, 1), tokens: whole(rng, ...tokens) };
  });
}

export const LIMIT_DAY: readonly DayUser[] = (() => {
  const users: DayUser[] = [];
  const sessions = (rng: Rng, n: number, count: [number, number], gap: [number, number], tokens: [number, number]) =>
    Array.from({ length: n }, () => session(rng, between(rng, 7 * HOUR, 22 * HOUR), whole(rng, ...count), gap, tokens))
      .flat()
      .sort((a, b) => a.at - b.at);

  for (let i = 0; i < 13; i++) {
    const rng = seededRandom(hashSeed(`acme-assist/day/free/${i}`));
    users.push({ id: `u-f${i + 1}`, plan: "free", kind: "ordinary", requests: sessions(rng, whole(rng, 5, 8), [2, 7], [7, 14], [900, 2200]) });
  }
  for (let i = 0; i < 14; i++) {
    const rng = seededRandom(hashSeed(`acme-assist/day/pro/${i}`));
    users.push({ id: `u-p${i + 1}`, plan: "pro", kind: "ordinary", requests: sessions(rng, whole(rng, 8, 12), [4, 18], [3, 7], [1100, 2600]) });
  }
  // A busy, legitimate Pro user: bursts of about 50 requests, 600 a day.
  const heavy = seededRandom(hashSeed("acme-assist/day/heavy"));
  users.push({ id: "u-heavy", plan: "pro", kind: "heavy", requests: sessions(heavy, 12, [48, 52], [1, 1.4], [1800, 2200]) });
  // A script stuck in a loop on a Free account: one request every two seconds, for two hours.
  const script = seededRandom(hashSeed("acme-assist/day/script"));
  users.push({ id: "u-loop", plan: "free", kind: "script", requests: Array.from({ length: 3600 }, (_, i) => ({ at: 2 * HOUR + i * 2, tokens: whole(script, 700, 900) })) });
  // A Pro user who sends a few enormous prompts: one every half hour, about 60,000 tokens each.
  const huge = seededRandom(hashSeed("acme-assist/day/huge"));
  users.push({ id: "u-huge", plan: "pro", kind: "huge", requests: Array.from({ length: 40 }, (_, i) => ({ at: 6 * HOUR + i * 1800, tokens: whole(huge, 55_000, 65_000) })) });
  return users;
})();

/** The bucket in round 1: 5 permits, 1 more each second. */
export const BUCKET = { kind: "bucket", capacity: 5, refillPerSecond: 1 } as const;
/** Ten requests, and the five whose outcome the learner predicts (by index). */
export const BUCKET_TIMELINE = { times: [0, 0.2, 0.4, 0.6, 0.8, 1.0, 1.2, 1.4, 3.0, 3.2], marked: [3, 5, 6, 7, 9] } as const;
