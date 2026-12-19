/**
 * The disputed refund's audit log (lesson A11): twelve entries from Acme's own tenant on the traffic
 * day, chained by `lib/obs/audit.ts`, with one entry edited afterwards and a refund policy that was
 * replaced before the refund. Also the eight events Audit Trail sorts. IDs only, no messages. Import
 * it only from lazily loaded code.
 */
import { buildLog, tamper, type AuditEntry, type AuditFields } from "@/lib/obs/audit";
import { at } from "./traffic";

export const REFUND_POLICY = "refund-policy";
export const TAMPERED_SEQ = 7;

type Entry = Omit<AuditFields, "seq" | "tenant">;

const ENTRIES: Entry[] = [
  { time: at(8, 2), actor: "u-202", actorKind: "person", action: "sign-in", target: "admin console" },
  { time: at(8, 10), actor: "u-202", actorKind: "person", action: "policy.publish", target: REFUND_POLICY, policyVersion: "v2" },
  { time: at(8, 25), actor: "u-202", actorKind: "person", action: "role.change", target: "u-103", detail: "viewer → agent" },
  { time: at(9, 40), actor: "s-07", actorKind: "staff", action: "tenant.access", target: "t-acme", detail: "support session" },
  { time: at(11), actor: "u-202", actorKind: "person", action: "policy.publish", target: REFUND_POLICY, policyVersion: "v3", detail: "replaces v2" },
  { time: at(13), actor: "deploy-bot", actorKind: "service", action: "prompt.publish", target: "reply prompt", detail: "v8" },
  { time: at(14, 10), actor: "ops-agent", actorKind: "agent", onBehalfOf: "u-101", action: "refund.issue", target: "R-2290 · A-10501", policyVersion: "v3", detail: "$24" },
  { time: at(15, 30), actor: "u-101", actorKind: "person", action: "data.export", target: "t-acme orders" },
  { time: at(17, 19, 55), actor: "ops-agent", actorKind: "agent", onBehalfOf: "u-101", action: "approval.request", target: "R-2291 · A-10243", policyVersion: "v2", detail: "$149" },
  { time: at(17, 20, 10), actor: "u-202", actorKind: "person", action: "approval.grant", target: "R-2291 · A-10243", detail: "$149" },
  { time: at(17, 20, 16), actor: "ops-agent", actorKind: "agent", onBehalfOf: "u-101", approvedBy: "u-202", action: "refund.issue", target: "R-2291 · A-10243", policyVersion: "v2", detail: "$149" },
  { time: at(17, 48), actor: "u-101", actorKind: "person", action: "dispute.open", target: "R-2291 · A-10243" },
];

let original: AuditEntry[] | null = null;
/** The log as it was written. */
export const writtenLog = () => (original ??= buildLog(ENTRIES.map((e) => ({ ...e, tenant: "t-acme" }))));

/** The hash of the last entry, as copied every few minutes to storage the application can't write. */
export const keptHead = () => writtenLog().at(-1)!.hash;

/** The log as it is read back: someone has changed the amount in entry 7. */
export const storedLog = () => tamper(writtenLog(), TAMPERED_SEQ, { detail: "$240" });

/** The entry that replaced the policy version the agent was still using. */
export const REPLACED_AT_SEQ = 5;
export const REFUND_SEQ = 11;

export type EventBin = "audit" | "tool" | "neither";

export const EVENTS: readonly { id: string; text: string; bin: EventBin; why: string }[] = [
  { id: "approve", text: "A manager approved a $149 refund", bin: "audit", why: "A person authorised money leaving. That is evidence: who, what, when." },
  { id: "get-order", text: "The agent called get_order", bin: "tool", why: "A read the agent made. The tool log keeps every call, for debugging and replay." },
  { id: "threshold", text: "An admin raised the injection classifier's threshold", bin: "audit", why: "A guardrail was made looser. Someone will ask who did that, and when." },
  { id: "cache-miss", text: "“cache miss” for a reply", bin: "neither", why: "A debug log line: useful for a week, evidence of nothing." },
  { id: "staff", text: "A staff member opened t-books' data for support", bin: "audit", why: "Staff reading a tenant's data is exactly what the tenant will ask about." },
  { id: "check-stock", text: "The agent called check_stock", bin: "tool", why: "An ordinary read: the tool log, not the evidence record." },
  { id: "prompt", text: "System prompt v8 was deployed", bin: "audit", why: "It changes what the AI does for everyone. Record who changed it." },
  { id: "reasoning", text: "The model's reasoning text", bin: "neither", why: "It is the model's text, not a record of what happened. Audit the actions and approvals." },
];
