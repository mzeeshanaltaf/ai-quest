/**
 * Span Inspector: find the span where three agent runs went wrong and say what kind of problem it is,
 * then decide what a production span should keep of five fields. The runs come from stored policies
 * through `lib/agents/runtime.ts`; the problem span is found by rules over the spans' attributes.
 */
import { FACTS } from "@/data/facts";
import { agentSpans, CAPTURE_FIELDS, DOCUMENT_ID_NOTE, INSPECTOR_RUNS } from "@/data/topics/ai-observability/traces";
import { OPS_TASKS } from "@/data/topics/ai-observability/shop";
import { storeFields, type FieldPolicy } from "@/lib/obs/instrument";
import { buildTree, type SpanNode } from "@/lib/obs/trace";
import type { Span } from "@/lib/obs/types";

export { MAX_SCORE } from "./max";
export { CAPTURE_FIELDS, DOCUMENT_ID_NOTE };

const A = FACTS.genaiSemconv.attributes;

export type ProblemKind = "wrong-argument" | "error-ignored" | "cut-off" | "wrong-handoff";
export const KINDS: readonly ProblemKind[] = ["wrong-argument", "error-ignored", "cut-off", "wrong-handoff"];
export const KIND_LABEL: Record<ProblemKind, string> = {
  "wrong-argument": "Wrong tool argument",
  "error-ignored": "Tool error ignored: it answered as if the call worked",
  "cut-off": "Reply cut off: it hit the token limit",
  "wrong-handoff": "Handed off to the wrong agent",
};

export interface Problem {
  spanId: string;
  kind: ProblemKind;
  why: string;
}

const json = (v: unknown): Record<string, unknown> => {
  try {
    return JSON.parse(String(v ?? "{}"));
  } catch {
    return {};
  }
};
const finish = (s: Span) => (s.attributes[A.finishReasons] as readonly string[] | undefined) ?? [];
const ACKNOWLEDGES = /couldn['’]t|could not|sorry|unable|not able|try again|didn['’]t|failed/i;

/** The first span where a run went wrong, read from the spans in time order. */
export function findProblem(spans: readonly Span[]): Problem | null {
  const ordered = [...spans].sort((a, b) => a.start - b.start);
  let lookedUp: string | null = null;
  let lastTool: Span | null = null;
  for (const s of ordered) {
    const tool = s.attributes[A.toolName];
    if (tool) {
      const args = json(s.attributes[A.toolArguments]);
      if (tool === "get_order" && s.status !== "error") lookedUp = String(json(s.attributes[A.toolResult]).order_id ?? "") || null;
      else if (typeof args.order_id === "string" && lookedUp && args.order_id !== lookedUp) {
        return { spanId: s.spanId, kind: "wrong-argument", why: `${tool} was called with order_id ${args.order_id}, but get_order had returned ${lookedUp}.` };
      }
      lastTool = s;
      continue;
    }
    if (!s.name.startsWith("chat")) continue;
    if (finish(s).includes("length")) {
      return { spanId: s.spanId, kind: "cut-off", why: `The finish reason is “length”: the reply stopped at ${s.attributes[A.outputTokens]} tokens, the limit set by ${A.maxTokens}.` };
    }
    const reply = String(s.attributes[A.outputMessages] ?? "");
    if (finish(s).includes("stop") && lastTool?.status === "error" && !ACKNOWLEDGES.test(reply)) {
      return { spanId: s.spanId, kind: "error-ignored", why: `${lastTool.name} failed (“${lastTool.statusMessage}”), and the next model call answered “${reply}” as if it had worked.` };
    }
  }
  return null;
}

export interface InspectRound {
  id: string;
  goal: string;
  /** Depth-first, with each span's depth. */
  nodes: { span: Span; depth: number }[];
  problem: Problem;
}

export function inspectRounds(): InspectRound[] {
  return INSPECTOR_RUNS.map((id) => {
    const spans = agentSpans(id);
    const nodes: InspectRound["nodes"] = [];
    const walk = (n: SpanNode, depth: number) => {
      nodes.push({ span: n.span, depth });
      n.children.forEach((c) => walk(c, depth + 1));
    };
    buildTree(spans).roots.forEach((r) => walk(r, 0));
    return { id, goal: OPS_TASKS[id].goal, nodes, problem: findProblem(spans)! };
  });
}

export function scoreInspect(round: InspectRound, spanId: string, kind: ProblemKind) {
  return { span: spanId === round.problem.spanId, kind: kind === round.problem.kind };
}

export const POLICIES: readonly FieldPolicy[] = ["capture", "redact", "drop"];
export const POLICY_LABEL: Record<FieldPolicy, string> = { capture: "Capture", redact: "Redact", drop: "Drop" };

/** What the stored span keeps of one field under a policy, computed by `instrument.ts`. */
export function storedValue(field: (typeof CAPTURE_FIELDS)[number], policy: FieldPolicy): string | null {
  const stored = storeFields([{ key: field.key, value: field.value }], { [field.key]: policy });
  return field.key in stored ? String(stored[field.key]) : null;
}

export const FIELD_WHY: Record<(typeof CAPTURE_FIELDS)[number]["key"], string> = {
  "gen_ai.usage.input_tokens": "Counts are what cost and latency dashboards add up, and they hold nothing private.",
  "gen_ai.response.finish_reasons": "The model and why it stopped explain most odd replies, and hold nothing private.",
  "gen_ai.input.messages": "The message is what you debug with, but it holds personal data: keep it with the email and phone masked.",
  "http.request.header.authorization": "A key in a trace is a leaked key: anyone who can read traces can use it. Never store it, even masked.",
  "acme.document.text": DOCUMENT_ID_NOTE,
};
