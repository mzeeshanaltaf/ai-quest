import { describe, expect, it } from "vitest";
import { SCENARIOS, type Scenario } from "./config";
import { addCard, emptyWindow, judge, removeCard, setReply, usedTokens, type WindowState } from "./logic";

const [refund, plan] = SCENARIOS;

const fill = (scenario: Scenario, ids: string[], reply: number): WindowState =>
  ids.reduce((state, id) => addCard(scenario, state, id), emptyWindow(reply));

const required = ["system", "question", "reply"];

describe("window budget", () => {
  it("adds up the cards, with the reply at the chosen size", () => {
    expect(usedTokens(refund, fill(refund, required, 1000))).toBe(600 + 150 + 1000);
  });

  it("pushes out the oldest chat turn first", () => {
    // turn-1 was added after turn-3, but it is the older turn.
    const state = fill(plan, [...required, "turn-3", "turn-1", "doc-limits"], 1000);
    expect(state.pushedOut).toEqual(["turn-1"]);
    expect(state.cards).toContain("turn-3");
    expect(state.overflowed).toBe(true);
    expect(usedTokens(plan, state)).toBeLessThanOrEqual(plan.budget);
  });

  it("then pushes out the document added first, never a required card", () => {
    const state = fill(refund, [...required, "doc-refunds", "doc-shipping", "doc-history"], 1000);
    expect(state.pushedOut).toEqual(["doc-refunds", "doc-shipping"]);
    expect(state.cards).toEqual([...required, "doc-history"]);
  });

  it("truncates when the reply reserve grows", () => {
    const state = setReply(refund, fill(refund, [...required, "doc-refunds", "doc-shipping"], 1000), 3000);
    expect(state.pushedOut).toEqual(["doc-refunds"]);
  });

  it("remembers an overflow until the window is emptied", () => {
    const state = removeCard(fill(refund, [...required, "doc-refunds", "doc-shipping", "doc-history"], 1000), "doc-shipping");
    expect(state.overflowed).toBe(true);
    expect(state.pushedOut).toEqual([]);
    expect(emptyWindow(1000).overflowed).toBe(false);
  });
});

describe("scoring", () => {
  it.each(SCENARIOS)("$title can be packed for 3 points", (scenario) => {
    const state = fill(scenario, [...required, ...scenario.needed], scenario.minReply);
    expect(judge(scenario, state)).toEqual({ required: true, noOverflow: true, relevant: true, score: 3 });
  });

  it("wants the reply reserve the goal asks for", () => {
    expect(judge(refund, fill(refund, [...required, "doc-refunds"], 500)).required).toBe(false);
  });

  it("marks down an unrelated document", () => {
    const state = fill(refund, [...required, "doc-refunds", "doc-shipping"], 1000);
    expect(judge(refund, state)).toMatchObject({ relevant: false, noOverflow: true, score: 2 });
  });

  it("marks down a missing document", () => {
    expect(judge(refund, fill(refund, required, 1000)).relevant).toBe(false);
  });
});
