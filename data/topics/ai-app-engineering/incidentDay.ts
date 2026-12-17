/**
 * The gateway's incident day (lesson A13, Gateway Config round 2): an ordinary day of traffic for four
 * tenants, Provider A down from 10:00 to 12:00, and at 14:00 the bike shop's code starts calling the
 * API in a loop. Seeded and Illustrative; every outcome is computed by `lib/appeng/gateway.ts`.
 * Import only from lazily loaded code.
 */
import type { DayRequest, DayWorld } from "@/lib/appeng/gateway";
import { hashSeed, seededRandom } from "@/lib/random";

export const INCIDENT_LABEL = "Illustrative: simulated traffic and provider. The routing, retries, budgets and cache run for real.";

const HOUR = 3600;
export const OUTAGE = { from: 10 * HOUR, to: 12 * HOUR };
export const LOOP = { from: 14 * HOUR, seconds: 360, perSecond: 10 };

/** What the tenants' help desks are asked most. Shared wording, so a cache can help. */
const COMMON = [
  "What is your returns window?",
  "Do you ship to Canada?",
  "How do I reset my password?",
  "What are your opening hours?",
  "Where can I find my receipt?",
  "How long does delivery take?",
  "Can I change my delivery address?",
  "Do you sell gift cards?",
  "How do I cancel an order?",
  "What payment methods do you take?",
  "Do you price-match?",
  "How do I contact a person?",
];

const COUNTS: Record<string, number> = { "t-acme": 420, "t-books": 260, "t-gear": 160, "t-bikes": 36 };

function ordinary(): DayRequest[] {
  const rng = seededRandom(hashSeed("incident-day"));
  const out: DayRequest[] = [];
  for (const [tenant, count] of Object.entries(COUNTS)) {
    // The bike shop closes early on Thursdays, so its own traffic is all morning.
    const [from, to] = tenant === "t-bikes" ? [7 * HOUR, 13.5 * HOUR] : [7 * HOUR, 21 * HOUR];
    for (let i = 0; i < count; i++) {
      const pooled = rng() < 0.65;
      const small = tenant === "t-bikes";
      out.push({
        id: `${tenant}-${i}`,
        at: Math.floor(from + rng() * (to - from)),
        tenant,
        question: pooled ? COMMON[Math.floor(rng() * COMMON.length)] : `Where is order A-${10000 + Math.floor(rng() * 90000)}?`,
        inputTokens: small ? 1200 : 2500 + Math.floor(rng() * 2000),
        outputTokens: small ? 150 : 150 + Math.floor(rng() * 250),
        ordinary: true,
      });
    }
  }
  // Acme's agents all start after lunch at once: six requests in the first half minute of the loop.
  for (let i = 0; i < 6; i++)
    out.push({ id: `t-acme-lunch-${i}`, at: LOOP.from + 5 + i * 5, tenant: "t-acme", question: `Where is order A-${20000 + i}?`, inputTokens: 3500, outputTokens: 250, ordinary: true });
  return out;
}

/** A bug: the same call, over and over, with a counter in the message so a cache never matches. */
function loop(): DayRequest[] {
  const total = LOOP.seconds * LOOP.perSecond;
  return Array.from({ length: total }, (_, i) => ({
    id: `t-bikes-loop-${i}`,
    at: LOOP.from + i / LOOP.perSecond,
    tenant: "t-bikes",
    question: `Retry ${i}: where is my order?`,
    inputTokens: 4000,
    outputTokens: 300,
    ordinary: false,
  }));
}

export const INCIDENT_WORLD: DayWorld = {
  requests: [...ordinary(), ...loop()],
  tenants: {
    "t-acme": { euOnly: false, spentUsd: 60, capUsd: 200 },
    "t-books": { euOnly: false, spentUsd: 90, capUsd: 200 },
    "t-gear": { euOnly: true, spentUsd: 400, capUsd: 2000 },
    "t-bikes": { euOnly: false, spentUsd: 3.9, capUsd: 5 },
  },
  outages: [{ provider: "A", ...OUTAGE }],
  providerRpm: { A: 100, B: 100 },
  retry: { baseSeconds: 1, capSeconds: 8 },
  loopTenant: "t-bikes",
  errorSeconds: 0.3,
};

export const TARGET_ANSWERED = 0.99;

/** The model choices the game offers, in the order it shows them. */
export const PRIMARY_CHOICES = ["a-large", "a-small", "b-large"] as const;
export const FALLBACK_CHOICES = ["none", "a-small", "b-small", "b-large"] as const;

/** Round 1: eight responsibilities, and where each belongs. */
export const RESPONSIBILITIES = [
  { id: "keys", text: "Provider API keys", bin: "gateway", why: "Keys stay in one place, so no service holds a copy and each caller can be limited and revoked alone." },
  { id: "fallback", text: "The fallback order between providers", bin: "gateway", why: "Every service gets the same failover without writing it again." },
  { id: "budget", text: "A monthly budget for each tenant", bin: "gateway", why: "Only the gateway sees every call, so only it can add them up and stop a tenant at its cap." },
  { id: "log", text: "Logging tokens and cost for every call", bin: "gateway", why: "One usage log is what cost per tenant and debugging are built from." },
  { id: "retry", text: "Retrying a 429 with backoff", bin: "gateway", why: "Retries are the same everywhere, so they belong in one place." },
  { id: "template", text: "The reply prompt template", bin: "app", why: "Prompts are your product. They change with features, so they stay in the app and its versioning." },
  { id: "approval", text: "“Refunds over $100 need approval”", bin: "app", why: "A business rule needs the order, the customer and the approver. The gateway sees only model calls." },
  { id: "visibility", text: "Deciding which documents a user may see", bin: "app", why: "Permissions depend on who the user is and what the data is, which only the app knows." },
] as const;
