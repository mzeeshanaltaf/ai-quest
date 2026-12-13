import { describe, expect, it } from "vitest";
import { PIPELINE, ROUNDS } from "./attention-beams/config";
import { answerOf, attentionScore, isMasked, MAX_SCORE as ATTENTION_MAX } from "./attention-beams/logic";
import { CHOICES, SCENARIOS } from "./host-or-hosted/config";
import { choiceScore, MAX_SCORE as HOSTING_MAX, meterWord } from "./host-or-hosted/logic";
import { TASKS } from "./modality-match/config";
import { isRight, MAX_SCORE as MODALITY_MAX, needsGeneration } from "./modality-match/logic";
import { JOBS } from "./model-matchmaker/config";
import { bestPicks, jobScore, MAX_SCORE as MATCHMAKER_MAX, mismatches, pickLabel } from "./model-matchmaker/logic";

describe("Attention Beams", () => {
  it("has rounds whose weights fit the sentence and whose answer can be tapped", () => {
    for (const round of ROUNDS) {
      expect(round.weights).toHaveLength(round.tokens.length);
      expect(round.weights.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 1);
      expect(answerOf(round)).not.toBe(round.query);
      expect(isMasked(round, answerOf(round))).toBe(false);
      round.weights.forEach((w, i) => isMasked(round, i) && expect(w).toBe(0));
    }
    expect(PIPELINE).toHaveLength(5);
  });

  it("scores 1 per sentence plus the pipeline points", () => {
    const right = ROUNDS.map(answerOf);
    expect(attentionScore(right, 2)).toBe(ATTENTION_MAX);
    expect(ATTENTION_MAX).toBe(ROUNDS.length + 2);
    expect(attentionScore([right[0], -1, right[2], -1, -1], 1)).toBe(3);
  });
});

describe("Host or Hosted", () => {
  it("gives 1 for the best choice and ½ for the alternative", () => {
    const hospital = SCENARIOS.find((s) => s.id === "hospital")!;
    expect(CHOICES.map((c) => choiceScore(hospital, c.id))).toEqual([0, 1, 0.5]);
    expect(SCENARIOS.reduce((sum, s) => sum + choiceScore(s, s.best), 0)).toBe(HOSTING_MAX);
    expect(HOSTING_MAX).toBe(6);
  });

  it("makes every choice the best one somewhere", () => {
    expect(new Set(SCENARIOS.map((s) => s.best))).toEqual(new Set(["hosted", "self", "hybrid"]));
  });

  it("words the meter levels", () => {
    expect([1, 3, 5].map(meterWord)).toEqual(["Low", "Medium", "High"]);
  });
});

describe("Modality Match", () => {
  const task = (id: string) => TASKS.find((t) => t.id === id)!;

  it("needs input, output and the generation flag all right", () => {
    const product = task("product");
    expect(isRight(product, { input: "text", output: "image", generates: true })).toBe(true);
    expect(isRight(product, { input: "text", output: "image", generates: false })).toBe(false);
    expect(isRight(product, { input: "image", output: "image", generates: true })).toBe(false);
    expect(isRight(task("pdf"), { input: "document", output: "audio", generates: false })).toBe(false);
  });

  it("accepts a stated alternative input", () => {
    expect(isRight(task("form"), { input: "document", output: "text", generates: false })).toBe(true);
  });

  it("has 8 tasks, some of which need generation", () => {
    expect(MODALITY_MAX).toBe(8);
    expect(TASKS.filter(needsGeneration).map((t) => t.id)).toEqual(["product", "translate"]);
  });
});

describe("Model Matchmaker", () => {
  const job = (id: string) => JOBS.find((j) => j.id === id)!;
  const best = (id: string) => bestPicks(job(id)).map(pickLabel);

  it("has a best pick for every job", () => {
    expect(best("tickets")).toEqual(["Fast small hosted", "Self-hosted open 8B"]);
    expect(best("contracts")).toEqual(["Frontier hosted"]);
    expect(best("clinic")).toEqual(["Self-hosted open 8B"]);
    expect(best("receipts")).toEqual(["Multimodal mid-tier"]);
    expect(best("helpdesk")).toEqual(["Frontier hosted with routing"]);
    expect(best("meetings")).toEqual(["Multimodal mid-tier"]);
    expect(MATCHMAKER_MAX).toBe(12);
  });

  it("takes a point off per soft mismatch", () => {
    expect(jobScore(job("receipts"), { model: "frontier", routing: false })).toBe(1);
    expect(jobScore(job("helpdesk"), { model: "frontier", routing: false })).toBe(0);
    expect(jobScore(job("contracts"), { model: "frontier", routing: true })).toBe(1);
    expect(jobScore(job("tickets"), { model: "small", routing: true })).toBe(1);
  });

  it("scores nothing when the pick can't do the job", () => {
    // Routing through a hosted model breaks a keep-it-in-house rule.
    expect(jobScore(job("clinic"), { model: "open", routing: true })).toBe(0);
    expect(jobScore(job("receipts"), { model: "small", routing: false })).toBe(0);
    expect(jobScore(job("contracts"), { model: "small", routing: false })).toBe(0);
    expect(mismatches(job("clinic"), { model: "frontier", routing: false }).map((m) => m.reason)).toEqual([
      "Privacy: the data would be sent to a provider.",
    ]);
  });
});
