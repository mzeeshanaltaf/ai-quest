/**
 * Regression testing (lesson A17): a candidate against the baseline, case by case, over repeated runs.
 * A case's runs are a string of `P` and `F`. A case that sometimes passes and sometimes fails is flaky.
 * Gates are set per suite: hard (any new failure blocks), soft (no category may drop more than an agreed
 * amount) or report only. The decision names the cases or categories that decided it. The runs themselves are
 * stored, seeded outcomes (Illustrative); every diff, rate and decision here is computed from them.
 */

export interface CaseDef {
  id: string;
  suite: string;
  category: string;
  label: string;
}

/** Runs of every case, by case ID: `PPP`, `PFP`, `FFF`. */
export type Results = Readonly<Record<string, string>>;

export type CaseState = "pass" | "fail" | "flaky";

export function caseState(runs: string): CaseState {
  const p = [...runs].filter((c) => c === "P").length;
  return p === runs.length ? "pass" : p === 0 ? "fail" : "flaky";
}

/** The share of runs that passed. */
export const rateOf = (runs: string) => [...runs].filter((c) => c === "P").length / runs.length;

export type Change = "fixed" | "broken" | "flaky" | "unchanged";

export const CHANGE_LABEL: Record<Change, string> = {
  fixed: "Fixed",
  broken: "Broken",
  flaky: "Flaky",
  unchanged: "Unchanged",
};

export interface CaseDiff {
  def: CaseDef;
  before: string;
  after: string;
  change: Change;
}

const LEVEL: Record<CaseState, number> = { fail: 0, flaky: 1, pass: 2 };

export function diffCases(cases: readonly CaseDef[], base: Results, candidate: Results): CaseDiff[] {
  return cases.map((def) => {
    const before = base[def.id];
    const after = candidate[def.id];
    const a = caseState(after);
    const b = caseState(before);
    const change: Change = a === "flaky" ? "flaky" : LEVEL[a] < LEVEL[b] ? "broken" : LEVEL[a] > LEVEL[b] ? "fixed" : "unchanged";
    return { def, before, after, change };
  });
}

/** The average over cases of the share of runs that passed. */
export function average(cases: readonly CaseDef[], results: Results): number {
  return cases.length === 0 ? 0 : cases.reduce((sum, c) => sum + rateOf(results[c.id]), 0) / cases.length;
}

export interface CategoryRate {
  suite: string;
  category: string;
  before: number;
  after: number;
  cases: number;
}

export function categoryRates(cases: readonly CaseDef[], base: Results, candidate: Results): CategoryRate[] {
  const keys = [...new Set(cases.map((c) => `${c.suite}/${c.category}`))];
  return keys.map((key) => {
    const mine = cases.filter((c) => `${c.suite}/${c.category}` === key);
    return {
      suite: mine[0].suite,
      category: mine[0].category,
      before: average(mine, base),
      after: average(mine, candidate),
      cases: mine.length,
    };
  });
}

export type GateMode = "hard" | "soft" | "report";

export const MODE_NAME: Record<GateMode, string> = {
  hard: "Hard gate: any new failure blocks",
  soft: "Soft gate: no category may drop by more than the threshold",
  report: "Report only: shown, never blocks",
};

export interface Gate {
  suite: string;
  mode: GateMode;
  /** For a soft gate: the largest drop in a category's pass rate that is still fine (0.1 is ten points). */
  maxDrop?: number;
}

/** A number that is only reported, such as the average length of a reply. */
export interface Metric {
  id: string;
  before: number;
  after: number;
}

export type Decision = "ship" | "block" | "rerun";

export interface Reason {
  kind: "case" | "category" | "flaky" | "metric";
  suite: string;
  id: string;
  text: string;
}

export interface GateReport {
  suite: string;
  mode: GateMode;
  status: "pass" | "fail" | "flaky" | "reported";
  reasons: Reason[];
}

export interface ReleaseDecision {
  decision: Decision;
  /** What decided it: the failing cases or categories, or the flaky cases. Empty for a ship. */
  deciding: Reason[];
  gates: GateReport[];
  diffs: CaseDiff[];
  averageBefore: number;
  averageAfter: number;
}

export const DEFAULT_MAX_DROP = 0.1;

/** A metric under a hard or soft gate fails when it moves by more than the threshold, up or down. */
export const METRIC_THRESHOLD = 0.1;

function checkGate(gate: Gate, diffs: readonly CaseDiff[], rates: readonly CategoryRate[], metric?: Metric): GateReport {
  const mine = diffs.filter((d) => d.def.suite === gate.suite);
  const flaky: Reason[] = mine
    .filter((d) => d.change === "flaky")
    .map((d) => ({ kind: "flaky", suite: gate.suite, id: d.def.id, text: `${d.def.id} passed only ${d.after.split("P").length - 1} of ${d.after.length} runs` }));
  if (gate.mode === "report") return { suite: gate.suite, mode: gate.mode, status: "reported", reasons: [] };
  if (metric) {
    const moved = Math.abs(metric.after - metric.before) / metric.before;
    const failed = moved > METRIC_THRESHOLD;
    return {
      suite: gate.suite,
      mode: gate.mode,
      status: failed ? "fail" : "pass",
      reasons: failed ? [{ kind: "metric", suite: gate.suite, id: metric.id, text: `${metric.id} moved from ${metric.before} to ${metric.after}` }] : [],
    };
  }
  if (gate.mode === "hard") {
    const broken: Reason[] = mine.filter((d) => d.change === "broken").map((d) => ({ kind: "case", suite: gate.suite, id: d.def.id, text: `${d.def.id} now fails` }));
    if (broken.length) return { suite: gate.suite, mode: gate.mode, status: "fail", reasons: broken };
    return { suite: gate.suite, mode: gate.mode, status: flaky.length ? "flaky" : "pass", reasons: flaky };
  }
  const limit = gate.maxDrop ?? DEFAULT_MAX_DROP;
  const dropped: Reason[] = rates
    .filter((r) => r.suite === gate.suite && r.before - r.after > limit + 1e-9)
    .map((r) => ({ kind: "category", suite: gate.suite, id: r.category, text: `${r.category} fell from ${Math.round(r.before * 100)}% to ${Math.round(r.after * 100)}%` }));
  if (dropped.length) return { suite: gate.suite, mode: gate.mode, status: "fail", reasons: dropped };
  return { suite: gate.suite, mode: gate.mode, status: flaky.length ? "flaky" : "pass", reasons: flaky };
}

/** The release decision: any failing gate blocks; otherwise flaky cases mean rerun; otherwise ship. */
export function decide(
  cases: readonly CaseDef[],
  base: Results,
  candidate: Results,
  gates: readonly Gate[],
  metrics: readonly Metric[] = [],
): ReleaseDecision {
  const diffs = diffCases(cases, base, candidate);
  const rates = categoryRates(cases, base, candidate);
  const reports = gates.map((g) => checkGate(g, diffs, rates, metrics.find((m) => m.id === g.suite)));
  const failing = reports.filter((r) => r.status === "fail");
  const flaky = reports.filter((r) => r.status === "flaky");
  const decision: Decision = failing.length ? "block" : flaky.length ? "rerun" : "ship";
  return {
    decision,
    deciding: (decision === "block" ? failing : decision === "rerun" ? flaky : []).flatMap((r) => r.reasons),
    gates: reports,
    diffs,
    averageBefore: average(cases, base),
    averageAfter: average(cases, candidate),
  };
}

/** What the decision's deciding cases or categories are called, to compare with a learner's pick. */
export const decidingKey = (d: ReleaseDecision) => (d.deciding.length ? d.deciding.map((r) => r.id).join("+") : "none");

/** A team that looks only at the average ships anything that doesn't lower it. */
export const averageOnlyShips = (d: ReleaseDecision) => d.averageAfter >= d.averageBefore - 1e-9;

export function counts(diffs: readonly CaseDiff[]): Record<Change, number> {
  const out: Record<Change, number> = { fixed: 0, broken: 0, flaky: 0, unchanged: 0 };
  for (const d of diffs) out[d.change] += 1;
  return out;
}
