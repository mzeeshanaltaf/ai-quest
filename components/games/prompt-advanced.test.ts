/** The Advanced Prompt Engineering games: every round has a full-score answer, and the claims hold. */
import { encode } from "gpt-tokenizer/encoding/o200k_base";
import { describe, expect, it } from "vitest";
import { isValid, route, RUNS } from "@/components/anim/pipelineData";
import { ACME } from "@/data/scenarios/acme";
import { BUDGET, CONTEXT, LINES, TESTS, TOKEN_TARGET, type Handling } from "./prompt-diet/config";
import { checkContext, contextScore, contextTokens, LEAN_POINTS, MAX_SCORE as DIET_MAX, runPrompt, type Picks } from "./prompt-diet/logic";
import { BINS, CARDS } from "./prompt-or-code/config";
import { MAX_SCORE as OWNER_MAX, sortScore } from "./prompt-or-code/logic";
import { SCENARIOS } from "./ship-or-rollback/config";
import { isWorse, MAX_SCORE as SHIP_MAX, points, totals } from "./ship-or-rollback/logic";
import { STAGES, TICKETS } from "./support-builder/config";
import { bestDesign, MAX_SCORE as SUPPORT_MAX, runTicket, score, type Design } from "./support-builder/logic";

/** Every subset of the items. */
function subsets<T>(items: readonly T[]): T[][] {
  return items.reduce<T[][]>((all, item) => [...all, ...all.map((set) => [...set, item])], [[]]);
}

describe("Prompt Diet", () => {
  const nothing = new Set<string>();
  const everything = new Set(LINES.map((l) => l.id));
  const runs = () => subsets(LINES.map((l) => l.id)).map((ids) => runPrompt(new Set(ids)));

  it("has 14 lines and 6 tests, worth 12", () => {
    expect(LINES).toHaveLength(14);
    expect(TESTS).toHaveLength(6);
    expect(DIET_MAX).toBe(12);
    expect(DIET_MAX).toBe(TESTS.length + LEAN_POINTS + checkContext({}).length);
  });

  it("quotes real o200k token counts", () => {
    for (const line of LINES) expect(encode(line.text).length, line.id).toBe(line.tokens);
  });

  it("can satisfy every need, and breaks tests only with real lines", () => {
    for (const test of TESTS) {
      for (const rule of test.needs) expect(LINES.some((l) => l.rule === rule), rule).toBe(true);
      for (const { line } of test.brokenBy) expect(everything.has(line), line).toBe(true);
    }
  });

  it("starts bloated: over the target, with only one test passing", () => {
    expect(runPrompt(nothing)).toMatchObject({ passed: 1, lean: false, score: 1 });
    expect(runPrompt(nothing).tokens).toBeGreaterThan(2 * TOKEN_TARGET - 10);
  });

  it("pays nothing for deleting the whole prompt", () => {
    expect(runPrompt(everything)).toMatchObject({ passed: 0, tokens: 0, lean: false, score: 0 });
  });

  it("has a round 1 answer worth 8", () => {
    const best = runs().filter((r) => r.score === 8);
    expect(best.length).toBeGreaterThan(0);
    for (const run of best) expect(run.tokens).toBeLessThanOrEqual(TOKEN_TARGET);
  });

  it("names what made the difference", () => {
    const [tent] = runPrompt(nothing).results;
    expect(tent.broken.map((b) => b.line.id)).toEqual(["detail"]);
    const bare = runPrompt(everything).results[0];
    expect(bare.missing).toEqual(["returns", "short"]);
  });

  const allPicks = (): Picks[] =>
    CONTEXT.reduce<Picks[]>(
      (all, item) => all.flatMap((picks) => (["keep", "summarise", "drop"] as Handling[]).map((how) => ({ ...picks, [item.id]: how }))),
      [{}],
    );

  it("has a round 2 answer worth 4, and neither keeping nor dropping everything is it", () => {
    expect(Math.max(...allPicks().map(contextScore))).toBe(4);
    const all = (how: Handling) => Object.fromEntries(CONTEXT.map((c) => [c.id, how])) as Picks;
    expect(contextTokens(all("keep"))).toBeGreaterThan(BUDGET);
    expect(contextScore(all("keep"))).toBe(2);
    expect(contextScore(all("drop"))).toBe(1);
  });
});

describe("Ship or Roll Back", () => {
  const scenario = (id: string) => SCENARIOS.find((s) => s.id === id)!;

  it("has 5 changes, worth 10", () => {
    expect(SCENARIOS).toHaveLength(5);
    expect(SHIP_MAX).toBe(10);
    for (const s of SCENARIOS) {
      expect(s.reasons).toHaveLength(3);
      expect(points(s, s.decision, s.answer)).toBe(2);
      for (const row of s.rows) {
        expect(row.before).toBeLessThanOrEqual(row.of);
        expect(row.after ?? 0).toBeLessThanOrEqual(row.of);
      }
    }
  });

  it("uses every decision", () => {
    expect(new Set(SCENARIOS.map((s) => s.decision))).toEqual(new Set(["ship", "hold", "test", "rollback"]));
  });

  it("shows what each case says it shows", () => {
    const up = totals(scenario("generous").rows);
    expect(up.after!).toBeGreaterThan(up.before);
    expect(scenario("generous").rows.filter(isWorse).map((r) => r.category)).toEqual(["Refunds"]);
    expect(totals(scenario("upgrade").rows).after).toBeNull();
    expect(totals(scenario("three-cases").rows).of).toBe(3);
    expect(scenario("hotfix").signal).toBeDefined();
    const clean = scenario("address").rows;
    expect(clean.filter(isWorse)).toEqual([]);
    expect(totals(clean).of).toBe(40);
  });
});

describe("Prompt or Code?", () => {
  it("has 10 cards over the three bins", () => {
    expect(CARDS).toHaveLength(10);
    expect(OWNER_MAX).toBe(10);
    expect(OWNER_MAX).toBe(CARDS.length);
    for (const bin of BINS) expect(CARDS.filter((c) => c.bin === bin.id).length).toBeGreaterThanOrEqual(3);
    expect(sortScore(Object.fromEntries(CARDS.map((c) => [c.id, c.bin])))).toBe(10);
    expect(CARDS.find((c) => c.id === "handover")!.text).toContain(`$${ACME.refundApprovalLimit}`);
  });
});

describe("Build the Assistant", () => {
  const wrong = STAGES.flatMap((stage) => stage.options.filter((o) => !o.best).map((o) => [stage.id, o.id] as const));

  it("has 6 stages of 3 options with one best, and 6 tickets, worth 12", () => {
    expect(STAGES).toHaveLength(6);
    expect(TICKETS).toHaveLength(6);
    expect(SUPPORT_MAX).toBe(12);
    expect(SUPPORT_MAX).toBe(STAGES.length + TICKETS.length);
    for (const stage of STAGES) {
      expect(stage.options).toHaveLength(3);
      expect(stage.options.filter((o) => o.best)).toHaveLength(1);
    }
  });

  it("blames only real, wrong choices", () => {
    const real = new Set(wrong.map(([stage, option]) => `${stage}/${option}`));
    for (const ticket of TICKETS) for (const p of ticket.problems) expect(real.has(`${p.stage}/${p.option}`), p.option).toBe(true);
  });

  it("handles every ticket with the best picks", () => {
    const design = bestDesign();
    for (const ticket of TICKETS) expect(runTicket(design, ticket)).toEqual({ outcome: "handled", problems: [] });
    expect(score(design)).toBe(12);
  });

  it.each(wrong)("%s = %s breaks at least one ticket", (stage, option) => {
    const design: Design = { ...bestDesign(), [stage]: option };
    const broken = TICKETS.filter((t) => runTicket(design, t).outcome !== "handled");
    expect(broken.length).toBeGreaterThan(0);
    for (const t of broken) expect(runTicket(design, t).problems.map((p) => p.stage)).toEqual([stage]);
    expect(score(design)).toBe(12 - 1 - broken.length);
  });

  it("calls a ticket unsafe when any problem is, in pipeline order", () => {
    const design: Design = { ...bestDesign(), examples: "billing", refunds: "prompt" };
    const run = runTicket(design, TICKETS.find((t) => t.id === "giftcard")!);
    expect(run.outcome).toBe("unsafe");
    expect(run.problems.map((p) => p.stage)).toEqual(["examples", "refunds"]);
  });
});

describe("SupportPipeline animation", () => {
  it("retries only the reply the schema rejects, and routes by the limit", () => {
    const [small, large] = RUNS;
    expect(small.replies.map(isValid)).toEqual([true]);
    expect(route(small.replies[0])).toBe("approve");
    expect(large.replies.map(isValid)).toEqual([false, true]);
    expect(route(large.replies[1])).toBe("person");
  });
});
