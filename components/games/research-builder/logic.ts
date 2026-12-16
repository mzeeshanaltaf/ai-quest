/** Running the six questions through the learner's design, and naming the stage behind each failure. */
import { RESEARCH_DATA, RESEARCH_QUESTIONS } from "@/data/topics/ai-agents/research";
import { BEST_DESIGN, runResearch, type Outcome, type ResearchDesign, type ResearchQuestion, type ResearchRun } from "@/lib/agents/research";
import { STAGES, type StageId } from "./config";

export { MAX_SCORE } from "./max";

export const runQuestion = (design: ResearchDesign, question: ResearchQuestion) => runResearch(question, design, RESEARCH_DATA);

export const isHandled = (outcome: Outcome) => outcome === "good";

export const isBest = (stage: StageId, option: string) => BEST_DESIGN[stage] === option;

export const runAll = (design: ResearchDesign): ResearchRun[] => RESEARCH_QUESTIONS.map((q) => runQuestion(design, q));

/**
 * The stages to blame for a question going wrong: each wrong pick that, put right on its own, fixes
 * it. When no single change does, every wrong pick that breaks the question by itself.
 */
export function culprits(design: ResearchDesign, question: ResearchQuestion): StageId[] {
  if (isHandled(runQuestion(design, question).outcome)) return [];
  const wrong = STAGES.map((s) => s.id).filter((id) => !isBest(id, design[id]));
  const fixes = wrong.filter((id) => isHandled(runQuestion({ ...design, [id]: BEST_DESIGN[id] }, question).outcome));
  if (fixes.length) return fixes;
  return wrong.filter((id) => !isHandled(runQuestion({ ...BEST_DESIGN, [id]: design[id] }, question).outcome));
}

export function score(design: ResearchDesign): number {
  const picks = STAGES.filter((stage) => isBest(stage.id, design[stage.id])).length;
  return picks + runAll(design).filter((r) => isHandled(r.outcome)).length;
}
