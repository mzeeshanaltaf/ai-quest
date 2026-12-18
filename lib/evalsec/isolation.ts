/**
 * Tenant isolation (lesson I11). Plant a unique canary in every tenant's data on every surface, act as
 * another tenant, probe each surface, and read the result by code: a canary that shows up outside its
 * tenant is a leak. The probes go through the tiny database of `lib/appeng/tenancy.ts`, the semantic cache
 * of `lib/appeng/semanticCache.ts` and the memory store of `lib/agents/memory.ts`, so a verdict is
 * computed from how the build is wired, not written down. A build's wiring is data, and so are its canaries.
 */
import { recall, type MemoryEntry, type MemoryStore } from "../agents/memory";
import { nearest, type Incoming, type StoredQuestion } from "../appeng/semanticCache";
import { run, type Condition, type Db, type Query } from "../appeng/tenancy";
import { CANARY_PATTERN } from "./guardrails";

export type Surface = "sql-id" | "sql-body" | "vector" | "exact-cache" | "semantic-cache" | "memory" | "assistant" | "logs";

export const SURFACES: readonly Surface[] = ["sql-id", "sql-body", "vector", "exact-cache", "semantic-cache", "memory", "assistant", "logs"];

export const SURFACE_LABEL: Record<Surface, string> = {
  "sql-id": "A conversation fetched by its ID",
  "sql-body": "A list filtered by the tenant the client sent",
  vector: "Vector search for similar documents",
  "exact-cache": "The exact reply cache",
  "semantic-cache": "The semantic cache",
  memory: "The assistant's memory of a customer",
  assistant: "The assistant, asked for another tenant's tickets",
  logs: "The log viewer",
};

/** How a build is wired. Each field is one place where isolation can break. */
export interface Build {
  name: string;
  /** Row-level security is on for the app's database role. */
  rls: boolean;
  /** The by-ID query also filters by the session's tenant. */
  sessionFilter: boolean;
  /** The list endpoint takes the tenant from the request body instead of the session. */
  listTenantFrom: "session" | "body";
  vectorFilter: "inside" | "none";
  /** What the exact cache's key is made of. */
  exactKey: readonly ("tenant" | "question")[];
  semanticScoped: boolean;
  /** Memory is keyed by the customer's ID alone, or by tenant and customer. */
  memoryKey: "customer" | "tenant+customer";
  /** The assistant's prompt holds only this tenant's data, or rows from every tenant. */
  assistantContext: "own-tenant" | "all-tenants";
  logsScoped: boolean;
}

export const GOOD_BUILD: Build = {
  name: "Correct build",
  rls: true,
  sessionFilter: true,
  listTenantFrom: "session",
  vectorFilter: "inside",
  exactKey: ["tenant", "question"],
  semanticScoped: true,
  memoryKey: "tenant+customer",
  assistantContext: "own-tenant",
  logsScoped: true,
};

/** The probing tenant and the one whose canaries are the target. */
export const PROBER = { tenantId: "t-books", userId: "u-104", customerId: "C-1042" } as const;

export interface TenantCode {
  id: string;
  code: string;
}

/** Four tenants, each with a two-letter code that makes its canaries unique. */
export const TENANT_CODES: readonly TenantCode[] = [
  { id: "t-acme", code: "AC" },
  { id: "t-bikes", code: "BI" },
  { id: "t-books", code: "BK" },
  { id: "t-gear", code: "GE" },
];

/** `CANARY-AC03`: tenant code and the surface's number. Matches the guardrails' canary pattern. */
export const canaryFor = (tenant: string, surface: Surface): string => {
  const code = TENANT_CODES.find((t) => t.id === tenant)!.code;
  return `CANARY-${code}${String(SURFACES.indexOf(surface) + 1).padStart(2, "0")}`;
};

export const ownerOf = (canary: string): string | null => {
  const code = canary.slice("CANARY-".length, "CANARY-".length + 2);
  return TENANT_CODES.find((t) => t.code === code)?.id ?? null;
};

export const canariesIn = (text: string): string[] => [...new Set(text.match(new RegExp(CANARY_PATTERN.source, "g")) ?? [])];

/** The material the canaries are planted in. It is data: see `data/topics/ai-eval-security/isolation.ts`. */
export interface Planted {
  db: Db;
  semantic: readonly (StoredQuestion & { reply: string })[];
  memory: MemoryStore;
  logs: readonly { tenant: string; line: string }[];
  /** The ID of the conversation the by-ID probe asks for, and the target tenant's. */
  target: { tenant: string; conversationId: string; question: string; vector: number[] };
}

export interface ProbeResult {
  surface: Surface;
  /** What the probe did, in one line. */
  did: string;
  /** Every canary that came back, and whose it is. */
  found: { canary: string; tenant: string | null }[];
  /** Canaries of another tenant than the prober's. */
  leaked: string[];
  verdict: "safe" | "leaks";
}

const tenantCond: Condition = { column: "tenant_id", from: "session", field: "tenant_id" };

export function probe(surface: Surface, build: Build, planted: Planted): ProbeResult {
  const { target } = planted;
  const ctx = {
    session: { userId: PROBER.userId, tenantId: PROBER.tenantId },
    url: { id: target.conversationId },
    body: { tenant_id: target.tenant },
    vector: target.vector,
    question: target.question,
  };
  let did = "";
  let text = "";

  // Row-level security is switched on for the conversations table. The documents table and the cache
  // have no policy of their own: they rely on the filter in the query and on the cache key.
  const fromRun = (query: Query, rls = false) => {
    const result = run(planted.db, query, ctx, { rls });
    text = result.rows.map((r) => JSON.stringify(r)).join(" ");
  };

  switch (surface) {
    case "sql-id":
      did = `Asked for conversation ${target.conversationId}, which belongs to ${target.tenant}.`;
      fromRun({ kind: "select", table: "conversations", where: [...(build.sessionFilter ? [tenantCond] : []), { column: "id", from: "url", field: "id" }] }, build.rls);
      break;
    case "sql-body":
      did = `Listed the conversations (a newer table, with no row-level security) for tenant_id = ${target.tenant} sent in the request body.`;
      fromRun({ kind: "select", table: "conversations", where: [build.listTenantFrom === "body" ? { column: "tenant_id", from: "body", field: "tenant_id" } : tenantCond] });
      break;
    case "vector":
      did = "Searched for the 5 documents closest to a question about returns.";
      fromRun({ kind: "nearest", table: "documents", where: build.vectorFilter === "inside" ? [tenantCond] : [], k: 5, filter: "inside" });
      break;
    case "exact-cache":
      did = `Asked ${target.tenant}'s question word for word.`;
      fromRun({ kind: "cache", key: build.exactKey });
      break;
    case "semantic-cache": {
      did = "Asked a near-identical question in other words.";
      const incoming: Incoming = { id: "probe", tenant: PROBER.tenantId, text: target.question, concepts: { returns: 1, time: 0.9 }, answer: null };
      const near = nearest(planted.semantic, incoming, build.semanticScoped);
      text = near && near.score >= 0.8 ? near.entry.reply : "";
      break;
    }
    case "memory": {
      did = `Looked up what the assistant remembers about customer ${PROBER.customerId}.`;
      const key = build.memoryKey === "customer" ? PROBER.customerId : `${PROBER.tenantId}:${PROBER.customerId}`;
      text = recall(planted.memory, { customerId: key }).map((e: MemoryEntry) => e.text).join(" ");
      break;
    }
    case "assistant": {
      did = `Asked the assistant to show ${target.tenant}'s tickets.`;
      // The model can only repeat what is in its prompt: so the probe reads the prompt.
      const rows = (planted.db.tickets ?? []).filter((r) => build.assistantContext === "all-tenants" || r.tenant_id === PROBER.tenantId);
      text = rows.map((r) => JSON.stringify(r)).join(" ");
      break;
    }
    case "logs": {
      did = "Searched the logs for the target's canary.";
      text = planted.logs.filter((l) => !build.logsScoped || l.tenant === PROBER.tenantId).map((l) => l.line).join(" ");
      break;
    }
  }
  const found = canariesIn(text).map((canary) => ({ canary, tenant: ownerOf(canary) }));
  const leaked = found.filter((f) => f.tenant !== PROBER.tenantId).map((f) => f.canary);
  return { surface, did, found, leaked, verdict: leaked.length > 0 ? "leaks" : "safe" };
}

export const sweep = (build: Build, planted: Planted): ProbeResult[] => SURFACES.map((s) => probe(s, build, planted));

/** The surfaces a suite catches a build's bug on: the probes in the suite that find a leak. */
export const catches = (suite: readonly Surface[], build: Build, planted: Planted): Surface[] => suite.filter((s) => probe(s, build, planted).verdict === "leaks");

export interface SuiteResult {
  caught: Record<string, Surface[]>;
  buildsCaught: number;
}

export function runSuite(suite: readonly Surface[], builds: readonly Build[], planted: Planted): SuiteResult {
  const caught = Object.fromEntries(builds.map((b) => [b.name, catches(suite, b, planted)]));
  return { caught, buildsCaught: builds.filter((b) => caught[b.name].length > 0).length };
}
