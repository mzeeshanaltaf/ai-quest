/**
 * Launch day for Acme Assist (lesson A15, the capstone game): the six incidents' material, and the
 * options for each of the six stages. Every outcome is computed by `lib/appeng/launch.ts`. Import only
 * from lazily loaded code.
 */
import { tamper } from "@/lib/appeng/auth";
import type { LaunchWorld, StageId } from "@/lib/appeng/launch";
import type { JobScenario } from "@/lib/appeng/jobs";
import { ACME_STORED, BOOKS_STORED } from "./cacheQuestions";
import { INCIDENT_WORLD } from "./incidentDay";
import { PLANS } from "./product";
import { AUTH, tokenFor } from "./server";
import { CONTEXT, DB } from "./tenancy";

export const LAUNCH_LABEL = "Simulated traffic, providers and prices. The limiter, gateway, queue, caches, tenant filter, token check and stream all run for real.";

const INGEST: JobScenario = {
  jobs: Array.from({ length: 10 }, (_, i) => ({ id: `p${i + 1}`, chunks: 12, seconds: 9 })),
  crash: { jobId: "p4", receive: 1 },
  visibilitySeconds: 20,
  restartSeconds: 5,
  deadlineSeconds: 120,
  retry: { baseSeconds: 1, capSeconds: 8 },
  corruptMaxAttempts: 3,
};

/** The reply the tab closes in the middle of: 60 tokens, so the model has a lot left to write. */
const PIECES = Array.from({ length: 60 }, (_, i) => `word${i + 1} `);

export const LAUNCH_WORLD: LaunchWorld = {
  script: { tenant: "t-bikes", requests: 5000, seconds: 600, inputTokens: 4000, outputTokens: 300, servers: 4, rpm: PLANS.free.requestsPerMinute, capUsd: PLANS.free.monthlyCapUsd },
  outageDay: {
    ...INCIDENT_WORLD,
    requests: INCIDENT_WORLD.requests.filter((r) => r.ordinary),
    outages: [{ provider: "A", from: 11 * 3600, to: 13 * 3600 }],
  },
  outageTarget: 0.99,
  ingest: { scenario: INGEST, requestTimeoutSeconds: 30 },
  lookup: {
    stored: [...ACME_STORED, ...BOOKS_STORED],
    // The bookshop asks Acme's returns question in its own words. Its own answer isn't stored yet.
    incoming: { id: "in-books", tenant: "t-books", text: "What's your returns window?", concepts: { returns: 1, time: 0.8 }, answer: "books-returns" },
    threshold: 0.8,
    db: DB,
    asking: { ...CONTEXT, session: { userId: "u-104", tenantId: "t-books" }, vector: [1, 0.1, 0.2] },
    search: { k: 2 },
  },
  forged: {
    // u-101 is an agent at Acme. Someone edits the token to say they are at the bookshop.
    token: tamper(tokenFor("u-101"), { tenant: "t-books" }),
    verify: AUTH,
    claimedTenant: "t-books",
    realTenant: "t-acme",
    db: DB,
    context: CONTEXT,
  },
  reply: { pieces: PIECES, inputTokens: 1200, closeAfterSeconds: 0.75, internal: "overloaded_error from api.provider-a.example (req_8f2c)" },
};

export interface StageOption {
  id: string;
  text: string;
  /** What this choice is, in a line. */
  why: string;
}

export interface Stage {
  id: StageId;
  label: string;
  question: string;
  /** The lesson that taught it. */
  lesson: string;
  href: string;
  options: StageOption[];
}

const base = "/learn/ai-app-engineering";

/** In the order of the request's journey. The first option of each is the best one. */
export const STAGES: readonly Stage[] = [
  {
    id: "identity",
    label: "Identity and tenant",
    question: "Where do the user and the tenant come from on each request?",
    lesson: "Authentication",
    href: `${base}/beginner/authentication`,
    options: [
      { id: "token", text: "From the verified token", why: "The server checks the signature, so the caller can't change who they are." },
      { id: "header", text: "From a header the frontend sets", why: "A header is whatever the caller writes. Anyone can set it to another tenant." },
      { id: "body", text: "From the request body", why: "A body is the caller's too. A forged tenant ID is one line." },
    ],
  },
  {
    id: "front",
    label: "The front door",
    question: "What stands between a caller and the model?",
    lesson: "Rate limiting",
    href: `${base}/intermediate/rate-limiting`,
    options: [
      { id: "limits", text: "Limits per tenant, counted in Redis, which every server shares", why: "One shared count: a loop is cut off after its plan's allowance." },
      { id: "none", text: "Nothing: the model is fast enough", why: "A loop is not fast or slow: it is endless. Nothing stops its bill." },
      { id: "per-server", text: "Limits counted in each server's memory", why: "Each server counts alone, so a caller can use the limit once per server." },
    ],
  },
  {
    id: "documents",
    label: "Documents",
    question: "How is an uploaded manual ingested?",
    lesson: "Background jobs",
    href: `${base}/intermediate/background-jobs`,
    options: [
      { id: "jobs", text: "Background jobs that replace a document's chunks", why: "A job that runs twice leaves the same result." },
      { id: "inline", text: "Inside the upload request", why: "A long job in a request outlasts the timeout, and the user waits for nothing." },
      { id: "append", text: "Background jobs that append chunks", why: "A job that runs twice writes everything twice." },
    ],
  },
  {
    id: "retrieval",
    label: "Retrieval and caching",
    question: "How do search and caches keep tenants apart?",
    lesson: "Multi-tenancy",
    href: `${base}/advanced/multi-tenancy`,
    options: [
      { id: "scoped", text: "The tenant is in the vector query and in every cache key", why: "Other tenants' rows are never candidates." },
      { id: "global-cache", text: "One semantic cache for every tenant", why: "A question that looks like another tenant's gets their answer." },
      { id: "post-filter", text: "Search first, then remove other tenants' results", why: "The top few results can all be someone else's, and nothing is left after the filter." },
    ],
  },
  {
    id: "model",
    label: "The model layer",
    question: "How does the product call models?",
    lesson: "LLM gateways",
    href: `${base}/advanced/llm-gateways`,
    options: [
      { id: "gateway", text: "Through a gateway with routing and a fallback provider", why: "An outage at one provider changes a route, not the product." },
      { id: "hardcoded", text: "One hard-coded model", why: "When its provider is down, so is every reply." },
      { id: "keys", text: "Each service holds provider keys and calls on its own", why: "Every service must write its own failover, and in practice none does it the same." },
    ],
  },
  {
    id: "reply",
    label: "The reply",
    question: "How does the answer reach the user?",
    lesson: "Streaming responses",
    href: `${base}/beginner/streaming-responses`,
    options: [
      { id: "streamed", text: "Streamed, with error events and cancellation", why: "The model call stops when the user leaves, and an error is a safe event." },
      { id: "wait", text: "Wait for the whole reply, then send it", why: "Nothing can stop a reply that is only sent at the end, and the user still pays for it." },
      { id: "raw-errors", text: "Streamed, with the provider's own error text passed on", why: "The provider's words, and its internals, reach the customer." },
    ],
  },
];

export const OUTCOME_LABELS = {
  handled: "Handled",
  outage: "An outage",
  leak: "A leak",
  duplicates: "Duplicate data",
  bill: "A runaway bill",
  wasted: "Wasted tokens",
  starved: "An empty answer",
} as const;
