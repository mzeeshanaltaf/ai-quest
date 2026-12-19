/**
 * Night Shift (lesson A12): six stages of a telemetry setup with three options each, one of them the
 * right one and each of the others a mistake from an earlier lesson, and the material the night's six
 * incidents run on. The outcomes are computed by `lib/obs/incident.ts`. Simulated and Illustrative.
 * Import it only from lazily loaded code.
 */
import { runNight, type IncidentId, type IncidentReport, type NightInput, type StageId, type TelemetryConfig } from "@/lib/obs/incident";
import { keptHead, REFUND_SEQ, storedLog } from "./auditLog";
import { judgedSample, TTFT_TARGET_MS } from "./incidents";
import { toolLog, wrongRefundRequest } from "./toolRuns";
import { DAY, trafficDay } from "./traffic";

export interface Stage {
  id: StageId;
  label: string;
  /** The lesson that teaches it. */
  lesson: string;
  question: string;
  options: readonly { id: string; text: string; why: string }[];
  best: string;
}

export const STAGES: readonly Stage[] = [
  {
    id: "tracing",
    label: "Tracing",
    lesson: "lessons 1–3 and 9",
    question: "What does each service record as spans?",
    best: "conventional",
    options: [
      { id: "conventional", text: "A span for every model call, tool call and retrieval, with the conventional names", why: "Every step can be seen, timed and added up, by any platform." },
      { id: "request-only", text: "One span for each HTTP request", why: "You see that a request was slow or wrong, and nothing about which step did it." },
      { id: "full-prompts", text: "Full prompts and replies on every span, to be safe", why: "Whatever a customer types, card numbers included, is copied into telemetry." },
    ],
  },
  {
    id: "content",
    label: "Content",
    lesson: "lessons 2 and 4",
    question: "What is kept of prompts, replies and token counts?",
    best: "redacted",
    options: [
      { id: "redacted", text: "Redacted by default; full text only for sampled, approved debugging", why: "Token counts and shapes stay, personal data is masked before it is stored." },
      { id: "full", text: "Everything in full, so debugging is easy", why: "Your telemetry becomes a second copy of every customer's data." },
      { id: "none", text: "Nothing at all, not even token counts", why: "Token counts hold nothing private, and without them there is no cost." },
    ],
  },
  {
    id: "sampling",
    label: "Sampling",
    lesson: "lesson 8",
    question: "Which traces are kept?",
    best: "tail",
    options: [
      { id: "tail", text: "Tail sampling: every error and slow trace, and 5% of the rest", why: "It decides once the trace is complete, so the interesting ones survive." },
      { id: "head", text: "Head sampling: 1% of requests, decided as they arrive", why: "It can't know a request will be slow or wrong, so almost all of those are lost." },
      { id: "all", text: "Keep every span of every request", why: "You pay to store thousands of ordinary traces nobody opens." },
    ],
  },
  {
    id: "metrics",
    label: "Metrics",
    lesson: "lessons 5–7",
    question: "Which numbers are watched and alerted on?",
    best: "percentiles",
    options: [
      { id: "percentiles", text: "p95 time to first token, cost per tenant and feature, and success rates with soft failures", why: "Each one moves when something users or finance care about moves." },
      { id: "averages", text: "Average latency, server errors and the monthly bill", why: "Averages hide the tail, wrong answers return 200, and a monthly bill is a month late." },
      { id: "by-user", text: "All of it, labelled by the end customer's user ID", why: "One series per user is too many to pay for and too thin to alert on." },
    ],
  },
  {
    id: "logs",
    label: "Logs",
    lesson: "lessons 4, 10 and 11",
    question: "What is written down, apart from traces?",
    best: "complete",
    options: [
      { id: "complete", text: "Structured, redacted logs with request IDs, a complete tool log and a hash-chained audit log", why: "You can find a request, replay what the agent did and prove who approved it." },
      { id: "free-text", text: "Free-text log lines from each service", why: "Nobody can query them, they are not redacted, and none of them is evidence." },
      { id: "sampled-tools", text: "Tool calls only inside sampled traces", why: "The one call you need is usually in a trace that looked ordinary and was dropped." },
    ],
  },
  {
    id: "export",
    label: "Export",
    lesson: "lessons 8 and 12",
    question: "Where does the telemetry go?",
    best: "collector-eu",
    options: [
      { id: "collector-eu", text: "OpenTelemetry through a Collector, with the EU retailer's telemetry kept in the EU", why: "One place to redact and route, and changing platform is configuration." },
      { id: "vendor-us", text: "One platform's SDK in every service, all data in one region outside the EU", why: "Switching means editing every service, and EU data leaves the EU." },
      { id: "files", text: "Files on each server, no export", why: "Nothing adds them up, so there is nothing to chart or alert on." },
    ],
  },
];

export const BEST = Object.fromEntries(STAGES.map((s) => [s.id, s.best])) as unknown as TelemetryConfig;

export const INCIDENT_TITLE: Record<IncidentId, string> = {
  slowdown: "10:00 · Provider A slows down",
  cost: "13:00 · A prompt change doubles the cost of replies",
  reranker: "15:00 · The reranker falls back silently",
  "wrong-refund": "17:20 · The agent refunds the wrong order",
  dispute: "17:48 · The refund is disputed",
  card: "18:00 · A customer pastes a card number into the chat",
};

/** A card number that passes the Luhn check, as test cards do. */
export const CARD_MESSAGE = "I was charged twice. My card is 4242 4242 4242 4242, please check it.";

export const NIGHT_TARGETS = {
  ttftMs: TTFT_TARGET_MS,
  storedUsd: 0.055,
  series: 2000,
  endUsers: 4000,
  monthlyBudgetUsd: 200,
} as const;

let input: NightInput | null = null;

export function nightInput(): NightInput {
  if (input) return input;
  const day = trafficDay();
  // The EU retailer's first chat request after 18:00 whose trace a tail sampler keeps (a slow one).
  const card = day.requests.find((r) => r.tenant === "t-gear" && r.feature === "knowledge" && r.status === 200 && r.at >= DAY.incidents.wrongRefund.at && (r.ttftMs ?? 0) >= 1500)!;
  return (input = {
    day,
    judged: judgedSample(),
    toolRecords: toolLog(),
    audit: { log: storedLog(), head: keptHead(), refundSeq: REFUND_SEQ },
    card: { requestId: card.id, message: CARD_MESSAGE },
    refund: { requestId: wrongRefundRequest().id, wrongOrder: "A-10243" },
    slowdown: DAY.incidents.slowdown,
    promptChangeAt: DAY.incidents.promptChange.at,
    rerank: DAY.incidents.rerankTimeout,
    targets: NIGHT_TARGETS,
  });
}

export const night = (config: TelemetryConfig): IncidentReport[] => runNight(config, nightInput());
