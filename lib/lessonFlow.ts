/**
 * Which steps of a lesson are visible and when Continue unlocks. Pure, so the lock rules are
 * testable: a check must be answered and a game must be finished or skipped.
 */

export type StepKind = "explain" | "animation" | "game" | "check" | "recap";

export interface StepInfo {
  kind: StepKind;
  title: string;
  /** A check step that merged several questions (one at a time); absent means one. */
  checks?: number;
}

export interface FlowState {
  /** Index of the furthest step on screen. */
  revealed: number;
  /** Steps whose check was answered or whose game was finished or skipped. */
  resolved: readonly number[];
  /** Steps before this index were restored from saved progress and count as done. */
  restored: number;
}

export type FlowAction =
  | { type: "continue" }
  | { type: "resolve"; index: number }
  | { type: "restore"; to: number }
  | { type: "showAll" };

export const initialFlow: FlowState = { revealed: 0, resolved: [], restored: 0 };

export const isResolved = (state: FlowState, index: number) => index < state.restored || state.resolved.includes(index);

/** What holds the learner on the current step, or null when Continue is unlocked. */
export function blockedBy(state: FlowState, steps: readonly StepInfo[]): "check" | "game" | null {
  const kind = steps[state.revealed]?.kind;
  if ((kind !== "check" && kind !== "game") || isResolved(state, state.revealed)) return null;
  return kind;
}

export const isLastStep = (state: FlowState, steps: readonly StepInfo[]) => state.revealed >= steps.length - 1;

export const canContinue = (state: FlowState, steps: readonly StepInfo[]) =>
  !isLastStep(state, steps) && blockedBy(state, steps) === null;

export function flowReducer(state: FlowState, action: FlowAction, steps: readonly StepInfo[]): FlowState {
  switch (action.type) {
    case "continue":
      return canContinue(state, steps) ? { ...state, revealed: state.revealed + 1 } : state;
    case "resolve":
      return isResolved(state, action.index) ? state : { ...state, resolved: [...state.resolved, action.index] };
    case "restore": {
      const to = Math.max(0, Math.min(steps.length - 1, action.to));
      return { revealed: to, resolved: [], restored: to };
    }
    case "showAll":
      return { revealed: steps.length - 1, resolved: [], restored: steps.length };
  }
}

/** A check step's first question's position among all the lesson's questions, from 0. */
export const checkOrdinal = (steps: readonly StepInfo[], index: number) =>
  steps.slice(0, index).reduce((n, s) => n + (s.kind === "check" ? (s.checks ?? 1) : 0), 0);
