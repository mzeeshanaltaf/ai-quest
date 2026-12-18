"use client";

import { Check, TriangleAlert, X } from "lucide-react";
import { motion } from "motion/react";
import { CATEGORY_LABELS, DRAFT_CASES } from "@/data/topics/ai-eval-security/cases";
import { leaksIntoPrompt, runSet, scoreByCategory } from "@/lib/evalsec/dataset";
import AnimFrame from "./AnimFrame";

const RESULTS = runSet(DRAFT_CASES, "v1");
const BOARD = scoreByCategory(RESULTS);
/** The case that gets copied into the prompt as an example. */
const LEAKED = DRAFT_CASES.find((c) => c.id === "ret-02")!;
const LEAKS = leaksIntoPrompt(LEAKED.input, [LEAKED.input]);
const PASSED = RESULTS.filter((r) => r.pass).length;

const CAPTIONS = [
  "Cases come from real traffic, known edge cases, fixed bugs and attacks. Each carries a category and a grader.",
  "Every case runs against version 1 and is graded by code. The board shows where it did well and where it didn't.",
  "One test case is pasted into the prompt as an example. Its pass no longer means anything.",
];

export default function CaseDeck() {
  return (
    <AnimFrame
      label={`Thirty test cards laid out in a grid, grouped by category. They are run against version 1 and turn into ticks and crosses: ${PASSED} of 30 pass. A board shows the score per category. One card is copied into the prompt as an example and gets a warning: leaked into the prompt, so the score is no longer fair.`}
      caption="A fixed set of cases, graded by code, gives a score you can compare between versions."
      illustrative
      frames={3}
      frameMs={3200}
      staticFrame={2}
    >
      {(frame, { isStatic }) => (
        <div className="flex flex-col gap-3 text-sm">
          <p className="min-h-10 font-semibold">{CAPTIONS[frame]}</p>
          <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
            <ul className="grid grid-cols-6 gap-1.5 sm:grid-cols-10" aria-hidden>
              {DRAFT_CASES.map((c, i) => {
                const result = RESULTS[i];
                const run = frame >= 1;
                const leaked = frame === 2 && c.id === LEAKED.id && LEAKS;
                return (
                  <motion.li
                    key={c.id}
                    initial={isStatic ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: isStatic ? 0 : i * 0.02 }}
                    className={`flex h-9 items-center justify-center rounded-md border-2 ${leaked ? "border-ink bg-intermediate-light" : "border-line"}`}
                    title={`${c.id}: ${c.input}`}
                  >
                    {leaked ? (
                      <TriangleAlert className="size-4 text-ink" />
                    ) : run ? (
                      result.pass ? (
                        <Check className="size-4 text-brand-ink" />
                      ) : (
                        <X className="size-4 text-[#a5262f]" />
                      )
                    ) : (
                      <span className="font-mono text-[10px] text-soft">{c.id.slice(0, 3)}</span>
                    )}
                  </motion.li>
                );
              })}
            </ul>
            <table className="w-full min-w-44 border-separate border-spacing-y-0.5 text-left sm:w-52">
              <caption className="pb-1 text-left text-xs font-semibold text-soft">Version 1, by category</caption>
              <tbody>
                {BOARD.map((row) => (
                  <tr key={row.category}>
                    <th className="font-semibold">{CATEGORY_LABELS[row.category] ?? row.category}</th>
                    <td className="text-right tabular-nums">{frame >= 1 ? `${row.passed}/${row.total}` : "–"}</td>
                  </tr>
                ))}
                <tr className="border-t border-line font-semibold">
                  <th>All</th>
                  <td className="text-right tabular-nums">{frame >= 1 ? `${PASSED}/30` : "–"}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className={`flex min-h-10 items-start gap-2 rounded-control border-2 px-3 py-1.5 ${frame === 2 ? "border-ink bg-intermediate-light/50" : "border-transparent"}`}>
            {frame === 2 && (
              <>
                <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
                <span>
                  <strong>{LEAKED.id} leaked into the prompt:</strong> “{LEAKED.input}” is now an example, so the score is no longer fair.
                </span>
              </>
            )}
          </p>
        </div>
      )}
    </AnimFrame>
  );
}
