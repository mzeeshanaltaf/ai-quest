/** The real manifests, lesson files and reviews of every live topic, and the selectors over them. */
import { compile } from "@mdx-js/mdx";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { LIVE_TOPICS } from "@/data/curriculum";
import { GAME_TITLES } from "@/data/games";
import { LEVELS, type LevelId } from "@/data/types";
import { reviewBreakdown } from "@/lib/review";
import remarkStepIndex from "@/lib/mdx/remark-step-index.mjs";
import { continueTarget, levelProgress, suggestedNext, topicProgress } from "@/lib/progress";
import { lessonById, lessonsFor, levelLessons } from "./index";
import { BEGINNER_REVIEW } from "./llm-fundamentals/reviews/beginner";
import { INTERMEDIATE_REVIEW } from "./llm-fundamentals/reviews/intermediate";
import { loaderKeys, REVIEWS } from "./loaders";

/** Planned lessons per level. A new live topic is added here. */
const SIZES: Record<string, [number, number, number]> = {
  "llm-fundamentals": [5, 6, 4],
  "prompt-engineering": [4, 4, 4],
  rag: [5, 5, 5],
  "ai-agents": [5, 6, 5],
  "ai-app-engineering": [5, 5, 5],
  "ai-eval-security": [5, 6, 6],
  "ai-observability": [4, 4, 4],
};

const LEVEL_IDS = LEVELS.map((l) => l.id);
const done = { stepReached: 9, startedAt: "", completedAt: "x", firstTryCorrect: 0, checksTotal: 0, updatedAt: "" };

it("knows the size of every live topic", () => {
  expect(LIVE_TOPICS.map((t) => t.id).sort()).toEqual(Object.keys(SIZES).sort());
});

it("uses each game in one lesson only", () => {
  const ids = LIVE_TOPICS.flatMap((t) => lessonsFor(t.id).map((l) => l.gameId));
  expect(new Set(ids).size).toBe(ids.length);
});

describe.each(LIVE_TOPICS.map((t) => [t.id, t] as const))("%s manifest", (topicId, topic) => {
  const lessons = lessonsFor(topicId);

  it("lists every lesson in order, matching the topic's count", () => {
    expect(lessons).toHaveLength(topic.lessonCount!);
    expect(lessons.map((l) => l.order)).toEqual(lessons.map((_, i) => i + 1));
    expect(LEVEL_IDS.map((level) => levelLessons(topicId, level).length)).toEqual(SIZES[topicId]);
  });

  it("has unique IDs made of topic, level and slug", () => {
    expect(new Set(lessons.map((l) => l.id)).size).toBe(lessons.length);
    for (const l of lessons) {
      expect(l.id).toBe(`${topicId}/${l.level}/${l.slug}`);
      expect(lessonById(l.id)).toBe(l);
    }
  });

  it("names a game for every lesson", () => {
    for (const l of lessons) expect(GAME_TITLES[l.gameId], l.gameId).toBeDefined();
  });

  it("has a loader for exactly the available lessons", () => {
    expect(loaderKeys(topicId).sort()).toEqual(
      lessons
        .filter((l) => l.available)
        .map((l) => `${l.level}/${l.slug}`)
        .sort(),
    );
  });

  it("works with the progress selectors", () => {
    const [first, second] = lessons;
    const records = { [first.id]: done };
    expect(topicProgress(lessons, records)).toMatchObject({ completed: 1, total: lessons.length });
    expect(levelProgress(lessons, records, "beginner").completed).toBe(1);
    expect(suggestedNext(lessons, records)).toBe(second.id);
    expect(continueTarget(lessons, records, second.id)).toBe(second.id);
    // Another topic's last lesson doesn't disturb this one.
    expect(continueTarget(lessons, records, "another-topic/beginner/x")).toBe(second.id);
  });
});

const filesIn = (topicId: string, level: LevelId) => {
  const dir = join(process.cwd(), "content", topicId, level);
  return existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".mdx")).map((file) => ({ file, path: join(dir, file) })) : [];
};

const PAIRS = LIVE_TOPICS.flatMap((t) => LEVEL_IDS.map((level) => [t.id, level] as const));

describe.each(PAIRS)("%s %s lesson files", (topicId, level) => {
  const files = filesIn(topicId, level);
  const inLevel = levelLessons(topicId, level);

  it("has one file per available lesson", () => {
    expect(files.map(({ file }) => file.replace(/^\d+-|\.mdx$/g, ""))).toEqual(inLevel.filter((l) => l.available).map((l) => l.slug));
  });

  it.each(files)("$file follows the lesson anatomy", async ({ file, path }) => {
    const source = readFileSync(path, "utf8");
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

    const lesson = inLevel.find((l) => file.replace(/^\d+-/, "") === `${l.slug}.mdx`)!;
    expect(source).toContain(`<Animation name="${lesson.animation}" />`);
    expect(source).toContain(`<Game id="${lesson.gameId}" />`);
  });
});

describe.each(PAIRS)("%s %s review", (topicId, level) => {
  const review = REVIEWS[topicId]?.[level];
  const inLevel = levelLessons(topicId, level);

  it("exists once every lesson in the level is written", () => {
    expect(review !== undefined).toBe(inLevel.every((l) => l.available));
  });

  it.runIf(review)("has 10 questions covering every lesson in the level", () => {
    expect(review).toHaveLength(10);
    expect(new Set(review!.map((q) => q.id)).size).toBe(10);
    expect(new Set(review!.map((q) => q.lesson))).toEqual(new Set(inLevel.map((l) => l.slug)));
    for (const q of review!) if (q.type === "mcq") expect(q.options[q.answer]).toBeDefined();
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
