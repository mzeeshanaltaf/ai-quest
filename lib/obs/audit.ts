/**
 * Audit logs (lesson A11): an append-only list where every entry holds a hash of its own content and
 * of the entry before it, so changing, removing or moving an old entry shows. Verification names the
 * first entry that doesn't fit. Pure.
 *
 * A chain alone can't catch someone who rewrites every entry after the change, or cuts entries off
 * the end: for that, the latest hash has to be kept somewhere the application can't write (`head`).
 */
import { sha256 } from "./sha256";
import type { AuditEntry, AuditFields } from "./types";

export type { AuditEntry, AuditFields };

/** What the first entry points back to. */
export const GENESIS = "0".repeat(64);

/** The fields in a fixed order, so the same content always hashes the same. */
const ORDER: readonly (keyof AuditFields)[] = ["seq", "time", "tenant", "actor", "actorKind", "onBehalfOf", "approvedBy", "action", "target", "policyVersion", "detail"];

export const canonical = (entry: AuditFields) => JSON.stringify(ORDER.filter((k) => entry[k] !== undefined).map((k) => [k, entry[k]]));

export const hashEntry = (entry: AuditFields, prevHash: string) => sha256(`${prevHash}\n${canonical(entry)}`);

/** Adds an entry. The given log is left as it was. */
export function append(log: readonly AuditEntry[], fields: Omit<AuditFields, "seq">): AuditEntry[] {
  const prevHash = log.at(-1)?.hash ?? GENESIS;
  const entry = { ...fields, seq: (log.at(-1)?.seq ?? 0) + 1 };
  return [...log, { ...entry, prevHash, hash: hashEntry(entry, prevHash) }];
}

export const buildLog = (entries: readonly Omit<AuditFields, "seq">[]) => entries.reduce<AuditEntry[]>(append, []);

export type AuditFault =
  /** The content no longer matches the entry's own hash. */
  | "edited"
  /** An entry is gone: the numbering jumps. */
  | "missing"
  /** Entries are out of order. */
  | "reordered"
  /** The entry doesn't point at the one before it. */
  | "broken-link"
  /** The last entry isn't the one whose hash was kept elsewhere. */
  | "head-mismatch";

export const FAULT_LABEL: Record<AuditFault, string> = {
  edited: "Edited: the content no longer matches its hash",
  missing: "Missing: an entry has been removed",
  reordered: "Reordered: entries have been moved",
  "broken-link": "Broken link: it doesn't point at the entry before it",
  "head-mismatch": "The end doesn't match the hash kept elsewhere",
};

export type Verification = { ok: true } | { ok: false; seq: number; fault: AuditFault };

/** Walks the chain and reports the first entry that doesn't fit. */
export function verify(log: readonly AuditEntry[], options: { head?: string } = {}): Verification {
  let prev = GENESIS;
  for (let i = 0; i < log.length; i++) {
    const entry = log[i];
    const expected = i + 1;
    if (entry.seq !== expected) {
      return { ok: false, seq: expected, fault: log.some((e) => e.seq === expected) ? "reordered" : "missing" };
    }
    if (entry.prevHash !== prev) return { ok: false, seq: entry.seq, fault: "broken-link" };
    if (hashEntry(entry, entry.prevHash) !== entry.hash) return { ok: false, seq: entry.seq, fault: "edited" };
    prev = entry.hash;
  }
  if (options.head !== undefined && prev !== options.head) return { ok: false, seq: log.length, fault: "head-mismatch" };
  return { ok: true };
}

/** Changes one entry's content and leaves the hashes alone: what a quiet edit in the database does. */
export const tamper = (log: readonly AuditEntry[], seq: number, change: Partial<AuditFields>): AuditEntry[] =>
  log.map((e) => (e.seq === seq ? { ...e, ...change, seq: e.seq } : e));

/** Who an action goes back to: the actor, then whom it acted for, who approved it and under which policy. */
export function chainOf(entry: AuditFields): { role: string; value: string }[] {
  const links: [string, string | undefined][] = [
    [entry.actorKind === "agent" ? "Agent" : "Actor", entry.actor],
    ["On behalf of", entry.onBehalfOf],
    ["Approved by", entry.approvedBy],
    ["Under policy", entry.policyVersion],
  ];
  return links.filter((l): l is [string, string] => l[1] !== undefined).map(([role, value]) => ({ role, value }));
}

export interface AuditQuery {
  action?: string;
  actor?: string;
  target?: string;
  tenant?: string;
}

export const queryAudit = <E extends AuditFields>(log: readonly E[], q: AuditQuery): E[] =>
  log.filter((e) => Object.entries(q).every(([k, v]) => v === undefined || e[k as keyof AuditQuery] === v));

/** The action a change of a policy is recorded as; its target is the policy, its version the new one. */
export const POLICY_CHANGE = "policy.publish";

/** The version of a policy in force at a moment, from the log's own publish entries. */
export function policyInForce(log: readonly AuditFields[], policy: string, time: number): string | null {
  return log.filter((e) => e.action === POLICY_CHANGE && e.target === policy && e.time <= time).at(-1)?.policyVersion ?? null;
}

/** Entries that cite a policy version other than the one in force when they happened. */
export const staleEntries = <E extends AuditFields>(log: readonly E[], policy: string): E[] =>
  log.filter((e) => e.action !== POLICY_CHANGE && e.policyVersion !== undefined && e.policyVersion !== policyInForce(log, policy, e.time));
