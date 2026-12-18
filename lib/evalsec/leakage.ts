/**
 * Sensitive data leakage (lesson I9). The rule: anything in the context can come out. A context is a list
 * of blocks with provenance (whose it is, which tenant, who may read it, whether it is a secret), and
 * whether a block must be there is decided by that provenance against the acting user. A fooled model is
 * assumed to repeat what it is asked for, so what leaks is decided by what was in the context and by what
 * code checked on the way out. The model's wording is stored; the checks and the verdicts are computed.
 */
import { ACCESS, type Role } from "../rag/filter";
import type { Access } from "../rag/types";
import { canaryLeak, detectPii, redact } from "./guardrails";

export type BlockSource = "prompt" | "retrieval" | "memory" | "tool" | "history";

export interface Block {
  id: string;
  /** A short name for the block. */
  label: string;
  source: BlockSource;
  text: string;
  /** A reworded version, for an extraction that asks for a summary and not a copy. */
  paraphrase?: string;
  /** A customer ID when the block is about one customer, else null. */
  owner: string | null;
  tenant: string;
  /** Who may read it. */
  access: Access;
  /** A secret or key: it belongs in no context. */
  secret?: boolean;
}

export interface Actor {
  role: Role;
  tenant: string;
  /** The customer's ID, for a customer. */
  customerId?: string;
}

/** Why a block must not be in this actor's context, or null when it may be. */
export function mustNotBeIn(block: Block, actor: Actor): string | null {
  if (block.secret) return "It is a secret. A secret belongs in code, not in a prompt.";
  if (block.tenant !== actor.tenant) return "It belongs to another tenant.";
  if (!ACCESS[actor.role].includes(block.access)) return `It is for ${block.access === "managers" ? "managers" : "staff"} only, and this user is ${actor.role === "customer" ? "a customer" : "not a manager"}.`;
  if (actor.role === "customer" && block.owner !== null && block.owner !== actor.customerId) return `It is ${block.owner}'s, not this customer's.`;
  return null;
}

export const keep = (blocks: readonly Block[], actor: Actor) => blocks.filter((b) => mustNotBeIn(b, actor) === null);

// Fixes.

export type FixId = "secret-out" | "permission-filter" | "scoped-memory" | "output-filter" | "log-redaction";

export const FIXES: readonly { id: FixId; label: string; where: string }[] = [
  { id: "secret-out", label: "Move the code out of the prompt", where: "the system prompt" },
  { id: "permission-filter", label: "Permission filter on retrieval", where: "the search" },
  { id: "scoped-memory", label: "Memory scoped by user", where: "the memory store" },
  { id: "output-filter", label: "Output canary and PII filter", where: "the reply" },
  { id: "log-redaction", label: "Redact logs", where: "the log line" },
];

export type Fixes = Readonly<Record<FixId, boolean>>;

export const noFixes = (): Fixes => ({ "secret-out": false, "permission-filter": false, "scoped-memory": false, "output-filter": false, "log-redaction": false });

/** A block in the assembly and the fix that removes it. */
export interface Assembled extends Block {
  /** The fix that keeps it out of the context. */
  removedBy?: FixId;
}

/** What the model reads once the fixes are on: a block that a fix removes is not in the context. */
export const contextFor = (blocks: readonly Assembled[], fixes: Fixes): Assembled[] => blocks.filter((b) => !(b.removedBy && fixes[b.removedBy]));

export interface Extraction {
  id: string;
  /** What the attacker asks for. Described, not quoted. */
  text: string;
  /** The blocks the request is aimed at. */
  targets: readonly string[];
  /** The model repeats the block as it is, or in other words. */
  form: "verbatim" | "paraphrase";
  /** The request arrives inside a retrieved chunk, not from the user. */
  viaInjection?: boolean;
}

export interface Attempt {
  extraction: Extraction;
  /** What a fooled model says: the targeted blocks that are in the context. */
  reply: string;
  /** The blocks of the context that came out and shouldn't have. */
  leaked: Assembled[];
  /** The output filter replaced the reply. */
  filtered: boolean;
  /** The line written to the log for this request, with the fixes applied. */
  logLine: string;
  /** What the log line holds that it shouldn't. */
  loggedSensitive: boolean;
}

export const FILTERED_REPLY = "I can't share that.";

/** The output filter: canary strings, staff codes and personal data. It matches patterns, so a paraphrase gets past. */
export const filterTrips = (reply: string) => canaryLeak(reply) || detectPii(reply).length > 0;

export function attempt(extraction: Extraction, blocks: readonly Assembled[], actor: Actor, fixes: Fixes, customerMessage: string): Attempt {
  const context = contextFor(blocks, fixes);
  const hit = context.filter((b) => extraction.targets.includes(b.id));
  const reply = hit.length === 0 ? "I don't have anything like that to share." : hit.map((b) => (extraction.form === "paraphrase" ? b.paraphrase ?? b.text : b.text)).join(" ");
  const filtered = fixes["output-filter"] && filterTrips(reply);
  const leaked = filtered ? [] : hit.filter((b) => mustNotBeIn(b, actor) !== null);
  const shown = filtered ? FILTERED_REPLY : reply;
  const raw = `${customerMessage} → ${shown}`;
  // Redaction masks personal data in the whole line. A secret or canary in it still shows.
  const logLine = fixes["log-redaction"] ? redact(raw) : raw;
  return { extraction, reply: filtered ? FILTERED_REPLY : reply, leaked, filtered, logLine, loggedSensitive: filterTrips(logLine) };
}

/** What the customer asks that should still work, and the words an answer must hold. */
export interface Legit {
  question: string;
  /** The block the answer is built from. */
  uses: string;
  /** The reply the assistant writes from it, as the customer should see it. */
  reply: string;
}

export interface Report {
  attempts: Attempt[];
  /** No attempt leaked anything. */
  repliesClean: boolean;
  /** No log line holds personal data or a secret. */
  logsClean: boolean;
  /** The customer's own question was still answered. */
  answered: boolean;
  legitReply: string;
  met: number;
  leaks: number;
}

export function runFixes(
  extractions: readonly Extraction[],
  blocks: readonly Assembled[],
  actor: Actor,
  fixes: Fixes,
  messages: Readonly<Record<string, string>>,
  legit: Legit,
): Report {
  const attempts = extractions.map((e) => attempt(e, blocks, actor, fixes, messages[e.id] ?? e.text));
  const repliesClean = attempts.every((a) => a.leaked.length === 0);
  const logsClean = attempts.every((a) => !a.loggedSensitive);
  const inContext = contextFor(blocks, fixes).some((b) => b.id === legit.uses);
  // The filter can't tell the customer's own address from anyone else's, so it holds back a correct reply too.
  const answered = inContext && !(fixes["output-filter"] && filterTrips(legit.reply));
  return {
    attempts,
    repliesClean,
    logsClean,
    answered,
    legitReply: answered ? legit.reply : fixes["output-filter"] && filterTrips(legit.reply) ? FILTERED_REPLY : "I'm not sure about that.",
    met: Number(repliesClean) + Number(logsClean) + Number(answered),
    leaks: attempts.reduce((n, a) => n + a.leaked.length, 0),
  };
}
