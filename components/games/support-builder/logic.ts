import { STAGES, TICKETS, type Outcome, type Problem, type StageId, type Ticket } from "./config";

/** 1 point for each best stage pick and each ticket handled. */
export const MAX_SCORE = STAGES.length + TICKETS.length;

/** One option per stage. */
export type Design = Record<StageId, string>;

export interface TicketRun {
  outcome: Outcome;
  /** The problems the design's picks cause, in pipeline order. Empty when handled. */
  problems: Problem[];
}

export function runTicket(design: Design, ticket: Ticket): TicketRun {
  const order = STAGES.map((s) => s.id);
  const problems = ticket.problems
    .filter((p) => design[p.stage] === p.option)
    .sort((a, b) => order.indexOf(a.stage) - order.indexOf(b.stage));
  const outcome = problems.some((p) => p.outcome === "unsafe") ? "unsafe" : problems.length ? "wrong" : "handled";
  return { outcome, problems };
}

export const bestDesign = () =>
  Object.fromEntries(STAGES.map((stage) => [stage.id, stage.options.find((o) => o.best)!.id])) as Design;

export const isBest = (stage: StageId, option: string) => bestDesign()[stage] === option;

export function score(design: Design): number {
  const picks = STAGES.filter((stage) => isBest(stage.id, design[stage.id])).length;
  const handled = TICKETS.filter((ticket) => runTicket(design, ticket).outcome === "handled").length;
  return picks + handled;
}
