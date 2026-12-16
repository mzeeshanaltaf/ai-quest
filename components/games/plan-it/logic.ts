/** Plan It: the learner wires a plan and `lib/agents/plan.ts` judges it. */
import { resultText } from "@/components/agents/describe";
import { SURPRISES, wire, type PlanSurprise, type PlanTask } from "@/data/topics/ai-agents/plans";
import { TOOLS } from "@/data/topics/ai-agents/tools";
import { afterSurprise, checkPlan, type NextMove, type PlanCheck } from "@/lib/agents/plan";
import { executeCall } from "@/lib/agents/tools";

export { MAX_SCORE } from "./max";

/** Checks allowed for each plan. */
export const CHECKS = 3;

/** The cards in the plan, each with the cards it waits for. */
export type Wiring = Readonly<Record<string, readonly string[]>>;

export const checkWiring = (task: PlanTask, wiring: Wiring) => checkPlan(wire(task.cards, wiring), task.context);

export function planScore({ valid, unneeded }: PlanCheck): 0 | 1 | 2 {
  if (!valid || unneeded.length > 1) return 0;
  return unneeded.length ? 1 : 2;
}

/** Adds or removes a card. Removing one also removes every wait for it. */
export function toggleCard(wiring: Wiring, id: string): Wiring {
  if (!(id in wiring)) return { ...wiring, [id]: [] };
  return Object.fromEntries(
    Object.entries(wiring)
      .filter(([card]) => card !== id)
      .map(([card, deps]) => [card, deps.filter((d) => d !== id)]),
  );
}

/** Makes `id` wait for `other`, or stop waiting for it. Both must be in the plan. */
export function toggleWait(wiring: Wiring, id: string, other: string): Wiring {
  if (id === other || !(id in wiring) || !(other in wiring)) return wiring;
  const deps = wiring[id];
  return { ...wiring, [id]: deps.includes(other) ? deps.filter((d) => d !== other) : [...deps, other] };
}

export const MOVE_LABELS: Record<NextMove, string> = {
  continue: "Continue the plan",
  replan: "Replan",
  ask: "Stop and ask the user",
};

export const MOVES = Object.keys(MOVE_LABELS) as NextMove[];

const WRONG: Record<NextMove, string> = {
  continue: "Carrying on would act on a plan that no longer fits.",
  replan: "Nothing here calls for a new plan, or nobody knows yet what it should be.",
  ask: "Code already knows enough to decide. Asking would only slow the user down.",
};

/** What the learner sees: the real result of the call, or the customer's words. */
export const observedText = ({ observed }: PlanSurprise) =>
  "message" in observed
    ? observed.message
    : resultText(executeCall(TOOLS, { id: "surprise", ...observed.call }, observed.world).result);

export const surpriseRounds = () =>
  SURPRISES.map((surprise) => {
    const move = afterSurprise(surprise.facts);
    return {
      surprise,
      answer: MOVES.indexOf(move),
      options: MOVES.map((m) => ({ text: MOVE_LABELS[m], why: m === move ? surprise.why : WRONG[m] })),
    };
  });
