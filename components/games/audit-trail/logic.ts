/**
 * Audit Trail: sort eight events into the audit log, the tool log or neither, then read a twelve-entry
 * log: which entry was changed, who approved the refund and which policy the agent should have used.
 */
import { EVENTS, keptHead, REFUND_POLICY, REFUND_SEQ, REPLACED_AT_SEQ, storedLog, type EventBin } from "@/data/topics/ai-observability/auditLog";
import { chainOf, hashEntry, policyInForce, verify } from "@/lib/obs/audit";
import type { SortBin, SortCard } from "../kit/sorting";

export { MAX_SCORE } from "./max";
export { chainOf, REFUND_SEQ, REPLACED_AT_SEQ };

export const BINS: SortBin<EventBin>[] = [
  { id: "audit", label: "Audit log", hint: "Evidence: who did what" },
  { id: "tool", label: "Tool log", hint: "Every call, for debugging" },
  { id: "neither", label: "Neither", hint: "Not evidence, not a call" },
];

export const CARDS: SortCard<EventBin>[] = EVENTS.map((e) => ({ id: e.id, text: e.text, bin: e.bin, why: e.why }));

export const log = () => storedLog();

/** What each entry's content hashes to now, beside the hash stored with it. */
export const rows = () => log().map((entry) => ({ entry, now: hashEntry(entry, entry.prevHash) }));

export const verification = () => verify(log(), { head: keptHead() });

/** The first entry `audit.ts` finds broken. */
export function brokenSeq(): number {
  const result = verification();
  return result.ok ? 0 : result.seq;
}

export const refundEntry = () => log()[REFUND_SEQ - 1];

export const approver = () => refundEntry().approvedBy!;

export const APPROVER_OPTIONS = ["u-101", "u-202", "ops-agent", "deploy-bot"] as const;

export const APPROVER_WHY: Record<(typeof APPROVER_OPTIONS)[number], string> = {
  "u-101": "u-101 is the user the agent acted for. Asking for a refund is not approving it.",
  "u-202": "The refund entry names u-202 as approver, and the grant just before it was u-202's.",
  "ops-agent": "The agent carried the refund out. An agent doesn't approve its own action.",
  "deploy-bot": "The deploy service published a prompt. It approved nothing here.",
};

export const usedVersion = () => refundEntry().policyVersion!;
export const currentVersion = () => policyInForce(log(), REFUND_POLICY, refundEntry().time)!;
