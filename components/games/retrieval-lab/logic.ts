/**
 * Round 1: read a metric off a real ranked list. Round 2: run the test set against three
 * configurations and decide from the table. Every number comes from `lib/rag/metrics.ts` and
 * `pipeline.ts`, and each decision's right answer is worked out from the results.
 */
import { precisionAt, recallAt, reciprocalRank } from "@/lib/rag/metrics";
import { buildIndex, retrieve } from "@/lib/rag/pipeline";
import { isRelevant } from "@/lib/rag/search";
import { embed } from "@/lib/rag/toyEmbed";
import { CATEGORIES, CONFIGURATIONS, runConfiguration, TOP_K, type Category, type Configuration } from "@/data/topics/rag/evaluation";
import { STAFF_PAGES } from "@/data/topics/rag/indexes";
import { questionById } from "@/data/topics/rag/questions";

export { MAX_SCORE } from "./max";

export const LIST_K = 5;

export type Metric = "recall" | "precision" | "rr";

export const METRIC_LABELS: Record<Metric, string> = {
  recall: `recall@${LIST_K}`,
  precision: `precision@${LIST_K}`,
  rr: "the reciprocal rank",
};

interface Exercise {
  id: string;
  question: string;
  search: "vector" | "hybrid";
  metric: Metric;
}

const EXERCISES: readonly Exercise[] = [
  { id: "pitch", question: "pitch", search: "vector", metric: "recall" },
  { id: "weight", question: "weight", search: "hybrid", metric: "precision" },
  { id: "e311", question: "e311-what", search: "vector", metric: "rr" },
];

/** One sentence or so per chunk, so a question can have several right chunks. */
const SMALL = buildIndex(STAFF_PAGES, { strategy: "sentences", size: 20 });

/** A share as a fraction of small numbers: `3/4`, `1`, `0`. */
function fraction(top: number, bottom: number): string {
  if (top === 0) return "0";
  if (top === bottom) return "1";
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const divisor = gcd(top, bottom);
  return `${top / divisor}/${bottom / divisor}`;
}

export function exercise({ question, search, metric }: Exercise) {
  const { text, concepts, evidence } = questionById(question);
  const hits = retrieve(SMALL, { text, vector: embed(concepts) }, { search, k: LIST_K });
  const relevant = hits.map((h) => isRelevant(h.item, evidence));
  const total = SMALL.chunks.filter((c) => isRelevant(c, evidence)).length;
  const found = relevant.filter(Boolean).length;
  const first = relevant.indexOf(true) + 1;

  const shown: Record<Metric, string> = {
    recall: fraction(found, total),
    precision: fraction(found, LIST_K),
    rr: first ? fraction(1, first) : "0",
  };
  const value: Record<Metric, number> = {
    recall: recallAt(relevant, LIST_K, total),
    precision: precisionAt(relevant, LIST_K),
    rr: reciprocalRank(relevant),
  };
  const how: Record<Metric, string> = {
    recall: `${found} of the ${total} right chunks made the top ${LIST_K}.`,
    precision: `${found} of the ${LIST_K} results are right.`,
    rr: `The first right chunk is at rank ${first}, so 1 ÷ ${first}.`,
  };

  // Wrong answers a learner might reach: the other metrics, then nearby fractions.
  const answer = shown[metric];
  const others = [shown.recall, shown.precision, shown.rr, "1", "1/2", "1/3", "1/5", "2/3"].filter((v) => v !== answer);
  const options = [...new Set([answer, ...others])].slice(0, 3);

  return { text, hits, relevant, total, metric, answer, value: value[metric], how: how[metric], options };
}

export const exercises = () => EXERCISES.map((e) => ({ id: e.id, ...exercise(e) }));

export interface Row {
  id: Configuration["id"];
  label: string;
  recall: number;
  mrr: number;
  byCategory: Record<Category, number>;
}

export const table = (): Row[] =>
  CONFIGURATIONS.map((c) => {
    const run = runConfiguration(c);
    return {
      id: c.id,
      label: c.label,
      recall: run.overall.recall,
      mrr: run.overall.mrr,
      byCategory: Object.fromEntries(CATEGORIES.map((category) => [category, run.byCategory[category].recall])) as Record<Category, number>,
    };
  });

export const percent = (value: number) => `${Math.round(value * 100)}%`;

export interface Decision {
  id: string;
  question: string;
  options: { text: string; why: string }[];
  answer: number;
}

/** The four decisions, with the right option read from the computed table. */
export function decisions(rows: readonly Row[]): Decision[] {
  const codes = (row: Row) => row.byCategory["Exact codes"];
  const bestForCodes = rows.reduce((a, b) => (codes(b) > codes(a) ? b : a));
  const vectorOnly = rows.find((r) => r.id === "A")!;
  const weakest = CATEGORIES.reduce((a, b) => (vectorOnly.byCategory[b] < vectorOnly.byCategory[a] ? b : a));

  return [
    {
      id: "ship",
      question: "Most of your users type exact codes. Which configuration do you ship?",
      options: rows.map((row) => ({
        text: `${row.id}: ${row.label}`,
        why:
          row === bestForCodes
            ? `It has the best recall on exact codes (${percent(codes(row))}), even though its overall number is not the highest. The overall number hides the category you care about.`
            : `On exact codes it reaches ${percent(codes(row))}, below ${bestForCodes.id}'s ${percent(codes(bestForCodes))}.`,
      })),
      answer: rows.indexOf(bestForCodes),
    },
    {
      id: "vector",
      question: "Configuration A uses vector search alone. Which category does it fail?",
      options: CATEGORIES.map((category) => ({
        text: category,
        why:
          category === weakest
            ? `${percent(vectorOnly.byCategory[category])} recall. Codes carry no weight in a vector.`
            : `It reaches ${percent(vectorOnly.byCategory[category])} there.`,
      })),
      answer: CATEGORIES.indexOf(weakest),
    },
    {
      id: "enough",
      question: "C beats B on paraphrases, on 3 questions. Is that enough to be sure?",
      options: [
        { text: "Yes: the difference is large", why: "With 3 questions, one of them moving changes the number by 33 points." },
        { text: "No: add more paraphrased questions and run again", why: "A few dozen questions make a difference you can trust more." },
        { text: "Yes, if the answers also read well", why: "Reading a few answers isn't a measurement of retrieval." },
      ],
      answer: 1,
    },
    {
      id: "model",
      question: "You switch to a new embedding model. What do you run again?",
      options: [
        { text: "The questions that failed before", why: "A change can also break questions that used to pass." },
        { text: "Nothing: the chunks haven't changed", why: "Every vector has changed, so every ranking can." },
        { text: "The whole test set, after re-embedding every chunk", why: "Every score depends on the model, so measure all of it again." },
      ],
      answer: 2,
    },
  ];
}

export { CATEGORIES, TOP_K };
