/** Routing the six requests with the chosen descriptions, and the three "which piece?" scenarios. */
import {
  DESCRIPTIONS,
  DESIGNS,
  REQUESTS,
  runScenario,
  SCENARIOS,
  SPECIALIST_NAMES,
  SPECIALISTS,
  TEAM_WORLD,
  teamWith,
  type DesignId,
  type Specialist,
} from "@/data/topics/ai-agents/team";
import { runTeam } from "@/lib/agents/handoffs";

export { MAX_SCORE } from "./max";

/** The chosen option ID for each specialist. */
export type Picks = Record<Specialist, string>;

export const descriptionsFor = (picks: Picks) =>
  Object.fromEntries(SPECIALISTS.map((id) => [id, DESCRIPTIONS[id].find((o) => o.id === picks[id])!.text])) as Record<
    Specialist,
    string
  >;

export function routeAll(picks: Picks) {
  const team = teamWith(descriptionsFor(picks));
  return REQUESTS.map((request) => {
    const to = runTeam(team, request.text, TEAM_WORLD).agent;
    const took = to === "triage" ? "Triage kept it" : SPECIALIST_NAMES[to as Specialist];
    return { request, took, right: to === request.truth };
  });
}

export const routeScore = (picks: Picks) => routeAll(picks).filter((r) => r.right).length;

const DESIGN_IDS = Object.keys(DESIGNS) as DesignId[];

/** Each scenario as a one-try question, its verdicts taken from a run of each design. */
export const scenarioRounds = () =>
  SCENARIOS.map((scenario) => ({
    scenario,
    options: DESIGN_IDS.map((design) => {
      const run = runScenario(scenario, design);
      return { text: DESIGNS[design], why: scenario.met(run) ? scenario.why : scenario.shows(run) };
    }),
    answer: DESIGN_IDS.findIndex((design) => scenario.met(runScenario(scenario, design))),
  }));
