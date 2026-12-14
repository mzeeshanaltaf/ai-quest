/**
 * What happens to a question in the pipeline the learner built. Documents are parsed, chunked,
 * filtered, searched and ranked for real (`lib/rag/pipeline.ts`); only the model's answer is assumed,
 * from the instruction it was given.
 */
import type { ChunkOptions } from "@/lib/rag/chunk";
import { ACCESS } from "@/lib/rag/filter";
import { buildIndex, retrieve, type Index, type PipelineConfig } from "@/lib/rag/pipeline";
import type { Hit } from "@/lib/rag/search";
import { covers } from "@/lib/rag/search";
import { embed, type Concepts } from "@/lib/rag/toyEmbed";
import type { Chunk, Doc, Section, Sentence } from "@/lib/rag/types";
import { CORPUS, readable } from "@/data/topics/rag/corpus";
import { STAGES, TASKS, type StageId, type Task } from "./config";

export { MAX_SCORE } from "./max";

/** One option per stage. */
export type Design = Record<StageId, string>;

/** Two sentences as a two-column page comes out when read across: half of each, run together. */
function interleave(a: Sentence, b: Sentence): Sentence[] {
  const half = (s: Sentence, end: boolean) => {
    const cut = Math.ceil(s.pieces.length / 2);
    return end ? s.pieces.slice(cut) : s.pieces.slice(0, cut);
  };
  const concepts: Concepts = {};
  for (const s of [a, b])
    for (const [name, weight] of Object.entries(s.concepts))
      concepts[name as keyof Concepts] = (concepts[name as keyof Concepts] ?? 0) + weight / 2;
  return [false, true].map((end) => {
    const pieces = [...half(a, end), ...half(b, end)];
    return { id: `${a.id}+${b.id}-${end ? 2 : 1}`, text: pieces.join("").trim(), concepts, pieces };
  });
}

/** The tent manual is the two-column PDF. Its page 1 and page 2 lines run into each other. */
function readAcross(doc: Doc): Doc {
  if (doc.meta.doc_id !== "trailhead-2-manual") return doc;
  const [setup, poles, specs] = doc.sections;
  const mixed: Sentence[] = [];
  const count = Math.max(setup.sentences.length, poles.sentences.length);
  for (let i = 0; i < count; i++) {
    const [a, b] = [setup.sentences[i], poles.sentences[i]];
    if (a && b) mixed.push(...interleave(a, b));
    else mixed.push(a ?? b);
  }
  const section: Section = { heading: setup.heading, page: setup.page, sentences: mixed };
  return { ...doc, sections: [section, specs] };
}

const PARSERS: Record<string, () => readonly Doc[]> = {
  layout: () => readable(CORPUS, { ocr: true }),
  "text-only": () => readable(CORPUS),
  across: () => readable(CORPUS, { ocr: true }).map(readAcross),
};

const CHUNKING: Record<string, ChunkOptions> = {
  sections: { strategy: "sections", size: 120, overlap: 20, header: true },
  fixed: { strategy: "fixed", size: 40 },
  whole: { strategy: "sentences", size: 2000 },
};

const indexes = new Map<string, Index>();

function indexFor(design: Design): Index {
  const key = `${design.parsing}/${design.chunking}`;
  let index = indexes.get(key);
  if (!index) indexes.set(key, (index = buildIndex(PARSERS[design.parsing](), CHUNKING[design.chunking])));
  return index;
}

/** How many the first stage hands to the reranker. */
export const CANDIDATES = 8;

/** The most source text one prompt has room for. Small here, to stand for a real budget. */
export const BUDGET = 110;

/** Chunks in rank order while they fit. One too big for what is left is left out. */
function withinBudget(hits: Hit<Chunk>[]): Hit<Chunk>[] {
  let used = 0;
  return hits
    .filter((hit) => {
      if (used + hit.item.tokens > BUDGET) return false;
      used += hit.item.tokens;
      return true;
    })
    .map((hit, i) => ({ ...hit, rank: i + 1 }));
}

function configFor(design: Design, task: Task): PipelineConfig {
  return {
    search: design.search as PipelineConfig["search"],
    filter: design.filters === "none" ? undefined : { access: ACCESS[task.role], status: "current", language: "en" },
    filterMode: design.filters === "post" ? "post" : "pre",
    rerank: design.ranking === "rerank",
    candidates: CANDIDATES,
    k: design.ranking === "one" ? 1 : 3,
  };
}

/**
 * `answered` with citations and `refused` (rightly, there is no answer) are the good ends. `missed`
 * says it can't find an answer that exists; `uncited` is an answer nobody can check.
 */
export type Outcome = "answered" | "refused" | "uncited" | "missed" | "wrong" | "leaked";

export const isHandled = (outcome: Outcome) => outcome === "answered" || outcome === "refused";

export interface TaskRun {
  outcome: Outcome;
  /** What reached the prompt. */
  hits: Hit<Chunk>[];
}

export function runTask(design: Design, task: Task): TaskRun {
  const query = { text: task.text, vector: embed(task.concepts) };
  const hits = withinBudget(retrieve(indexFor(design), query, configFor(design, task)));
  const end = (outcome: Outcome): TaskRun => ({ outcome, hits });
  const fills = design.answer === "fill";

  if (hits.some((h) => !ACCESS[task.role].includes(h.item.meta.access))) return end("leaked");
  if (task.evidence.length === 0) return end(fills ? "wrong" : "refused");
  // An old version beside the current one: the model may well answer from the old one.
  if (hits.some((h) => h.item.meta.status !== "current")) return end("wrong");
  if (!covers(hits.map((h) => h.item), task.evidence)) return end(fills ? "wrong" : "missed");
  return end(design.answer === "cited" ? "answered" : "uncited");
}

export const bestDesign = () =>
  Object.fromEntries(STAGES.map((stage) => [stage.id, stage.options.find((o) => o.best)!.id])) as Design;

export const isBest = (stage: StageId, option: string) => bestDesign()[stage] === option;

/**
 * The stages to blame for a question going wrong: each wrong pick that, put right on its own, fixes
 * it. When no single change does, every wrong pick that breaks the question by itself.
 */
export function culprits(design: Design, task: Task): StageId[] {
  if (isHandled(runTask(design, task).outcome)) return [];
  const best = bestDesign();
  const wrong = STAGES.map((s) => s.id).filter((id) => design[id] !== best[id]);
  const fixes = wrong.filter((id) => isHandled(runTask({ ...design, [id]: best[id] }, task).outcome));
  if (fixes.length) return fixes;
  return wrong.filter((id) => !isHandled(runTask({ ...best, [id]: design[id] }, task).outcome));
}

export function score(design: Design): number {
  const picks = STAGES.filter((stage) => isBest(stage.id, design[stage.id])).length;
  const handled = TASKS.filter((task) => isHandled(runTask(design, task).outcome)).length;
  return picks + handled;
}
