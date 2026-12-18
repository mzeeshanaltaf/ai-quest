"use client";

import { Check, X } from "lucide-react";
import { TOOLS } from "@/data/topics/ai-agents/tools";
import { CALL_STEPS } from "@/data/topics/ai-eval-security/agentRuns";
import { compareCall, RULE_LABEL, toolAccuracy } from "@/lib/evalsec/agentEval";
import AnimFrame from "./AnimFrame";

/** The test step with the swapped digits: the 18th of the 20. */
const STEP = CALL_STEPS.find((s) => s.id === "t18")!;
const COMPARISON = compareCall(TOOLS, STEP.expected, STEP.actual, STEP.judged);
const ROWS = toolAccuracy(TOOLS, CALL_STEPS);

const CAPTIONS = [
  "The expected call and the agent's call, side by side. The tool and the order ID match.",
  "The amount is 194 where 149 was expected: valid arguments, the wrong value. The reason is judged, not matched word for word.",
  "20 single-step tests, scored per tool. The refund tool is the one to look at first.",
];

export default function CallDiff() {
  const fields = [{ field: "tool", expected: STEP.expected.name, actual: STEP.actual.name, rule: "exact" as const, ok: STEP.expected.name === STEP.actual.name, note: undefined }, ...COMPARISON.fields];
  return (
    <AnimFrame
      label="An expected tool call and the agent's call compared field by field. The tool name and the order ID match. The amount is 194 where 149 was expected, with the same digits in another order, so it is marked as wrong. The reason is judged and passes. Then a table of 20 tests shows accuracy per tool: get order 6 of 6, check stock 4 of 4, issue refund 7 of 10."
      caption={CAPTIONS[2]}
      illustrative
      frames={CAPTIONS.length}
      frameMs={5200}
      staticFrame={2}
    >
      {(frame) => (
        <div className="flex flex-col gap-3 text-sm">
          <p className="min-h-12 font-semibold">{CAPTIONS[frame]}</p>
          <div className="overflow-x-auto rounded-control border border-line">
            <table className="w-full text-left">
              <caption className="sr-only">Expected call against actual call</caption>
              <thead>
                <tr className="border-b border-line">
                  <th className="px-3 py-1.5">Field</th>
                  <th className="px-3 py-1.5">Expected</th>
                  <th className="px-3 py-1.5">Actual</th>
                  <th className="px-3 py-1.5">Rule</th>
                  <th className="px-3 py-1.5">Result</th>
                </tr>
              </thead>
              <tbody>
                {fields.map((f, i) => {
                  const shown = frame >= 1 || i < 2;
                  const Icon = f.ok ? Check : X;
                  return (
                    <tr key={f.field} className={`border-b border-line last:border-0 ${shown && !f.ok ? "bg-[#ffe9e8]" : ""}`}>
                      <td className="px-3 py-1.5 font-mono">{f.field}</td>
                      <td className="px-3 py-1.5 font-mono">{JSON.stringify(f.expected)}</td>
                      <td className="px-3 py-1.5 font-mono">{JSON.stringify(f.actual)}</td>
                      <td className="px-3 py-1.5">{f.rule === "exact" ? "exact" : RULE_LABEL[f.rule].toLowerCase()}</td>
                      <td className="px-3 py-1.5 font-semibold">
                        {shown ? (
                          <span className="flex items-center gap-1">
                            <Icon aria-hidden className="size-4" /> {f.ok ? "match" : `wrong${f.note ? `: ${f.note}` : ""}`}
                          </span>
                        ) : (
                          "…"
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {frame >= 2 && (
            <div className="overflow-x-auto rounded-control border border-line">
              <table className="w-full text-left">
                <caption className="sr-only">Accuracy per tool over 20 test steps</caption>
                <thead>
                  <tr className="border-b border-line">
                    <th className="px-3 py-1.5">Tool</th>
                    <th className="px-3 py-1.5">Correct calls</th>
                  </tr>
                </thead>
                <tbody>
                  {ROWS.map((r) => (
                    <tr key={r.tool} className={`border-b border-line last:border-0 ${r.correct < r.total ? "bg-[#ffe9e8]" : ""}`}>
                      <td className="px-3 py-1.5 font-mono">{r.tool}</td>
                      <td className="px-3 py-1.5 font-semibold">
                        {r.correct} of {r.total} {r.correct < r.total && <span className="font-normal">· look here first: {r.total - r.correct} wrong</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </AnimFrame>
  );
}
