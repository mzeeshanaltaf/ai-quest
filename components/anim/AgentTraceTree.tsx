"use client";

import { AlertTriangle, ShieldCheck } from "lucide-react";
import { agentSpans } from "@/data/topics/ai-observability/traces";
import { OPS_TASKS } from "@/data/topics/ai-observability/shop";
import { SIMULATED_LABEL } from "@/lib/agents/types";
import { buildTree, type SpanNode } from "@/lib/obs/trace";
import type { Span } from "@/lib/obs/types";
import { FACTS } from "@/data/facts";
import AnimFrame from "./AnimFrame";
import { AttributeList, formatMs } from "./Waterfall";

const A = FACTS.genaiSemconv.attributes;
const FULL = agentSpans("wrong-refund", "full");
const REDACTED = agentSpans("wrong-refund", "redacted");
/** Depth-first order: the tree grows one span per frame. */
const order = (spans: Span[]) => {
  const out: { span: Span; depth: number }[] = [];
  const walk = (n: SpanNode, d: number) => {
    out.push({ span: n.span, depth: d });
    n.children.forEach((c) => walk(c, d + 1));
  };
  buildTree(spans).roots.forEach((r) => walk(r, 0));
  return out;
};
const NODES = order(FULL);
const REDACTED_NODES = order(REDACTED);

const argsOf = (s: Span) => JSON.parse(String(s.attributes[A.toolArguments] ?? "{}")) as { order_id?: string };
const resultOf = (s: Span) => {
  try {
    return JSON.parse(String(s.attributes[A.toolResult] ?? "{}")) as { order_id?: string };
  } catch {
    return {};
  }
};
/** The order `get_order` returned, and the refund call that used a different one (computed from the spans). */
const LOOKUP = NODES.find((n) => n.span.attributes[A.toolName] === "get_order")!.span;
const RETURNED = resultOf(LOOKUP).order_id!;
const REFUND = NODES.find((n) => n.span.attributes[A.toolName] === "issue_refund")!.span;
const MISMATCH = argsOf(REFUND).order_id !== RETURNED;
const FIRST_CHAT = NODES.findIndex((n) => n.span.name.startsWith("chat"));

const GROW = NODES.length;
const FULL_FRAME = GROW;
const REDACTED_FRAME = GROW + 1;

function caption(frame: number) {
  if (frame < GROW) {
    const s = NODES[frame].span;
    if (s === REFUND) return `issue_refund runs with order_id ${argsOf(REFUND).order_id}: not the order get_order returned.`;
    if (s.name.startsWith("invoke_agent")) return `The ops agent gets: “${OPS_TASKS["wrong-refund"].goal.split(".")[0]}.” An agent span wraps the run.`;
    if (s.name.startsWith("chat")) return `A model call: ${s.attributes[A.inputTokens]} tokens in, ${s.attributes[A.outputTokens]} out, finish reason “${(s.attributes[A.finishReasons] as string[])[0]}”.`;
    return `${s.name}: the arguments and the result are on the span.`;
  }
  if (frame === FULL_FRAME) return "Content capture “full”: the customer's email address is stored in the trace.";
  return "Content capture “redacted”: the same span keeps the message, with the address masked.";
}

export default function AgentTraceTree() {
  return (
    <AnimFrame
      label={`An agent trace tree grows: the ops agent span, a model call that decides to call get_order, get_order returning ${RETURNED}, a model call, then issue_refund called with ${argsOf(REFUND).order_id}, marked with a warning because it differs from the order get_order returned, and a final model call that says the refund for ${RETURNED} was issued. Then the first model span's input message is shown with content capture full, holding the customer's email address, and redacted, with the address masked.`}
      caption={SIMULATED_LABEL}
      illustrative
      frames={REDACTED_FRAME + 1}
      frameMs={(f) => (f >= GROW ? 4200 : 2600)}
      staticFrame={GROW - 1}
    >
      {(frame) => {
        const capture = frame >= GROW;
        const nodes = frame === REDACTED_FRAME ? REDACTED_NODES : NODES;
        const open = capture ? FIRST_CHAT : Math.min(frame, GROW - 1);
        return (
          <div className="flex flex-col gap-3 text-sm">
            <p className="min-h-12 font-semibold">{caption(frame)}</p>
            <ol aria-label="Spans" className="flex flex-col gap-1.5">
              {nodes.map(({ span, depth }, i) => {
                const shown = capture || i <= frame;
                const bad = MISMATCH && span.spanId === REFUND.spanId && (capture || i <= frame);
                const opened = i === open;
                return (
                  <li
                    key={span.spanId}
                    className={`rounded-control border px-2 py-1.5 ${shown ? "" : "invisible"} ${bad ? "border-[#e0606a] bg-[#ffe9e8]" : opened ? "border-ink" : "border-line"}`}
                    style={{ marginLeft: Math.min(depth, 3) * 14 }}
                  >
                    <span className="flex flex-wrap items-center gap-x-2">
                      <span className="font-mono">{span.name}</span>
                      <span className="text-xs text-soft">{formatMs((span.end ?? span.start) - span.start)}</span>
                    </span>
                    {bad && (
                      <span className="mt-0.5 flex items-center gap-1 font-semibold">
                        <AlertTriangle aria-hidden className="size-4 shrink-0" /> order_id {argsOf(REFUND).order_id} differs from the order get_order returned ({RETURNED})
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
            <div className="min-h-64 rounded-control border-2 border-ink px-3 py-2">
              <p className="mb-1 font-mono text-xs font-semibold">{nodes[open].span.name}</p>
              {capture ? (
                <p className="flex items-start gap-1.5 text-xs">
                  {frame === REDACTED_FRAME && <ShieldCheck aria-hidden className="size-4 shrink-0" />}
                  <span>
                    <span className="font-mono text-soft">{A.inputMessages}</span>{" "}
                    <span className="font-mono wrap-anywhere">{String(nodes[open].span.attributes[A.inputMessages])}</span>
                  </span>
                </p>
              ) : (
                <AttributeList attributes={nodes[open].span.attributes} max={9} />
              )}
            </div>
            {capture && (
              <p className="flex flex-wrap gap-2 text-xs font-semibold" aria-hidden>
                <span className={`rounded-full border-2 px-3 py-1 ${frame === FULL_FRAME ? "border-ink bg-ink text-white" : "border-line"}`}>capture: full</span>
                <span className={`rounded-full border-2 px-3 py-1 ${frame === REDACTED_FRAME ? "border-ink bg-ink text-white" : "border-line"}`}>capture: redacted</span>
              </p>
            )}
          </div>
        );
      }}
    </AnimFrame>
  );
}
