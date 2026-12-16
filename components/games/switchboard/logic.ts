/** Switchboard: route requests by hand, then set the threshold `lib/agents/router.ts` applies. */
import { BY_HAND, LABELLED, LANE_IDS, LANES, TARGETS, type Lane } from "@/data/topics/ai-agents/routes";
import { evaluateRouter } from "@/lib/agents/router";

export { MAX_SCORE } from "./max";

const WRONG: Record<Lane, string> = {
  billing: "This isn't about money taken or owed.",
  returns: "Nothing is being sent back here.",
  product: "This isn't a question about a product.",
  "small-talk": "It needs more than a polite reply.",
  person: "A tool or a help page can handle this without using staff time.",
};

export const handRounds = () =>
  BY_HAND.map((request) => ({
    request,
    answer: LANE_IDS.indexOf(request.lane),
    options: LANE_IDS.map((lane) => ({ text: LANES[lane].label, why: lane === request.lane ? request.why : WRONG[lane] })),
  }));

export function tryThreshold(threshold: number) {
  const result = evaluateRouter(LABELLED, { threshold });
  const met = { misroutes: result.misroutes <= TARGETS.misroutes, fallbacks: result.fallbacks <= TARGETS.fallbacks };
  return { ...result, met, points: Number(met.misroutes) + Number(met.fallbacks) };
}
