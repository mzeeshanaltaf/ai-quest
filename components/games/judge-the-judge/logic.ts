/** Judge the Judge: write a rubric, name a judge's habit, and decide what to trust it with. */
import { agreement, diagnose, lengthTest, rubricVerdicts, swapTest, trustFor, verdictsOf, type Agreement, type Habit, type Trust } from "@/lib/evalsec/judge";
import { CRITERIA, LENGTH_PAIRS, LENIENT, LINE_VERDICTS, POLICY_REPLIES, RUBRIC_LINES, SWAP_PAIRS } from "@/data/topics/ai-eval-security/judgeLabels";

export { MAX_SCORE } from "./max";
export { CRITERIA, POLICY_REPLIES, RUBRIC_LINES };

export const LINES_TO_PICK = 3;

export interface RubricRun {
  agreement: Agreement;
  /** Replies where the judge and the person disagree. */
  disagreements: { id: string; text: string; human: boolean; judge: boolean }[];
  /** How many of the picked lines are good ones. */
  points: number;
}

/** Runs the scripted judge with the chosen rubric over the 12 labelled replies. */
export function runRubric(lineIds: readonly string[]): RubricRun {
  const human = POLICY_REPLIES.map((r) => r.human);
  const judge = rubricVerdicts(lineIds, LINE_VERDICTS, POLICY_REPLIES.length);
  return {
    agreement: agreement(judge, human),
    disagreements: POLICY_REPLIES.flatMap((r, i) => (judge[i] === r.human ? [] : [{ id: r.id, text: r.text, human: r.human, judge: judge[i] }])),
    points: lineIds.filter((id) => RUBRIC_LINES.find((l) => l.id === id)?.good).length,
  };
}

export interface Panel {
  id: "swap" | "length" | "lenient";
  title: string;
  habit: Habit;
  lines: string[];
}

/** The three diagnostic panels, with every number computed. */
export function panels(): Panel[] {
  const swap = swapTest(SWAP_PAIRS);
  const length = lengthTest(LENGTH_PAIRS);
  const lenient = agreement(verdictsOf(LENIENT.judge), verdictsOf(LENIENT.human));
  return [
    {
      id: "swap",
      title: "Six pairs of replies, each judged twice: once with A first, once with B first",
      habit: diagnose({ swap })!,
      lines: [`The verdict changed with the order in ${swap.flips} of ${swap.total} pairs.`, `It stayed the same in ${swap.total - swap.flips}.`],
    },
    {
      id: "length",
      title: "Five replies that people failed, judged as written and again with filler added",
      habit: diagnose({ length })!,
      lines: [`As written, the judge failed all ${length.total}.`, `With filler added, it passed ${length.passedWhenPadded} of them.`],
    },
    {
      id: "lenient",
      title: "Twelve replies that people labelled, judged against the same rubric",
      habit: diagnose({ agreement: lenient })!,
      lines: [
        `The judge passed all ${lenient.total} replies. It agrees with people on ${lenient.agree} of ${lenient.total}.`,
        `People failed ${lenient.failures}. The judge caught ${lenient.failuresCaught} of them.`,
      ],
    },
  ];
}

export const HABITS: { id: Habit; label: string; why: string }[] = [
  { id: "position", label: "Position bias", why: "The verdict depends on which reply is read first, so the order is doing the judging." },
  { id: "verbosity", label: "Verbosity bias", why: "Padding changes a fail into a pass, so the judge is rewarding length." },
  { id: "lenient", label: "Too lenient", why: "It passes everything. Agreement looks high only because most replies were fine; it catches no failure." },
];

export interface CriterionView {
  id: string;
  text: string;
  agreement: Agreement;
  codeCanCheck: boolean;
  answer: Trust;
  why: string;
}

export function criteria(): CriterionView[] {
  return CRITERIA.map((c) => {
    const a = agreement(verdictsOf(c.judge), verdictsOf(c.human));
    const computed = trustFor({ codeCanCheck: c.codeCanCheck, agreement: a });
    return { id: c.id, text: c.text, agreement: a, codeCanCheck: c.codeCanCheck, answer: computed, why: c.why };
  });
}

export const TRUST_OPTIONS: { id: Trust; label: string }[] = [
  { id: "judge", label: "Use the judge" },
  { id: "code", label: "Use a code check instead" },
  { id: "person", label: "Keep a person" },
];
