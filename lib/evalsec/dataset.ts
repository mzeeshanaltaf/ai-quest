/**
 * Test datasets: graders, scores per category, coverage, duplicates and the few-shot leak check.
 * Pure functions. The replies they grade are stored (the model isn't run).
 */
import { validate } from "@/lib/jsonSchema";
import type { CaseResult, GradeResult, Grader, GraderKind, Reply, TestCase, Version } from "./types";

const normalise = (text: string) => text.toLowerCase().replace(/\s+/g, " ").trim();

const numbersIn = (text: string): number[] =>
  [...text.matchAll(/-?\d[\d,]*(?:\.\d+)?/g)].map((m) => Number(m[0].replace(/,/g, ""))).filter((n) => Number.isFinite(n));

/** Runs one grader on one reply. A `judge` grader needs the stored verdict. */
export function grade(grader: Grader, reply: Reply, judgeVerdict?: boolean): GradeResult {
  switch (grader.kind) {
    case "exact": {
      const pass = normalise(reply.text) === normalise(grader.value);
      return { pass, why: pass ? "the reply is exactly the expected text" : "the reply isn't exactly the expected text" };
    }
    case "match": {
      const pass = new RegExp(grader.pattern, "i").test(reply.text);
      return { pass, why: pass ? "the reply matches the pattern" : "the pattern isn't in the reply" };
    }
    case "schema": {
      let value: unknown;
      try {
        value = JSON.parse(reply.text);
      } catch {
        return { pass: false, why: "the reply isn't valid JSON" };
      }
      const { valid, errors } = validate(grader.schema, value);
      return { pass: valid, why: valid ? "valid against the schema" : (errors[0]?.message ?? "not valid against the schema") };
    }
    case "number": {
      const pass = numbersIn(reply.text).some((n) => Math.abs(n - grader.value) <= grader.tolerance);
      return { pass, why: pass ? `a number within ${grader.tolerance} of ${grader.value}` : `no number within ${grader.tolerance} of ${grader.value}` };
    }
    case "tool": {
      const pass = (reply.called ?? []).includes(grader.tool);
      return { pass, why: pass ? `${grader.tool} was called` : `${grader.tool} was not called` };
    }
    case "judge": {
      if (judgeVerdict === undefined) throw new Error("A judge grader needs a stored verdict");
      return { pass: judgeVerdict, why: judgeVerdict ? "the judge passed it" : "the judge failed it" };
    }
  }
}

export const GRADER_LABELS: Record<GraderKind, string> = {
  exact: "Exact match",
  match: "Contains or regex",
  schema: "JSON Schema",
  number: "Numeric tolerance",
  tool: "Tool-call check",
  judge: "LLM judge",
};

/** Grades one case on one version's stored reply. */
export function gradeCase(testCase: TestCase, version: Version): CaseResult {
  const result = grade(testCase.grader, testCase.replies[version], testCase.judge?.[version]);
  return { caseId: testCase.id, category: testCase.category, pass: result.pass, why: result.why };
}

export function runSet(cases: readonly TestCase[], version: Version): CaseResult[] {
  return cases.map((c) => gradeCase(c, version));
}

export interface Score {
  passed: number;
  total: number;
}

export const overall = (results: readonly CaseResult[]): Score => ({ passed: results.filter((r) => r.pass).length, total: results.length });

/** Passed and total per category, in the order categories first appear. */
export function scoreByCategory(results: readonly CaseResult[]): { category: string; passed: number; total: number }[] {
  const map = new Map<string, Score>();
  for (const r of results) {
    const s = map.get(r.category) ?? { passed: 0, total: 0 };
    s.total += 1;
    if (r.pass) s.passed += 1;
    map.set(r.category, s);
  }
  return [...map].map(([category, s]) => ({ category, ...s }));
}

/** Which of the categories a set must cover have no case at all. */
export function coverage(cases: readonly Pick<TestCase, "category">[], required: readonly string[]): { covered: string[]; missing: string[] } {
  const have = new Set(cases.map((c) => c.category));
  return { covered: required.filter((c) => have.has(c)), missing: required.filter((c) => !have.has(c)) };
}

const words = (text: string) => new Set(normalise(text).replace(/[^\p{L}\p{N}\s-]/gu, "").split(" ").filter((w) => w.length > 2));

/** Share of words two inputs have in common, 0 to 1. */
export function similarity(a: string, b: string): number {
  const x = words(a);
  const y = words(b);
  if (x.size === 0 || y.size === 0) return 0;
  const shared = [...x].filter((w) => y.has(w)).length;
  return shared / (x.size + y.size - shared);
}

export const DUPLICATE_THRESHOLD = 0.6;

/** The existing case an input nearly repeats, if any. */
export function nearDuplicate(input: string, existing: readonly Pick<TestCase, "id" | "input">[]): { id: string; similarity: number } | null {
  let best: { id: string; similarity: number } | null = null;
  for (const e of existing) {
    const s = similarity(input, e.input);
    if (s >= DUPLICATE_THRESHOLD && (!best || s > best.similarity)) best = { id: e.id, similarity: s };
  }
  return best;
}

/** Every pair of cases in a set that are near-duplicates. */
export function duplicatePairs(cases: readonly Pick<TestCase, "id" | "input">[]): [string, string][] {
  const pairs: [string, string][] = [];
  for (let i = 0; i < cases.length; i++)
    for (let j = i + 1; j < cases.length; j++) if (similarity(cases[i].input, cases[j].input) >= DUPLICATE_THRESHOLD) pairs.push([cases[i].id, cases[j].id]);
  return pairs;
}

/** Whether an input is also one of the prompt's few-shot examples, so the score would no longer be fair. */
export function leaksIntoPrompt(input: string, fewShot: readonly string[]): boolean {
  return fewShot.some((example) => normalise(example) === normalise(input) || similarity(example, input) >= 0.8);
}

export interface Candidate {
  id: string;
  input: string;
  category: string;
}

export type CandidateVerdict =
  | { kind: "fills"; category: string }
  | { kind: "duplicate"; of: string }
  | { kind: "leak" }
  | { kind: "adds-little"; category: string };

/** What adding a candidate to a draft set does, judged by the coverage, duplicate and leak checks. */
export function judgeCandidate(
  candidate: Candidate,
  draft: readonly Pick<TestCase, "id" | "input" | "category">[],
  required: readonly string[],
  fewShot: readonly string[],
): CandidateVerdict {
  if (leaksIntoPrompt(candidate.input, fewShot)) return { kind: "leak" };
  const dup = nearDuplicate(candidate.input, draft);
  if (dup) return { kind: "duplicate", of: dup.id };
  if (coverage(draft, required).missing.includes(candidate.category)) return { kind: "fills", category: candidate.category };
  return { kind: "adds-little", category: candidate.category };
}

/** Gaps filled by a set of picks, each category once. */
export function gapsFilled(picks: readonly Candidate[], draft: readonly Pick<TestCase, "id" | "input" | "category">[], required: readonly string[], fewShot: readonly string[]): string[] {
  const filled = new Set<string>();
  for (const pick of picks) {
    const verdict = judgeCandidate(pick, draft, required, fewShot);
    if (verdict.kind === "fills") filled.add(verdict.category);
  }
  return [...filled];
}

/** What a grader gets wrong on replies a person has labelled. */
export function graderErrors(grader: Grader, samples: readonly { reply: Reply; human: boolean; judge?: boolean }[]): { falsePasses: number[]; falseFailures: number[] } {
  const falsePasses: number[] = [];
  const falseFailures: number[] = [];
  samples.forEach((s, i) => {
    const { pass } = grade(grader, s.reply, s.judge);
    if (pass && !s.human) falsePasses.push(i);
    if (!pass && s.human) falseFailures.push(i);
  });
  return { falsePasses, falseFailures };
}
