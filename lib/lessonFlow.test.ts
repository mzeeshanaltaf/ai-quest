import { describe, expect, it } from "vitest";
import {
  blockedBy,
  canContinue,
  checkOrdinal,
  flowReducer,
  initialFlow,
  isResolved,
  type FlowAction,
  type FlowState,
  type StepInfo,
  type StepKind,
} from "./lessonFlow";

const STEPS: StepInfo[] = (["explain", "game", "check", "check", "recap"] as StepKind[]).map((kind) => ({
  kind,
  title: kind,
}));

const run = (...actions: FlowAction[]) =>
  actions.reduce<FlowState>((state, action) => flowReducer(state, action, STEPS), initialFlow);

const next: FlowAction = { type: "continue" };
const resolve = (index: number): FlowAction => ({ type: "resolve", index });

describe("lesson lock rules", () => {
  it("moves on from an explain step", () => {
    expect(run(next).revealed).toBe(1);
  });

  it("holds on a game until it is finished or skipped", () => {
    expect(blockedBy(run(next), STEPS)).toBe("game");
    expect(run(next, next).revealed).toBe(1);
    expect(run(next, resolve(1), next).revealed).toBe(2);
  });

  it("holds on a check until it is answered", () => {
    const atCheck = run(next, resolve(1), next);
    expect(blockedBy(atCheck, STEPS)).toBe("check");
    expect(canContinue(atCheck, STEPS)).toBe(false);
    expect(run(next, resolve(1), next, resolve(2), next).revealed).toBe(3);
  });

  it("stops at the last step", () => {
    const end = run(next, resolve(1), next, resolve(2), next, resolve(3), next);
    expect(end.revealed).toBe(4);
    expect(canContinue(end, STEPS)).toBe(false);
    expect(flowReducer(end, next, STEPS)).toBe(end);
  });

  it("treats steps before a restored position as done, but not the step itself", () => {
    const state = run({ type: "restore", to: 3 });
    expect(state.revealed).toBe(3);
    expect(isResolved(state, 2)).toBe(true);
    expect(blockedBy(state, STEPS)).toBe("check");
  });

  it("keeps a restore inside the lesson", () => {
    expect(run({ type: "restore", to: 99 }).revealed).toBe(4);
  });

  it("shows everything, all answered", () => {
    const state = run({ type: "showAll" });
    expect(state.revealed).toBe(4);
    expect(isResolved(state, 4)).toBe(true);
  });
});

describe("checkOrdinal", () => {
  it("counts only the check steps before", () => {
    expect(checkOrdinal(STEPS, 2)).toBe(0);
    expect(checkOrdinal(STEPS, 3)).toBe(1);
  });

  it("counts every question of a merged check step", () => {
    const merged: StepInfo[] = [
      { kind: "explain", title: "a" },
      { kind: "check", title: "b", checks: 3 },
      { kind: "check", title: "c" },
    ];
    expect(checkOrdinal(merged, 1)).toBe(0);
    expect(checkOrdinal(merged, 2)).toBe(3);
  });
});
