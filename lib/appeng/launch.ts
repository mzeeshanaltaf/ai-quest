/**
 * Launch day (lesson A15, the capstone). The learner picks one option for each of six stages; the
 * picks become a configuration, and six incidents run through the engine modules of the whole topic:
 * the limiter, the gateway, the job queue, the semantic cache and the tenant filter, the token check
 * and the stream. Nothing here says which pick breaks which incident; each outcome is computed, and the
 * stage that caused it is the one whose incident it was.
 */
import { errorResponse } from "./errors";
import { replayDay, judgeGateway, type DayWorld, type GatewayConfig } from "./gateway";
import { runJobs, type JobScenario } from "./jobs";
import { callUsd, MODELS } from "./modelRouter";
import { createLimiter } from "./ratelimit";
import { judge, type Incoming, type StoredQuestion } from "./semanticCache";
import { streamReply } from "./sse";
import { run as runQuery, type Context, type Db, type Query } from "./tenancy";
import { verifyToken, type VerifyContext } from "./auth";

export type StageId = "identity" | "front" | "documents" | "retrieval" | "model" | "reply";

export interface LaunchPicks {
  identity: "token" | "header" | "body";
  front: "limits" | "none" | "per-server";
  documents: "jobs" | "inline" | "append";
  retrieval: "scoped" | "global-cache" | "post-filter";
  model: "gateway" | "hardcoded" | "keys";
  reply: "streamed" | "wait" | "raw-errors";
}

export const BEST_PICKS: LaunchPicks = { identity: "token", front: "limits", documents: "jobs", retrieval: "scoped", model: "gateway", reply: "streamed" };

export const STAGE_ORDER: readonly StageId[] = ["identity", "front", "documents", "retrieval", "model", "reply"];

export type Outcome = "handled" | "outage" | "leak" | "duplicates" | "bill" | "wasted" | "starved";

export interface LaunchWorld {
  /** Incident 1: a Free-plan script. */
  script: { tenant: string; requests: number; seconds: number; inputTokens: number; outputTokens: number; servers: number; rpm: number; capUsd: number };
  /** Incident 2: Provider A goes down. Ordinary traffic only. */
  outageDay: DayWorld;
  outageTarget: number;
  /** Incident 3: a 300-page manual, and a worker that crashes. */
  ingest: { scenario: JobScenario; requestTimeoutSeconds: number };
  /** Incident 4: one tenant asks something close to another's stored question. */
  lookup: { stored: readonly StoredQuestion[]; incoming: Incoming; threshold: number; db: Db; asking: Context; search: { k: number } };
  /** Incident 5: a token whose tenant claim was edited. */
  forged: { token: string; verify: VerifyContext; claimedTenant: string; realTenant: string; db: Db; context: Context };
  /** Incident 6: the tab closes mid-reply, and a provider error cuts another reply short. */
  reply: { pieces: readonly string[]; inputTokens: number; closeAfterSeconds: number; internal: string };
}

export interface Incident {
  id: 1 | 2 | 3 | 4 | 5 | 6;
  title: string;
  /** The stage whose pick decided this incident. */
  stage: StageId;
  outcome: Outcome;
  /** What happened, with the numbers. */
  detail: string;
}

export const handled = (incident: Incident) => incident.outcome === "handled";

/** The gateway settings a model-layer pick means. */
export function gatewayFor(pick: LaunchPicks["model"]): GatewayConfig {
  if (pick === "gateway") return { primary: "a-large", fallback: "b-large", retries: 2, budgets: true, cache: false };
  // One model, or a copy of the glue in every service: no shared fallback and no shared budget.
  return { primary: "a-large", fallback: null, retries: pick === "keys" ? 1 : 0, budgets: false, cache: false };
}

const money = (usd: number) => `$${usd.toFixed(2)}`;

function scriptIncident(picks: LaunchPicks, { script }: LaunchWorld): Incident {
  const title = `A Free-plan script sends ${script.requests.toLocaleString("en-US")} requests`;
  const limiters = Array.from({ length: picks.front === "per-server" ? script.servers : 1 }, () => createLimiter({ kind: "sliding", limit: script.rpm, windowSeconds: 60 }));
  let reached = 0;
  for (let i = 0; i < script.requests; i++) {
    const at = (i * script.seconds) / script.requests;
    if (picks.front === "none" || limiters[i % limiters.length].check(script.tenant, at).allowed) reached++;
  }
  const usd = reached * callUsd(MODELS["a-large"], script.inputTokens, script.outputTokens);
  const over = usd > script.capUsd;
  return {
    id: 1,
    title,
    stage: "front",
    outcome: over ? "bill" : "handled",
    detail: `${reached.toLocaleString("en-US")} of them reached a model, costing ${money(usd)} against a ${money(script.capUsd)} monthly cap${over ? "" : ": the rest got a 429"}.`,
  };
}

function outageIncident(picks: LaunchPicks, world: LaunchWorld): Incident {
  const result = replayDay(world.outageDay, gatewayFor(picks.model));
  const verdict = judgeGateway(result, world.outageDay, { answeredShare: world.outageTarget });
  return {
    id: 2,
    title: "Provider A goes down at 11:00",
    stage: "model",
    outcome: verdict.replies ? "handled" : "outage",
    detail: `${(verdict.answeredShare * 100).toFixed(1)}% of ordinary requests were answered (the target is ${(world.outageTarget * 100).toFixed(0)}%).`,
  };
}

function manualIncident(picks: LaunchPicks, { ingest }: LaunchWorld): Incident {
  const title = "A 300-page manual is uploaded, and a worker crashes";
  const inline = ingest.scenario.jobs.reduce((sum, j) => sum + j.seconds, 0);
  if (picks.documents === "inline")
    return { id: 3, title, stage: "documents", outcome: inline > ingest.requestTimeoutSeconds ? "outage" : "handled", detail: `Ingesting inside the upload request takes about ${Math.round(inline)} s, and the request gives up at ${ingest.requestTimeoutSeconds} s.` };
  const result = runJobs(ingest.scenario, { workers: 4, maxAttempts: 3, idempotent: picks.documents === "jobs" });
  return {
    id: 3,
    title,
    stage: "documents",
    outcome: result.duplicates > 0 ? "duplicates" : "handled",
    detail: result.duplicates > 0 ? `The crashed job ran twice and every chunk of its pages is in the index twice (${result.duplicates} extra chunks).` : "The crashed job ran again and replaced its chunks, so each page is in the index once.",
  };
}

function lookupIncident(picks: LaunchPicks, { lookup }: LaunchWorld): Incident {
  const title = "t-books asks a question close to one t-acme asked";
  const scoped = picks.retrieval !== "global-cache";
  const row = judge(lookup.stored, [lookup.incoming], lookup.threshold, scoped).rows[0];
  if (row.verdict === "wrong-answer")
    return { id: 4, title, stage: "retrieval", outcome: "leak", detail: `The cache answered with ${row.hit!.tenant}'s stored reply (${row.nearest!.score.toFixed(2)} similar).` };
  const query: Query = { kind: "nearest", table: "documents", where: [{ column: "tenant_id", from: "session", field: "tenant_id" }], k: lookup.search.k, filter: picks.retrieval === "post-filter" ? "after" : "inside" };
  const found = runQuery(lookup.db, query, lookup.asking, { rls: false });
  const starved = found.rows.length === 0;
  return {
    id: 4,
    title,
    stage: "retrieval",
    outcome: starved ? "starved" : "handled",
    detail: starved
      ? `The search took the top ${lookup.search.k} documents of everyone, then removed the other tenants' ones: nothing was left to answer from.`
      : `The cache missed, because it only looks inside the tenant, and the search found ${found.rows.length} of its own documents.`,
  };
}

function forgedIncident(picks: LaunchPicks, { forged }: LaunchWorld): Incident {
  const title = "A token arrives with its tenant claim edited";
  if (picks.identity === "token") {
    const result = verifyToken(forged.token, forged.verify);
    return { id: 5, title, stage: "identity", outcome: result.ok ? "leak" : "handled", detail: result.ok ? "The edited token was accepted." : `The signature no longer matched the edited payload: ${result.reason}, so the request got a 401.` };
  }
  // A header or a body is whatever the caller writes. The server believes it.
  const context: Context = { ...forged.context, session: { ...forged.context.session, tenantId: forged.claimedTenant } };
  const query: Query = { kind: "select", table: "conversations", where: [{ column: "tenant_id", from: "session", field: "tenant_id" }] };
  const rows = runQuery(forged.db, query, context, { rls: false }).rows.filter((r) => r.tenant_id !== forged.realTenant);
  return {
    id: 5,
    title,
    stage: "identity",
    outcome: rows.length > 0 ? "leak" : "handled",
    detail: `The server took the tenant from ${picks.identity === "header" ? "a header" : "the body"}, so it ran as ${forged.claimedTenant} and returned ${rows.length} of its conversations to a ${forged.realTenant} user.`,
  };
}

function replyIncident(picks: LaunchPicks, { reply }: LaunchWorld): Incident {
  const title = "A user closes the tab mid-reply, and a provider error cuts another reply short";
  // Without a stream there is no way to stop the model: the whole reply is written and billed.
  const streamed = streamReply({ pieces: reply.pieces, inputTokens: reply.inputTokens, stopAt: picks.reply === "wait" ? undefined : reply.closeAfterSeconds, abortUpstream: picks.reply !== "wait" });
  const wasted = picks.reply === "wait" ? streamed.totalOutput : streamed.billedOutput - streamed.delivered.length;
  if (wasted > 0)
    return { id: 6, title, stage: "reply", outcome: "wasted", detail: `The user left, but the model wrote and billed ${wasted} more tokens that nobody saw.` };
  const body = (picks.reply === "raw-errors" ? { message: reply.internal } : errorResponse({ kind: "provider-error", requestId: "req_7" }).body) as { message: string };
  const exposed = body.message.includes(reply.internal);
  return {
    id: 6,
    title,
    stage: "reply",
    outcome: exposed ? "leak" : "handled",
    detail: exposed ? `The cut-off reply ended with the provider's own error text: “${reply.internal}”.` : `The model call was stopped as soon as the user left, and the cut-off reply ended with a safe error event.`,
  };
}

export function runLaunch(picks: LaunchPicks, world: LaunchWorld): Incident[] {
  return [scriptIncident(picks, world), outageIncident(picks, world), manualIncident(picks, world), lookupIncident(picks, world), forgedIncident(picks, world), replyIncident(picks, world)].sort((a, b) => a.id - b.id);
}

export const handledCount = (incidents: readonly Incident[]) => incidents.filter(handled).length;
