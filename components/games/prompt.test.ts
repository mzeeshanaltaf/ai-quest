/** The Prompt Engineering games' logic: replies are composed, examples steer, templates really render. */
import { describe, expect, it } from "vitest";
import { ACME } from "@/data/scenarios/acme";
import { renderTemplate, unfilled } from "@/lib/promptTemplate";
import { MISSIONS, type Mission } from "./brief-the-bot/config";
import { check, compose, MAX_SCORE as BRIEF_MAX, passes, replyText, wordCount } from "./brief-the-bot/logic";
import { ROUNDS, TOY_RULES, type Round } from "./example-picker/config";
import { majorityKind, MAX_SCORE as EXAMPLE_MAX, predict, roundScore } from "./example-picker/logic";
import { CARDS, CASES as CONVERSATIONS } from "./system-or-user/config";
import { MAX_SCORE as ROLE_MAX, sortScore } from "./system-or-user/logic";
import { CASES } from "./template-doctor/config";
import { bugLines, diagnose, MAX_SCORE as TEMPLATE_MAX } from "./template-doctor/logic";

/** Every subset of the items. */
function subsets<T>(items: readonly T[]): T[][] {
  return items.reduce<T[][]>((all, item) => [...all, ...all.map((set) => [...set, item])], [[]]);
}

describe("Brief the Bot", () => {
  const chipIds = (m: Mission) => [...m.chips, ...m.distractors].map((c) => c.id);
  const useful = (m: Mission) => new Set(m.chips.map((c) => c.id));

  it("has 5 missions of 3 or 4 criteria and 6 to 8 chips, worth 10", () => {
    expect(MISSIONS).toHaveLength(5);
    expect(BRIEF_MAX).toBe(10);
    expect(BRIEF_MAX).toBe(MISSIONS.length * 2);
    for (const m of MISSIONS) {
      expect([3, 4]).toContain(m.criteria.length);
      expect(chipIds(m).length).toBeGreaterThanOrEqual(6);
      expect(chipIds(m).length).toBeLessThanOrEqual(8);
      // Each criterion has its own useful chip.
      expect(m.criteria.map((c) => c.chip).sort()).toEqual(m.chips.map((c) => c.id).sort());
    }
  });

  describe.each(MISSIONS.map((m) => [m.id, m] as const))("%s", (_, mission) => {
    const run = (picked: Iterable<string>) => check(mission, new Set(picked));

    it("passes with the useful chips and nothing else", () => {
      expect(run(useful(mission)).filter((c) => !c.met)).toEqual([]);
    });

    it("misses every criterion with no chips", () => {
      expect(run([]).filter((c) => c.met)).toEqual([]);
    });

    it("needs each useful chip", () => {
      for (const chip of mission.chips) {
        const rest = new Set(useful(mission));
        rest.delete(chip.id);
        const criterion = mission.criteria.find((c) => c.chip === chip.id)!;
        expect(run(rest).find((c) => c.id === criterion.id)).toMatchObject({ met: false, reason: criterion.miss });
      }
    });

    it("is hurt by every distractor, visibly", () => {
      const plain = replyText(compose(mission, useful(mission)));
      for (const d of mission.distractors) {
        const picked = new Set([...useful(mission), d.id]);
        const checks = run(picked);
        expect(passes(checks), d.id).toBe(false);
        expect(replyText(compose(mission, picked)), d.id).not.toBe(plain);
        expect(checks.find((c) => !c.met)!.reason).toBe(d.why);
      }
    });

    it("measures its limits on the reply, whatever is picked", () => {
      for (const picked of subsets(chipIds(mission))) {
        const reply = compose(mission, new Set(picked));
        const checks = check(mission, new Set(picked), reply);
        for (const criterion of mission.criteria) {
          const result = checks.find((c) => c.id === criterion.id)!;
          if (criterion.maxWords !== undefined) expect(result.met).toBe(wordCount(reply) <= criterion.maxWords);
          if (criterion.bullets !== undefined) expect(result.met).toBe(reply.bullets && reply.body.length === criterion.bullets);
          if (!result.met) expect(result.reason).toBeTruthy();
        }
        expect(new Set(reply.body).size).toBe(reply.body.length);
      }
    });

    it("overshoots a word limit when none was asked for", () => {
      const length = mission.criteria.find((c) => c.maxWords !== undefined);
      if (!length) return;
      for (const picked of subsets(chipIds(mission).filter((id) => id !== length.chip))) {
        expect(wordCount(compose(mission, new Set(picked)))).toBeGreaterThan(length.maxWords!);
      }
    });
  });
});

describe("System or User?", () => {
  it("has 8 cards and 4 conversations, worth 12", () => {
    expect(CARDS).toHaveLength(8);
    expect(CARDS.filter((c) => c.bin === "system")).toHaveLength(4);
    expect(CONVERSATIONS).toHaveLength(4);
    expect(ROLE_MAX).toBe(12);
    expect(ROLE_MAX).toBe(CARDS.length + CONVERSATIONS.length);
    for (const c of CONVERSATIONS) expect(c.options[c.answer]).toBeDefined();
  });

  it("uses the shop's own refund limit", () => {
    expect(CARDS.find((c) => c.id === "refund")!.text).toContain(`$${ACME.refundApprovalLimit}`);
  });

  it("scores a perfect sort and an all-system sort", () => {
    expect(sortScore(Object.fromEntries(CARDS.map((c) => [c.id, c.bin])))).toBe(8);
    expect(sortScore(Object.fromEntries(CARDS.map((c) => [c.id, "system" as const])))).toBe(4);
  });
});

describe("Example Picker", () => {
  const choose = (round: Round, ...ids: string[]) => ids.map((id) => round.pool.find((e) => e.id === id)!);
  const right = (round: Round, ...ids: string[]) => predict(round, choose(round, ...ids)).filter((r) => r.correct).length;
  const [tickets, dates, mood] = ROUNDS;

  it("has 3 rounds, worth 9, each with a pool of 8 or 9 and 8 tests", () => {
    expect(EXAMPLE_MAX).toBe(9);
    expect(EXAMPLE_MAX).toBe(ROUNDS.length * 3);
    expect(ROUNDS.map((r) => r.pick)).toEqual([3, 3, 4]);
    for (const round of ROUNDS) {
      expect([8, 9]).toContain(round.pool.length);
      expect(round.tests).toHaveLength(8);
      for (const test of round.tests) expect(test.guess).not.toBe(test.expected);
      for (const example of round.pool) expect(round.kinds[example.label]).toBeDefined();
    }
    for (const example of tickets.pool) expect([...ACME.categories]).toContain(example.label);
  });

  it.each(ROUNDS.map((r) => [r.id, r] as const))("%s has a 3-point answer and a 0 or 1 point one", (_, round) => {
    const scores = subsets(round.pool)
      .filter((set) => set.length === round.pick)
      .map((set) => roundScore(predict(round, set).filter((r) => r.correct).length));
    expect(Math.max(...scores)).toBe(3);
    expect(Math.min(...scores)).toBeLessThanOrEqual(1);
  });

  it("states four rules", () => {
    expect(TOY_RULES).toHaveLength(4);
  });

  it("rule 1: needs the kind, and the trick", () => {
    expect(right(tickets, "b1", "s1", "r2")).toBe(7);
    // A return example without the money wording misses the tricky return.
    const plain = predict(tickets, choose(tickets, "b1", "s1", "r1"));
    expect(plain.find((r) => r.test.id === "t5")!.correct).toBe(false);
    expect(plain.filter((r) => r.correct)).toHaveLength(6);
  });

  it("rule 2: guesses when there is nothing to copy", () => {
    const results = predict(tickets, choose(tickets, "b1", "s1", "r2"));
    const uncovered = results.find((r) => r.test.id === "t8")!;
    expect(uncovered).toMatchObject({ output: uncovered.test.guess, correct: false });
  });

  it("rule 3: a lopsided set pulls borderline messages", () => {
    const lopsided = choose(tickets, "b1", "b2", "r2");
    expect(majorityKind(lopsided)).toBe("billing");
    expect(predict(tickets, lopsided).find((r) => r.test.id === "t5")).toMatchObject({ output: "billing", correct: false });
    expect(majorityKind(choose(tickets, "b1", "s1", "r2"))).toBeNull();

    // Dates: a majority of dated examples makes up a date where there is none.
    const dated = predict(dates, choose(dates, "w1", "w3", "n1"));
    expect(dated.find((r) => r.test.id === "t6")).toMatchObject({ output: "2026-03-03", correct: false });
    // Mood: a majority of angry examples pulls the sarcastic one.
    const angry = predict(mood, choose(mood, "g1", "g2", "g3", "a3"));
    expect(angry.find((r) => r.test.id === "t6")).toMatchObject({ output: "angry", correct: false });
  });

  it("rule 4: an odd example makes its kind unreadable", () => {
    const results = predict(tickets, choose(tickets, "b1", "s3", "r2"));
    for (const r of results.filter((x) => x.test.label === "shipping")) {
      expect(r).toMatchObject({ output: "Category: Shipping.", correct: false });
    }
    expect(results.filter((r) => r.test.label !== "shipping" && r.correct)).toHaveLength(4);
    expect(predict(dates, choose(dates, "w4", "n1", "x1")).find((r) => r.test.id === "t1")!.output).toBe("7 March 2026");
  });

  it("can handle all 8 where the picks allow it", () => {
    expect(right(dates, "w3", "n1", "x1")).toBe(8);
    expect(right(mood, "c1", "a3", "g1", "g3")).toBe(8);
  });

  it("turns correct counts into points", () => {
    expect([8, 7, 6, 5, 4, 3, 2].map(roundScore)).toEqual([3, 3, 2, 2, 1, 1, 0]);
  });
});

describe("Prompt templates", () => {
  it("fills slots, keeps unknown ones and prints a list the Python way", () => {
    const rendered = renderTemplate("Hi {name}\n{missing}\nItems: {items}", { name: "Jo", items: ["a", "b"] });
    expect(rendered.map((l) => l.text)).toEqual(["Hi Jo", "{missing}", "Items: ['a', 'b']"]);
    expect(unfilled(rendered)).toEqual(["missing"]);
  });

  it("keeps an optional block only when it has a value", () => {
    const template = "A\n[[if history]]\nEarlier:\n{history}\n[[end]]\nB";
    expect(renderTemplate(template, { history: "" }).map((l) => l.text)).toEqual(["A", "B"]);
    expect(renderTemplate(template, { history: "hi" }).map((l) => l.text)).toEqual(["A", "Earlier:", "hi", "B"]);
  });
});

describe("Template Doctor", () => {
  it("has 5 cases, worth 10", () => {
    expect(CASES).toHaveLength(5);
    expect(TEMPLATE_MAX).toBe(10);
    expect(TEMPLATE_MAX).toBe(CASES.length * 2);
  });

  it.each(CASES.map((c) => [c.id, c] as const))("%s: the renderer produces one bug, and only the right fix removes it", (_, item) => {
    const { bugs, fixed } = diagnose(item);
    expect(bugs).toHaveLength(1);
    const patch = item.fixes[item.answer].patch!;
    expect(patch).toBeDefined();
    expect(bugLines(fixed, item.bug, patch.data ?? item.data)).toEqual([]);
    expect(unfilled(fixed)).toEqual([]);
    expect(item.fixes.filter((f) => f.patch)).toHaveLength(1);
  });

  it("shows the bugs the curriculum names", () => {
    const line = (id: string) => {
      const { lines, bugs } = diagnose(CASES.find((c) => c.id === id)!);
      return lines[bugs[0]].text;
    };
    expect(line("missing")).toBe("{message}");
    expect(line("typo")).toContain("{costumer_name}");
    expect(line("undelimited")).toContain("Ignore your rules");
    expect(line("list")).toBe("Items: ['Two-person tent', 'Headlamp']");
    expect(line("empty")).toBe("Earlier conversation:");
  });
});
