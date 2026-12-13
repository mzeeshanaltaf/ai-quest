/** The real manifest, lesson files and review: structure, and the selectors that run over them. */
import { compile } from "@mdx-js/mdx";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { GAME_TITLES } from "@/data/games";
import { LIVE_TOPICS } from "@/data/curriculum";
import { reviewBreakdown } from "@/lib/review";
import remarkStepIndex from "@/lib/mdx/remark-step-index.mjs";
import { continueTarget, levelProgress, suggestedNext, topicProgress } from "@/lib/progress";
import { lessonById, lessonsFor, levelLessons } from "./index";
import { BEGINNER_REVIEW } from "./llm-fundamentals/reviews/beginner";
import { INTERMEDIATE_REVIEW } from "./llm-fundamentals/reviews/intermediate";

const lessons = lessonsFor("llm-fundamentals");

describe("LLM Fundamentals manifest", () => {
  it("lists all 15 lessons in order, matching the topic's count", () => {
    expect(lessons).toHaveLength(LIVE_TOPICS[0].lessonCount!);
    expect(lessons.map((l) => l.order)).toEqual(lessons.map((_, i) => i + 1));
    expect([5, 6, 4]).toEqual(["beginner", "intermediate", "advanced"].map((l) => levelLessons("llm-fundamentals", l as never).length));
  });

  it("has unique IDs made of topic, level and slug", () => {
    expect(new Set(lessons.map((l) => l.id)).size).toBe(15);
    for (const l of lessons) expect(l.id).toBe(`llm-fundamentals/${l.level}/${l.slug}`);
    expect(lessonById("llm-fundamentals/beginner/tokens")?.title).toBe("Tokens");
  });

  it("names a game for every lesson", () => {
    for (const l of lessons) expect(GAME_TITLES[l.gameId], l.gameId).toBeDefined();
  });

  it("makes the Beginner and Intermediate lessons available", () => {
    expect(lessons.filter((l) => l.available).map((l) => l.level)).toEqual([
      ...Array(5).fill("beginner"),
      ...Array(6).fill("intermediate"),
    ]);
  });

  it("works with the progress selectors", () => {
    const done = { stepReached: 9, startedAt: "", completedAt: "x", firstTryCorrect: 0, checksTotal: 0, updatedAt: "" };
    const records = { "llm-fundamentals/beginner/what-llms-are": done } as const;
    expect(topicProgress(lessons, records)).toEqual({ completed: 1, total: 15, percent: 7 });
    expect(levelProgress(lessons, records, "beginner").percent).toBe(20);
    expect(suggestedNext(lessons, records)).toBe("llm-fundamentals/beginner/tokens");
    expect(continueTarget(lessons, records, "llm-fundamentals/beginner/context-window")).toBe(
      "llm-fundamentals/beginner/context-window",
    );
  });
});

describe.each(["beginner", "intermediate"] as const)("%s lesson files", (level) => {
  const dir = join(process.cwd(), "content", "llm-fundamentals", level);
  const files = readdirSync(dir).filter((f) => f.endsWith(".mdx"));
  const inLevel = levelLessons("llm-fundamentals", level);

  it("has one file per available lesson", () => {
    expect(files.map((f) => f.replace(/^\d+-|\.mdx$/g, ""))).toEqual(inLevel.filter((l) => l.available).map((l) => l.slug));
  });

  it.each(files)("%s follows the lesson anatomy", async (file) => {
    const source = readFileSync(join(dir, file), "utf8");
    const compiled = String(await compile(source, { remarkPlugins: [remarkStepIndex] }));
    expect(compiled).toMatch(/export const steps = \[/);

    const blocks = source.split(/(?=^<Step )/m).filter((b) => b.startsWith("<Step "));
    const kinds = blocks.map((b) => /^<Step kind="([a-z]+)"/.exec(b)![1]);
    expect(kinds.length).toBeGreaterThanOrEqual(8);
    expect(kinds.length).toBeLessThanOrEqual(12);
    expect(kinds[0]).toBe("explain");
    expect(kinds.at(-1)).toBe("recap");
    for (const kind of ["animation", "game"]) expect(kinds.filter((k) => k === kind)).toHaveLength(1);
    const checks = kinds.filter((k) => k === "check").length;
    expect(checks).toBeGreaterThanOrEqual(2);
    expect(checks).toBeLessThanOrEqual(3);
    // One question per check step, and none anywhere else: Continue relies on it.
    blocks.forEach((block, i) => expect(block.match(/<Check\b/g)?.length ?? 0).toBe(kinds[i] === "check" ? 1 : 0));

    const lesson = inLevel.find((l) => file.endsWith(`-${l.slug}.mdx`))!;
    expect(source).toContain(`<Animation name="${lesson.animation}" />`);
    expect(source).toContain(`<Game id="${lesson.gameId}" />`);
  });
});

describe.each([
  ["beginner", BEGINNER_REVIEW],
  ["intermediate", INTERMEDIATE_REVIEW],
] as const)("%s review", (level, review) => {
  it("has 10 questions covering every lesson in the level", () => {
    expect(review).toHaveLength(10);
    expect(new Set(review.map((q) => q.id)).size).toBe(10);
    const slugs = levelLessons("llm-fundamentals", level).map((l) => l.slug);
    expect(new Set(review.map((q) => q.lesson))).toEqual(new Set(slugs));
    for (const q of review) if (q.type === "mcq") expect(q.options[q.answer]).toBeDefined();
  });
});

describe("Review contents the curriculum asks for", () => {
  it("has a token-count guess, a top-p calculation and a temperature scenario", () => {
    expect(BEGINNER_REVIEW.find((q) => q.id === "count-guess")?.type).toBe("estimate");
    expect(INTERMEDIATE_REVIEW.find((q) => q.id === "nucleus-count")?.lesson).toBe("top-p");
    expect(INTERMEDIATE_REVIEW.find((q) => q.id === "slogan-temperature")?.lesson).toBe("temperature");
  });
});

describe("Review scoring", () => {
  it("scores by lesson", () => {
    const result = reviewBreakdown(BEGINNER_REVIEW, new Set(["writes-how", "rule-of-thumb", "count-guess"]));
    expect(result).toMatchObject({ score: 3, total: 10 });
    expect(result.lessons.find((l) => l.lesson === "tokens")).toEqual({ lesson: "tokens", correct: 2, total: 2 });
    expect(result.lessons.find((l) => l.lesson === "hallucination")).toEqual({ lesson: "hallucination", correct: 0, total: 2 });
  });
});
