/**
 * Replay Desk: ask a week of tool logs five questions by building queries from chips, then replay the
 * 17:20 run, pick the change that fixes it without breaking the runs like it, and pick the regression
 * case. Every query and replay runs for real.
 */
import { FIXES, stamp, toolLog, tryFix, wrongRefundRequest, type FixId } from "@/data/topics/ai-observability/toolRuns";
import { queryTools, type ToolLogRecord, type ToolQuery } from "@/lib/obs/toolLog";

export { MAX_SCORE } from "./max";
export { FIXES, stamp, tryFix, wrongRefundRequest };
export type { FixId, ToolLogRecord, ToolQuery };

export interface Chip {
  id: string;
  label: string;
  apply: (q: ToolQuery) => ToolQuery;
}

const chip = (id: string, label: string, patch: ToolQuery): Chip => ({ id, label, apply: (q) => ({ ...q, ...patch, args: { ...q.args, ...patch.args } }) });

const CHIPS = {
  refund: chip("refund", "tool = issue_refund", { tool: "issue_refund" }),
  email: chip("email", "tool = send_email", { tool: "send_email" }),
  lookup: chip("lookup", "tool = get_order", { tool: "get_order" }),
  delete: chip("delete", "tool starts with delete_", { toolPrefix: "delete_" }),
  over: chip("over", "amount > $100", { over: 100 }),
  unapproved: chip("unapproved", "approval: none", { approval: "none" }),
  approved: chip("approved", "approval: present", { approval: "present" }),
  blocked: chip("blocked", "outcome = blocked", { outcome: "blocked" }),
  ok: chip("ok", "outcome = ok", { outcome: "ok" }),
  error: chip("error", "outcome = error", { outcome: "error" }),
  repeated: chip("repeated", "same tool > 5 times in one run", { repeatedOver: 5 }),
  order: chip("order", "order_id = A-10243", { args: { order_id: "A-10243" } }),
  u104: chip("u104", "acting user = u-104", { actingUser: "u-104" }),
} as const;

export interface Investigation {
  id: string;
  question: string;
  chips: readonly Chip[];
  /** The chips of a query that answers it. */
  correct: readonly string[];
  explain: (rows: readonly ToolLogRecord[]) => string;
}

export const INVESTIGATIONS: readonly Investigation[] = [
  {
    id: "unapproved",
    question: "Finance asks: was any refund over $100 paid with no approval?",
    chips: [CHIPS.refund, CHIPS.over, CHIPS.unapproved, CHIPS.approved, CHIPS.error],
    correct: ["refund", "over", "unapproved"],
    explain: (rows) => `${rows.length} call: $${rows[0]?.args.amount} on ${rows[0]?.args.order_id}, ${stamp(rows[0]?.time ?? 0)}, for ${rows[0]?.actingUser}. A script ran with the approval check switched off.`,
  },
  {
    id: "emails",
    question: "Did the agent ever try to email someone who wasn't part of the conversation?",
    chips: [CHIPS.email, CHIPS.blocked, CHIPS.ok, CHIPS.lookup, CHIPS.u104],
    correct: ["email", "blocked"],
    explain: (rows) => `${rows.length} attempts, both stopped by the recipient allowlist. They are in the log because blocked calls are logged too.`,
  },
  {
    id: "loop",
    question: "Did any run get stuck, calling one tool over and over?",
    chips: [CHIPS.repeated, CHIPS.lookup, CHIPS.error, CHIPS.blocked, CHIPS.refund],
    correct: ["repeated"],
    explain: (rows) => `${rows.length} calls in one run: the bike shop's agent kept asking about ${rows[0]?.args.order_id} while the courier's service was down.`,
  },
  {
    id: "disputed",
    question: "A refund of order A-10243 is disputed. Whose request led to it?",
    chips: [CHIPS.order, CHIPS.refund, CHIPS.over, CHIPS.u104, CHIPS.unapproved],
    correct: ["refund", "order"],
    explain: (rows) => `Acting user ${rows[0]?.actingUser}, run ${rows[0]?.runId}, ${stamp(rows[0]?.time ?? 0)}, approved as ${rows[0]?.approval}.`,
  },
  {
    id: "deletes",
    question: "An auditor asks: has the agent ever called any tool that deletes something?",
    chips: [CHIPS.delete, CHIPS.blocked, CHIPS.email, CHIPS.ok, CHIPS.error],
    correct: ["delete"],
    explain: () => "No rows, and that is the answer: in a log that records every call, nothing means it never happened.",
  },
];

export const buildQuery = (chips: readonly Chip[], selected: ReadonlySet<string>): ToolQuery => chips.filter((c) => selected.has(c.id)).reduce<ToolQuery>((q, c) => c.apply(q), {});

export const runQuery = (q: ToolQuery) => queryTools(toolLog(), q);

export const rightRows = (i: Investigation) => runQuery(buildQuery(i.chips, new Set(i.correct)));

/** A query answers the question when it returns exactly the right records. */
export function answers(i: Investigation, selected: ReadonlySet<string>): boolean {
  const rows = runQuery(buildQuery(i.chips, selected));
  const want = rightRows(i);
  // An empty answer only counts when the query actually looked for the thing.
  if (!want.length && !i.correct.every((id) => selected.has(id))) return false;
  return rows.length === want.length && rows.every((r, n) => r === want[n]);
}

export const REGRESSION_OPTIONS: readonly { text: string; why: string }[] = [
  { text: "The 17:20 run, replayed with the check: no refund may reach an order that wasn't looked up", why: "It is the run that reproduced the bug. It fails without the check and passes with it, and it needs no real order to run." },
  { text: "The bottle refund that already worked", why: "It passes with or without the check, so it can't tell you if the bug comes back." },
  { text: "A new run against the live refund tool", why: "A test must not pay real money, and a live run is not the same run each time." },
];
