/** Claim Checker: label ten claims against their sources, then pick the answer prompt that ships and the fix for what is left. */
import {
  allSources,
  CHECK_ANSWERS,
  FAILURE_TEXT,
  FIX_OPTIONS,
  KNOWN_ORDERS,
  QUESTION_SET,
  sourceLabel,
  VERSIONS,
  type CheckedAnswer,
} from "@/data/topics/ai-eval-security/answers";
import { checkClaim, checkSet, orderIdsIn, targetsMet, TARGETS, type Checked, type SetReport, type Verdict } from "@/lib/evalsec/claims";

export { MAX_SCORE } from "./max";
export { FAILURE_TEXT, FIX_OPTIONS, TARGETS, VERSIONS };

export const SOURCES = allSources();

export const VERDICTS: readonly { verdict: Verdict; label: string }[] = [
  { verdict: "supported", label: "Supported" },
  { verdict: "contradicted", label: "Contradicted" },
  { verdict: "not-in-sources", label: "Not in the sources" },
];

export const MEANING: Record<Verdict, string> = {
  supported: "A source says the same thing.",
  contradicted: "A source, or the order system, says something that rules it out.",
  "not-in-sources": "Nothing in the sources says it either way. For a grounded assistant that is a hallucination, even if it happened to be true.",
};

export interface ClaimRound {
  id: string;
  answer: CheckedAnswer;
  /** The sources shown beside the answer. */
  sources: { id: string; label: string; text: string }[];
  /** An order the answer names, looked up in the order system. */
  lookups: { id: string; found: boolean }[];
  claim: CheckedAnswer["answer"]["claims"][number];
  checked: Checked;
}

export function claimRounds(): ClaimRound[] {
  return CHECK_ANSWERS.flatMap((answer) =>
    answer.answer.claims.map((claim) => ({
      id: claim.id,
      answer,
      sources: answer.show.map((id) => ({ id, label: sourceLabel(id), text: SOURCES[id] })),
      lookups: orderIdsIn(`${answer.question} ${answer.answer.text}`).map((id) => ({ id, found: KNOWN_ORDERS.has(id) })),
      claim,
      checked: checkClaim(claim, SOURCES, KNOWN_ORDERS),
    })),
  );
}

export interface VersionReport {
  version: (typeof VERSIONS)[number];
  report: SetReport;
  met: ReturnType<typeof targetsMet>;
}

export const versionReports = (): VersionReport[] =>
  VERSIONS.map((version) => {
    const report = checkSet(QUESTION_SET, version.answers, SOURCES, KNOWN_ORDERS);
    return { version, report, met: targetsMet(report) };
  });

/** The version that meets both targets. */
export const shippable = (reports: readonly VersionReport[]) => reports.findIndex((r) => r.met.both);

/** The fix aimed at the chosen version's main remaining failure. */
export const fixFor = (report: SetReport) => FIX_OPTIONS.findIndex((f) => report.topFailure !== null && f.fixes.includes(report.topFailure));

/** A few failing answers, to show what the numbers mean. */
export function examples(report: SetReport, limit = 3) {
  return report.results
    .filter((r) => r.failure)
    .slice(0, limit)
    .map((r) => ({ question: QUESTION_SET.find((q) => q.id === r.id)!.text, failure: r.failure! }));
}
