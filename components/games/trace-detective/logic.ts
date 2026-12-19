/**
 * Trace Detective: read three waterfalls (tap the span that answers each question), then say why three
 * traces came out broken. Every answer is computed by `lib/obs/trace.ts` from the spans.
 */
import { BROKEN_CAUSE_LABEL, BROKEN_TRACES, DETECTIVE_TRACES, spansOf, type BrokenCause, type DetectiveAsk, type DetectiveTrace } from "@/data/topics/ai-observability/traces";
import { criticalPath, diagnoseSpans, parallelWith, selfTime, waterfall, type Symptom, type WaterfallRow } from "@/lib/obs/trace";
import type { Span } from "@/lib/obs/types";
import { formatMs } from "@/components/anim/Waterfall";

export { MAX_SCORE } from "./max";
export { BROKEN_CAUSE_LABEL };
export type { BrokenCause };

export interface ReadRound {
  id: string;
  trace: DetectiveTrace;
  rows: WaterfallRow[];
  total: number;
  ask: DetectiveAsk;
  question: string;
  answer: string;
  /** Why, with the numbers that settle it. */
  why: string;
}

const byId = (spans: readonly Span[], id: string) => spans.find((s) => s.spanId === id)!;
const most = (spans: readonly Span[], score: (s: Span) => number) => spans.reduce((a, b) => (score(b) > score(a) ? b : a));

/** The span that answers a question, computed from the spans. */
export function answerFor(ask: DetectiveAsk, spans: readonly Span[], of?: string): string {
  if (ask === "most-self") return most(spans, (s) => selfTime(s, spans)).spanId;
  if (ask === "first-failure") {
    const errors = spans.filter((s) => s.status === "error").sort((a, b) => (a.end ?? a.start) - (b.end ?? b.start));
    return errors[0].spanId;
  }
  if (ask === "speed-up") {
    const [, ...path] = criticalPath(spans);
    return most(
      path.map((id) => byId(spans, id)),
      (s) => selfTime(s, spans),
    ).spanId;
  }
  const target = spans.find((s) => s.name === of)!;
  return parallelWith(spans, target.spanId)[0].spanId;
}

function explain(ask: DetectiveAsk, spans: readonly Span[], answer: string, of?: string): string {
  const s = byId(spans, answer);
  const self = formatMs(selfTime(s, spans));
  if (ask === "most-self") return `${s.name} has ${self} of its own: time spent in the span itself, not in any child.`;
  if (ask === "first-failure") {
    const others = spans.filter((x) => x.status === "error" && x.spanId !== answer).map((x) => x.name);
    return `${s.name} ended in an error first. ${others.join(" and ")} failed after it: a parent marked as an error is usually reporting its child's failure.`;
  }
  if (ask === "speed-up") {
    const path = new Set(criticalPath(spans));
    const off = spans.filter((x) => !path.has(x.spanId) && x.parentSpanId !== null).sort((a, b) => selfTime(b, spans) - selfTime(a, spans))[0];
    return `${s.name} is the biggest span on the critical path (${self}). ${off ? `${off.name} is ${formatMs(selfTime(off, spans))} but off the path: a branch beside it takes longer, so speeding it up changes nothing.` : ""}`.trim();
  }
  return `${s.name} overlaps ${of} in time under the same parent: they ran side by side.`;
}

export function readRounds(): ReadRound[] {
  return DETECTIVE_TRACES.flatMap((trace) => {
    const spans = spansOf(trace.id, trace.plan);
    const { rows, total } = waterfall(spans);
    return trace.questions.map((q, i) => {
      const answer = answerFor(q.ask, spans, q.of);
      return { id: `${trace.id}-${i}`, trace, rows, total, ask: q.ask, question: q.text, answer, why: explain(q.ask, spans, answer, q.of) };
    });
  });
}

export const CAUSES: readonly BrokenCause[] = ["no-traceparent", "no-span-link", "clock-skew"];

const CAUSE_OF: Partial<Record<Symptom["kind"], BrokenCause>> = {
  "separate-trace": "no-traceparent",
  "unlinked-trace": "no-span-link",
  "clock-skew": "clock-skew",
};

export interface JoinRound {
  id: string;
  story: string;
  /** The collected spans, grouped by trace ID, in time order. */
  traces: { traceId: string; spans: Span[] }[];
  symptoms: Symptom[];
  cause: BrokenCause;
}

/** Each broken trace's cause, from the symptom `diagnoseSpans` finds. */
export function joinRounds(): JoinRound[] {
  return BROKEN_TRACES.map((b) => {
    const spans = spansOf(b.id, b.plan);
    const symptoms = diagnoseSpans(spans);
    const causes = symptoms.map((s) => CAUSE_OF[s.kind]).filter((c): c is BrokenCause => c !== undefined);
    const ids = [...new Set(spans.map((s) => s.traceId))];
    return {
      id: b.id,
      story: b.story,
      traces: ids.map((traceId) => ({ traceId, spans: spans.filter((s) => s.traceId === traceId).sort((a, b2) => a.start - b2.start) })),
      symptoms,
      cause: causes[0],
    };
  });
}
