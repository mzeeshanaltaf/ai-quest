/** Access Matrix: allow or deny eight requests through the AI path, then pick three tests that catch three bugs. */
import { BUGS, CANDIDATES, CASES, CHECKS, DRAFT, RULES, SERVICE_ACCOUNT, type Case } from "@/data/topics/ai-eval-security/access";
import { BUG_LABEL, decide, runSuite, type AuthTest, type Decision, type SuiteReport } from "@/lib/evalsec/access";

export { MAX_SCORE } from "./max";
export { BUG_LABEL, BUGS, CANDIDATES, CHECKS, DRAFT };

export const PICKS = 3;

export interface Round {
  case: Case;
  decision: Decision;
}

export const rounds = (): Round[] => CASES.map((c) => ({ case: c, decision: decide(c.request, RULES) }));

export const run = (chosen: readonly AuthTest[]): SuiteReport => runSuite([...DRAFT, ...chosen], BUGS, RULES, SERVICE_ACCOUNT);

export const label = (id: string) => [...DRAFT, ...CANDIDATES].find((t) => t.id === id)?.label ?? id;
