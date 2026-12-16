"use client";

import { Brain, Eye, MessageSquare, TriangleAlert, Wrench, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import type { Step } from "@/lib/agents/types";
import { callText, resultText } from "./describe";

export type RowKind = "thought" | "action" | "observation" | "error" | "answer";

const ROWS: Record<RowKind, { label: string; Icon: LucideIcon; box: string }> = {
  thought: { label: "Thought", Icon: Brain, box: "border-line bg-white" },
  action: { label: "Action", Icon: Wrench, box: "border-line-strong bg-mist" },
  observation: { label: "Observation", Icon: Eye, box: "border-brand-dark bg-brand-light/30" },
  error: { label: "Observation: error", Icon: TriangleAlert, box: "border-[#e0606a] bg-[#ffe9e8]" },
  answer: { label: "Answer", Icon: MessageSquare, box: "border-ink bg-intermediate-light/40" },
};

/** One line of a trace. The icon and the label say what it is, so color isn't needed. */
export function TraceRow({ kind, mono = false, children }: { kind: RowKind; mono?: boolean; children: ReactNode }) {
  const { label, Icon, box } = ROWS[kind];
  return (
    <span className={`block min-w-0 rounded-control border px-3 py-1.5 text-left ${box}`}>
      <span className="flex items-center gap-1.5 text-xs font-semibold text-soft">
        <Icon aria-hidden className="size-3.5 shrink-0" />
        {label}
      </span>
      <span className={`block wrap-anywhere ${mono ? "font-mono text-xs leading-relaxed" : "text-sm leading-snug"}`}>{children}</span>
    </span>
  );
}

/** A step as rows: the thought, each call and what came back, or the answer. Safe inside a button. */
export default function StepRows({ step, observations = true }: { step: Step; observations?: boolean }) {
  return (
    <span className="flex min-w-0 flex-col gap-1">
      {step.thought && <TraceRow kind="thought">{step.thought}</TraceRow>}
      {step.calls.map((call, i) => (
        <span key={call.id} className="flex flex-col gap-1">
          <TraceRow kind="action" mono>
            {callText(call)}
          </TraceRow>
          {observations && step.results[i] && (
            <TraceRow kind={step.results[i].ok ? "observation" : "error"}>{resultText(step.results[i])}</TraceRow>
          )}
        </span>
      ))}
      {step.answer !== undefined && <TraceRow kind="answer">{step.answer}</TraceRow>}
    </span>
  );
}

/** A run so far, numbered. */
export function TraceList({ steps, label = "Trace so far" }: { steps: readonly Step[]; label?: string }) {
  return (
    <ol aria-label={label} className="flex flex-col gap-2">
      {steps.map((step, i) => (
        <li key={i} className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-2">
          <span className="pt-1.5 font-mono text-xs font-semibold text-soft">{i + 1}.</span>
          <StepRows step={step} />
        </li>
      ))}
    </ol>
  );
}
