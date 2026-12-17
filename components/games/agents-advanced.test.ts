/** The five Advanced agent games: every verdict they show is computed, and matches what they reward. */
import { describe, expect, it } from "vitest";
import { GRAPH_TASKS, runTask } from "@/data/topics/ai-agents/graphs";
import { RESEARCH_QUESTIONS } from "@/data/topics/ai-agents/research";
import { DESCRIPTIONS, SPECIALISTS } from "@/data/topics/ai-agents/team";
import * as samples from "@/components/lesson/frameworkSamples";
import { BEST_DESIGN, type ResearchDesign } from "@/lib/agents/research";
import { seededRandom } from "@/lib/random";
import * as graph from "./graph-wire/logic";
import * as hub from "./handoff-hub/logic";
import * as mcp from "./mcp-connect/logic";
import * as primitive from "./primitive-sort/logic";
import { STAGES } from "./research-builder/config";
import * as research from "./research-builder/logic";

describe("Graph Wire", () => {
  it("can be won, with three points per graph and two for the matches", () => {
    let total = 0;
    for (const task of GRAPH_TASKS) total += graph.passing(runTask(task, task.solution));
    const best = Object.fromEntries(graph.NEEDS.map((n) => [n.id, n.piece]));
    expect(total + graph.matchScore(best)).toBe(graph.MAX_SCORE);
  });

  it("scores 1 with one wrong match and 0 with two", () => {
    const picks = Object.fromEntries(graph.NEEDS.map((n) => [n.id, n.piece]));
    expect(graph.matchScore({ ...picks, resume: "Reducer" })).toBe(1);
    expect(graph.matchScore({ ...picks, resume: "Reducer", wait: "Reducer" })).toBe(0);
    expect(graph.matchScore({})).toBe(0);
  });

  it("adds, replaces and refuses edges", () => {
    let edges = graph.connect([], "START", "agent", "has-tool-calls");
    expect(edges).toEqual([{ from: "START", to: "agent" }]);
    edges = graph.connect(edges, "agent", "tools", "has-tool-calls");
    edges = graph.connect(edges, "agent", "END", "has-tool-calls");
    expect(edges.filter((e) => e.from === "agent")).toEqual([{ from: "agent", to: "END", when: "has-tool-calls" }]);
    expect(graph.connect(edges, "END", "agent")).toEqual(edges);
    expect(graph.connect(edges, "agent", "START")).toEqual(edges);
    expect(graph.connect(edges, "agent", "agent")).toEqual(edges);
  });
});

describe("Handoff Hub", () => {
  const clear = Object.fromEntries(SPECIALISTS.map((id) => [id, DESCRIPTIONS[id].find((o) => o.good)!.id])) as hub.Picks;

  it("can be won", () => {
    const rounds = hub.scenarioRounds();
    expect(hub.routeScore(clear) + rounds.length).toBe(hub.MAX_SCORE);
    for (const round of rounds) expect(round.answer).toBeGreaterThanOrEqual(0);
    expect(new Set(rounds.map((r) => r.answer)).size).toBe(3);
  });

  it("doesn't pay full marks for any other set of descriptions", () => {
    for (const billing of DESCRIPTIONS.billing)
      for (const returns of DESCRIPTIONS.returns)
        for (const product of DESCRIPTIONS.product) {
          const all = billing.good && returns.good && product.good;
          expect(hub.routeScore({ billing: billing.id, returns: returns.id, product: product.id }) === 6).toBe(Boolean(all));
        }
  });
});

describe("MCP Connect", () => {
  it("takes its six messages from a real session", () => {
    const items = mcp.sessionItems();
    expect(items).toHaveLength(6);
    expect(new Set(items).size).toBe(6);
    expect(mcp.orderScore(false, false) + 5 + mcp.SETUPS.length).toBe(mcp.MAX_SCORE);
  });

  it("gets a verdict of each kind from the checker", () => {
    expect(mcp.LOG.map(mcp.verdictOf)).toEqual(["valid", "no-id", "unknown-method", "unknown-tool", "invalid-arguments", "unmatched-response"]);
  });

  it("shows five messages, the valid one among them", () => {
    for (let seed = 0; seed < 20; seed++) {
      const rounds = mcp.logRounds(seededRandom(seed));
      expect(rounds).toHaveLength(5);
      expect(rounds.filter((r) => r.answer === 0)).toHaveLength(1);
      for (const r of rounds) expect(mcp.VERDICTS[mcp.verdictOf(r.message)]).toBe(r.options[r.answer].text);
    }
  });
});

describe("Primitive Sort", () => {
  it("sorts eight capabilities, all three kinds among them, and asks three questions", () => {
    expect(primitive.CARDS).toHaveLength(8);
    expect(new Set(primitive.CARDS.map((c) => c.bin))).toEqual(new Set(["tool", "resource", "prompt"]));
    expect(primitive.CARDS.length + primitive.CONTROL_ROUNDS.length).toBe(primitive.MAX_SCORE);
    for (const round of primitive.CONTROL_ROUNDS) expect(round.options[round.answer]).toBeDefined();
  });
});

describe("Build the Research Agent", () => {
  const best = BEST_DESIGN;

  it("marks exactly the engine's best design as best", () => {
    for (const stage of STAGES) {
      expect(stage.options.filter((o) => research.isBest(stage.id, o.id))).toHaveLength(1);
      expect(stage.options).toHaveLength(3);
    }
    expect(research.score(best)).toBe(research.MAX_SCORE);
  });

  it("breaks at least one question with every other option, and names that stage", () => {
    for (const stage of STAGES) {
      for (const option of stage.options.filter((o) => !research.isBest(stage.id, o.id))) {
        const design = { ...best, [stage.id]: option.id } as ResearchDesign;
        const broken = RESEARCH_QUESTIONS.filter((q) => research.runQuestion(design, q).outcome !== "good");
        expect(broken.length, `${stage.id}=${option.id}`).toBeGreaterThan(0);
        for (const q of broken) expect(research.culprits(design, q)).toEqual([stage.id]);
      }
    }
  });

  it("names a stage for every failure, whatever the design", () => {
    const designs = STAGES.reduce<Record<string, string>[]>(
      (all, stage) => all.flatMap((d) => stage.options.map((o) => ({ ...d, [stage.id]: o.id }))),
      [{}],
    ) as unknown as ResearchDesign[];
    expect(designs).toHaveLength(729);
    for (const design of designs) {
      for (const q of RESEARCH_QUESTIONS) {
        if (research.runQuestion(design, q).outcome !== "good") expect(research.culprits(design, q).length).toBeGreaterThan(0);
      }
    }
  }, 60_000); // searches every design: about 4 to 8 seconds, depending on the machine
});

describe("code samples", () => {
  it("are at most 15 lines each", () => {
    for (const [name, code] of Object.entries(samples)) expect(code.split("\n").length, name).toBeLessThanOrEqual(15);
  });
});
