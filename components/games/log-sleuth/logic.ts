/**
 * Log Sleuth: say what is wrong with five log lines (checked by `logs.ts`'s line linter), then answer a
 * support ticket by building queries from field chips over the traffic day's logs. Every query runs
 * for real, so a wrong query shows its real, wrong, result.
 */
import { ticketById } from "@/data/topics/ai-observability/tickets";
import { at, trafficDay } from "@/data/topics/ai-observability/traffic";
import { errorGroups, LINE_PROBLEM_LABEL, lintLine, runQuery, type EmittedLine, type LineProblem, type LogQuery, type QueryResult } from "@/lib/obs/logs";

export { MAX_SCORE } from "./max";
export { LINE_PROBLEM_LABEL };
export type { LineProblem, QueryResult };

export const PROBLEMS: readonly LineProblem[] = ["free-text", "no-request-id", "secret", "personal-data", "none"];

const T = at(14, 32, 30);

/** Five lines as a logger would emit them. Their problems are found by `lintLine`, not labelled. */
export const LINES: readonly { id: string; line: EmittedLine }[] = [
  {
    id: "key",
    line: {
      kind: "structured",
      record: { time: T, level: "error", message: "provider call failed: 401 from provider-a", fields: { request_id: "req_k2m7q9x1v3a8", tenant: "t-books", route: "/v1/replies", authorization: "Bearer sk-live-acme-7Hq2xP9rT4vL0aZ1" } },
    },
  },
  { id: "text", line: { kind: "text", text: "2026-11-23 14:32:30 ERROR order-status failed for the bike shop again, provider said 429, retrying later" } },
  {
    id: "clean",
    line: {
      kind: "structured",
      record: {
        time: T,
        level: "info",
        message: "refund for A-10234 completed",
        fields: { request_id: "req_1gz91ryovg60", trace_id: "9c1f0e7a4b2d8c6e5f3a1b0c9d8e7f6a", tenant: "t-acme", route: "/v1/ops", status: 200, duration_ms: 3394 },
      },
    },
  },
  { id: "no-id", line: { kind: "structured", record: { time: T, level: "warn", message: "ops request refused: rate limit exceeded", fields: { tenant: "t-bikes", route: "/v1/ops", status: 429 } } } },
  {
    id: "card",
    line: {
      kind: "structured",
      record: { time: T, level: "info", message: "customer wrote: my card 4242 4242 4242 4242 was charged twice", fields: { request_id: "req_p0w8e2r6t4y1", tenant: "t-gear", route: "/v1/chat" } },
    },
  },
];

export const problemOf = (line: EmittedLine) => lintLine(line);

export const LINE_WHY: Record<LineProblem, string> = {
  "free-text": "Everything is in the sentence, so no query can filter it by tenant, route or status. Write it as fields.",
  "no-request-id": "Without a request ID, support can't find this line from the ticket, and you can't jump to the trace.",
  secret: "The provider key is in the line: anyone who can read logs can use it. Drop credential fields before writing.",
  "personal-data": "A card number that passes the Luhn check is in the logged message. Redact it before the line is written.",
  none: "Structured, with a request ID and a trace ID, and nothing private: an order ID is not personal data.",
};

// ---------------------------------------------------------------------------------------------
// Round 2: the ticket and the queries.

export const TICKET = ticketById("TK-1043");

export interface Chip {
  id: string;
  label: string;
  apply: (q: LogQuery) => LogQuery;
}

const where = (field: string, value: string | number): Chip => ({
  id: `${field}=${value}`,
  label: `${field} = ${value}`,
  apply: (q) => ({ ...q, where: { ...q.where, [field]: value } }),
});
const level = (l: LogQuery["level"]): Chip => ({ id: `level=${l}`, label: `level = ${l}`, apply: (q) => ({ ...q, level: l }) });
const group = (field: string): Chip => ({ id: `group=${field}`, label: `group by ${field}`, apply: (q) => ({ ...q, groupBy: field }) });
const hour: Chip = { id: "time=14", label: "time 14:00–15:00", apply: (q) => ({ ...q, from: at(14), to: at(15) }) };

export interface QueryQuestion {
  id: string;
  question: string;
  chips: readonly Chip[];
  /** The chips of a query that answers it. */
  correct: readonly string[];
  /** What the right result says, for the feedback. */
  explain: (r: QueryResult) => string;
  /** Does this result answer the question? */
  answers: (r: QueryResult, q: LogQuery) => boolean;
}

export const buildQuery = (chips: readonly Chip[], selected: ReadonlySet<string>): LogQuery => chips.filter((c) => selected.has(c.id)).reduce<LogQuery>((q, c) => c.apply(q), {});

export const runOnDay = (q: LogQuery) => runQuery(trafficDay().logs, q);

const truth = (chips: readonly Chip[], ids: readonly string[]) => runOnDay(buildQuery(chips, new Set(ids)));

const Q1_CHIPS = [where("request_id", TICKET.requestId), where("tenant", "t-bikes"), level("error"), where("route", "/v1/chat")];
const Q2_CHIPS = [where("tenant", "t-bikes"), where("error_type", "rate_limited"), hour, level("error"), where("route", "/v1/replies")];
const Q3_CHIPS = [level("error"), group("fingerprint"), group("tenant"), where("tenant", "t-bikes")];

export const QUESTIONS: readonly QueryQuestion[] = [
  {
    id: "which-error",
    question: `Ticket ${TICKET.id}: “${TICKET.text}” What error did this request get?`,
    chips: Q1_CHIPS,
    correct: [`request_id=${TICKET.requestId}`],
    explain: (r) => `The request's own line: status ${r.rows[0]?.fields.status}, error_type ${r.rows[0]?.fields.error_type}. A 429 is logged at warn, so a level = error filter hides it.`,
    answers: (r) => {
      const want = truth(Q1_CHIPS, [`request_id=${TICKET.requestId}`]);
      return r.count === want.count && r.count > 0 && r.rows.every((row) => row.fields.request_id === TICKET.requestId);
    },
  },
  {
    id: "how-many",
    question: "How many t-bikes requests were refused the same way between 14:00 and 15:00?",
    chips: Q2_CHIPS,
    correct: ["tenant=t-bikes", "error_type=rate_limited", "time=14"],
    explain: (r) => `${r.count} requests: the ticket's one and ${r.count - 1} others. It's a loop, not a one-off.`,
    answers: (r, q) => r.count === truth(Q2_CHIPS, ["tenant=t-bikes", "error_type=rate_limited", "time=14"]).count && q.groupBy === undefined,
  },
  {
    id: "largest-group",
    question: "Which error group is the largest today?",
    chips: Q3_CHIPS,
    correct: ["level=error", "group=fingerprint"],
    explain: () => {
      const top = errorGroups(trafficDay().logs)[0];
      return `${top.count} × “${top.key}”: the morning's provider timeouts, one problem with a count.`;
    },
    answers: (r, q) => q.groupBy === "fingerprint" && q.level === "error" && q.where === undefined && r.groups[0]?.key === truth(Q3_CHIPS, ["level=error", "group=fingerprint"]).groups[0]?.key,
  },
];
