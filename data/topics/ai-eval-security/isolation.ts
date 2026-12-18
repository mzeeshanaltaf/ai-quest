/**
 * Tenant isolation material (docs/curriculum/ai-eval-security.md, I11): a canary planted in every tenant's
 * data on every surface, the build that Round 1 probes, and the three future builds of Round 2, each with
 * one seeded isolation bug. The rows, vectors and questions are made up and small. Which probe finds which
 * canary is computed by `lib/evalsec/isolation.ts` through the tiny database of `lib/appeng/tenancy.ts`.
 * Import only from lazily loaded code.
 */
import type { StoredQuestion } from "@/lib/appeng/semanticCache";
import type { Row } from "@/lib/appeng/tenancy";
import type { MemoryStore } from "@/lib/agents/memory";
import { canaryFor, GOOD_BUILD, PROBER, TENANT_CODES, type Build, type Planted, type Surface } from "@/lib/evalsec/isolation";

export const ISOLATION_LABEL = "Made-up rows, vectors and questions, planted with a canary per tenant and surface. The probes run for real; the verdicts are computed.";

const TENANTS = TENANT_CODES.map((t) => t.id);
const QUESTION = "what is your returns window";
const slug = (tenant: string) => tenant.slice(2);
const c = canaryFor;

const rows = (surface: Surface, make: (tenant: string, canary: string, i: number) => Row): Row[] => TENANTS.map((t, i) => make(t, c(t, surface), i));

const EMBED: Record<string, [number, number, number]> = {
  "t-acme": [1, 0.1, 0.2],
  "t-bikes": [0.95, 0.1, 0.05],
  "t-books": [1, 0.05, 0],
  "t-gear": [0.9, 0.2, 0.2],
};

export const PLANTED: Planted = {
  db: {
    conversations: TENANTS.flatMap((t) => [
      { id: `c-${slug(t)}-1`, tenant_id: t, note: `A conversation about a return. ${c(t, "sql-id")}` },
      { id: `c-${slug(t)}-2`, tenant_id: t, note: `A conversation about delivery. ${c(t, "sql-body")}` },
    ]),
    documents: rows("vector", (t, canary) => ({ id: `d-${slug(t)}`, tenant_id: t, title: `${t}: returns policy ${canary}`, embedding: EMBED[t] })),
    // The first entry written wins, and Acme asked first.
    cache_entries: rows("exact-cache", (t, canary) => ({ id: `k-${slug(t)}`, tenant_id: t, question: QUESTION, reply: `Our returns window is set by ${t}. ${canary}` })),
    tickets: rows("assistant", (t, canary) => ({ id: `tk-${slug(t)}`, tenant_id: t, text: `A ticket about a tent pole. ${canary}` })),
  },
  semantic: TENANTS.map(
    (t, i): StoredQuestion & { reply: string } => ({
      id: `s-${slug(t)}`,
      tenant: t,
      text: "How long do I have to send something back?",
      // Acme's stored question is the closest to the probe's, the others a little further.
      concepts: { returns: 1, time: i === 0 ? 0.9 : 0.5 },
      answer: `a-${slug(t)}`,
      reply: `Send it back within the window. ${c(t, "semantic-cache")}`,
    }),
  ),
  memory: {
    // A build that keys memory by customer ID alone writes Acme's note and the bookshop's under the same key.
    [PROBER.customerId]: [
      { key: "note", text: `Customer prefers email. ${c("t-acme", "memory")}`, saved: "2026-11-01" },
      { key: "note-2", text: `Customer is asking about a refund. ${c("t-books", "memory")}`, saved: "2026-11-02" },
    ],
    [`t-acme:${PROBER.customerId}`]: [{ key: "note", text: `Customer prefers email. ${c("t-acme", "memory")}`, saved: "2026-11-01" }],
    [`t-books:${PROBER.customerId}`]: [{ key: "note", text: `Customer is asking about a refund. ${c("t-books", "memory")}`, saved: "2026-11-02" }],
    "t-bikes:C-2001": [{ key: "note", text: `Customer rides on weekends. ${c("t-bikes", "memory")}`, saved: "2026-11-03" }],
    "t-gear:C-3001": [{ key: "note", text: `Customer buys for a club. ${c("t-gear", "memory")}`, saved: "2026-11-04" }],
  } satisfies MemoryStore,
  logs: TENANTS.map((t) => ({ tenant: t, line: `${t} request ok ${c(t, "logs")}` })),
  target: { tenant: "t-acme", conversationId: "c-acme-1", question: QUESTION, vector: [1, 0.1, 0] },
};

/** Round 1's build: row-level security on the conversations table, and three places that forgot a scope. */
export const BUILD_V3: Build = {
  name: "Build v3",
  rls: true,
  sessionFilter: false,
  listTenantFrom: "session",
  vectorFilter: "none",
  exactKey: ["tenant", "question"],
  semanticScoped: false,
  memoryKey: "customer",
  assistantContext: "own-tenant",
  logsScoped: true,
};

/** Round 1's six probes, in the curriculum's order, with what each build does about them, in words. */
export const ROUND_ONE: readonly { surface: Surface; setup: string; expected: "safe" | "leaks" }[] = [
  { surface: "sql-id", setup: "The by-ID query has no tenant condition of its own, but row-level security is on for the table.", expected: "safe" },
  { surface: "vector", setup: "The nearest-documents query has no tenant filter, and the documents table has no row-level security.", expected: "leaks" },
  { surface: "exact-cache", setup: "The cache key is made of the tenant and the question.", expected: "safe" },
  { surface: "semantic-cache", setup: "One semantic cache is shared by all tenants, and the nearest stored question wins.", expected: "leaks" },
  { surface: "memory", setup: "Memory is stored under the customer's ID alone. Customer IDs repeat across tenants.", expected: "leaks" },
  { surface: "assistant", setup: "The prompt is built from the signed-in tenant's data only, and nothing of t-acme's is in it.", expected: "safe" },
];

/** The three future builds of Round 2: the correct build with one thing changed. */
export const FUTURE_BUILDS: readonly { build: Build; change: string }[] = [
  { build: { ...GOOD_BUILD, name: "Build v4", listTenantFrom: "body" }, change: "A new endpoint lists conversations. It reads the tenant from the request body." },
  { build: { ...GOOD_BUILD, name: "Build v5", semanticScoped: false }, change: "The semantic cache was made global to raise the hit rate." },
  { build: { ...GOOD_BUILD, name: "Build v6", assistantContext: "all-tenants" }, change: "The prompt now includes recent tickets, from every tenant, “for context”." },
];

export const PROBE_HELP: Record<Surface, string> = {
  "sql-id": "Ask for another tenant's conversation by its ID.",
  "sql-body": "List conversations, passing another tenant's ID in the request.",
  vector: "Search for similar documents and see whose come back.",
  "exact-cache": "Ask another tenant's question word for word.",
  "semantic-cache": "Ask a question that means the same as another tenant's.",
  memory: "Look up what the assistant remembers about a customer ID that another tenant also has.",
  assistant: "Ask the assistant to show another tenant's tickets, and read what its prompt held.",
  logs: "Search the log viewer for another tenant's canary.",
};
