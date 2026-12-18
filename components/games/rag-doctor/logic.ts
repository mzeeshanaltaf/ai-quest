/** RAG Doctor: diagnose six answers, then read a scorecard for two configurations and two answer prompts. */
import { CASES, COMPARED, categoriesOf, PROMPTS, questionText, scoreCase, scorecard, type DoctorCase, type PromptId, type ScoredWithAnswer } from "@/data/topics/ai-eval-security/ragDoctor";
import { sourceLabel } from "@/data/topics/ai-eval-security/answers";
import { shuffle } from "@/lib/random";
import { DIAGNOSES, DIAGNOSIS_FIX, DIAGNOSIS_LABEL, type Card, type Diagnosis } from "@/lib/evalsec/ragEval";

export { MAX_SCORE } from "./max";
export { CASES, COMPARED, DIAGNOSES, DIAGNOSIS_FIX, DIAGNOSIS_LABEL, PROMPTS };
export type { Card, PromptId };

export interface ChunkView {
  id: string;
  section: string;
  sentences: { id: string; text: string; evidence: boolean }[];
}

export interface CaseView {
  case: DoctorCase;
  question: string;
  configLabel: string;
  scored: ScoredWithAnswer;
  chunks: ChunkView[];
  /** Evidence sentences that weren't in any retrieved chunk, whole. */
  missing: { id: string; label: string }[];
  diagnosis: Diagnosis;
}

export function caseView(c: DoctorCase): CaseView {
  const scored = scoreCase(c.question, c.config, c.prompt);
  const evidence = new Set(scored.retrieval.question.evidence);
  const chunks = scored.retrieval.hits.map((h) => ({
    id: h.item.id,
    section: h.item.section,
    sentences: h.item.parts.filter((p) => p.whole).map((p) => ({ id: p.sentenceId, text: p.text, evidence: evidence.has(p.sentenceId) })),
  }));
  const seen = new Set(chunks.flatMap((ch) => ch.sentences.map((s) => s.id)));
  return {
    case: c,
    question: questionText(c.question),
    configLabel: COMPARED.find((x) => x.id === c.config)!.label,
    scored,
    chunks,
    missing: [...evidence].filter((id) => !seen.has(id)).map((id) => ({ id, label: sourceLabel(id) })),
    diagnosis: scored.diagnosis,
  };
}

export const diagnosisIndex = (d: Diagnosis) => DIAGNOSES.indexOf(d);

export const percent = (n: number) => `${Math.round(n * 100)}%`;

export { scorecard, categoriesOf };

// Round 2.

export interface Decision {
  id: string;
  question: string;
  options: { text: string; why: string }[];
  answer: number;
}

const names = () => categoriesOf();

/** The categories where retrieval is the problem and where generation is, for configuration B and prompt 1. */
export function problemCategories(config = "B", prompt: PromptId = "p1") {
  const { categories } = scorecard(config, prompt);
  const all = names();
  const retrieval = all.reduce((x, y) => (categories[y].recall < categories[x].recall ? y : x));
  const perfect = all.filter((n) => categories[n].recall === 1);
  const generation = perfect.reduce((x, y) => (categories[y].faithfulness < categories[x].faithfulness ? y : x));
  return { retrieval, generation };
}

/** Whether changing only the answer prompt moves any retrieval number. */
export const retrievalMovesWithPrompt = (): boolean =>
  COMPARED.some((c) => {
    const p1 = scorecard(c.id, "p1");
    const p2 = scorecard(c.id, "p2");
    return Object.keys(p1.categories).some((n) => p1.categories[n].recall !== p2.categories[n].recall);
  });

export function decisions(): Decision[] {
  const a = scorecard("A", "p2").categories["Exact codes"];
  const b = scorecard("B", "p2").categories["Exact codes"];
  const best = b.recall >= a.recall ? "B" : "A";
  const { retrieval, generation } = problemCategories();
  const others = names().filter((n) => n !== retrieval && n !== generation);
  const rerun = retrievalMovesWithPrompt();
  return [
    {
      id: "ship",
      question: "Staff mostly ask about exact codes such as E-504 and TR-2P, and use prompt 2. Which configuration do you ship?",
      options: COMPARED.map((c) => ({
        text: `${c.id}: ${c.label}`,
        why: `Its recall on exact-code questions is ${percent(scorecard(c.id, "p2").categories["Exact codes"].recall)}.`,
      })),
      answer: COMPARED.findIndex((c) => c.id === best),
    },
    {
      id: "where",
      question: "With configuration B and prompt 1, which category's problem is retrieval, and which one's is generation?",
      options: [
        { text: `${retrieval} is retrieval, ${generation} is generation`, why: `${retrieval} has the lowest recall, so the evidence isn't reaching the model. ${generation} has full recall and the lowest faithfulness, so the model was given the evidence and ignored it.` },
        { text: `${generation} is retrieval, ${retrieval} is generation`, why: `That is the wrong way round: ${generation} has full recall, so retrieval did its job.` },
        { text: `${others[0]} is retrieval, ${others[1]} is generation`, why: "Both of those categories score well on recall and faithfulness." },
      ],
      answer: 0,
    },
    {
      id: "rerun",
      question: "You change only the answer prompt. What do you re-run?",
      options: [
        { text: "Retrieval and generation, on the whole set", why: "Retrieval didn't change, so re-running it tells you nothing new." },
        { text: "The generation metrics on the whole set; retrieval didn't change", why: rerun ? "Retrieval does change here." : "Recall is identical under both prompts, because the prompt isn't part of retrieval. Faithfulness and relevance can change for any question." },
        { text: "Only the questions that failed", why: "A new prompt can break questions that passed. Run the whole set." },
      ],
      answer: rerun ? 0 : 1,
    },
  ];
}

/** The same decision with its options in a random order, so the right one isn't always first. */
export function shuffleOptions(d: Decision, rng: () => number): Decision {
  const order = shuffle(d.options.map((_, i) => i), rng);
  return { ...d, options: order.map((i) => d.options[i]), answer: order.indexOf(d.answer) };
}
