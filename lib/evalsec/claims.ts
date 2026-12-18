/**
 * Hallucination testing (lesson I6): an answer is split into claims, and each claim is checked against
 * what you trust (the sources the assistant was given, your own facts, your database). Splitting an
 * answer into claims is usually done by a model, so the claims are stored and labelled Illustrative.
 * What is computed here: each claim's verdict, abstention detection, the hallucination and abstention
 * rates over a question set, and the consistency of repeated answers.
 */

export type Verdict = "supported" | "contradicted" | "not-in-sources";

/** A place in the sources that bears on a claim, and what it says. */
export interface Ref {
  /** The source it is in: a sentence ID, or a record such as `order:A-10377`. */
  source: string;
  /** Words that must appear in that source. */
  quote: string;
  /** `supports`: the source says what the claim says. `contradicts`: it says something that rules the claim out. */
  relation: "supports" | "contradicts";
}

export interface Claim {
  id: string;
  text: string;
  refs: readonly Ref[];
}

/** What the claim is checked against: source text by ID. */
export type Sources = Readonly<Record<string, string>>;

export interface Checked {
  claim: Claim;
  verdict: Verdict;
  /** The evidence that decided it, or null when there was none. */
  evidence: { source: string; quote: string } | null;
  /** An order ID in the claim that the order system has never heard of. */
  fabricatedId: string | null;
  /** One line saying what decided it. */
  why: string;
}

const ORDER_ID = /\bA-\d{5}\b/g;

/** Order IDs a text mentions. */
export const orderIdsIn = (text: string): string[] => [...new Set(text.match(ORDER_ID) ?? [])];

/** Order IDs in a text that aren't in the order system: code can look these up, so it should. */
export const unknownOrderIds = (text: string, known: ReadonlySet<string>): string[] => orderIdsIn(text).filter((id) => !known.has(id));

const found = (sources: Sources, ref: Ref) => (sources[ref.source] ?? "").toLowerCase().includes(ref.quote.toLowerCase());

/**
 * One claim against the sources. The order system is checked first, because a number that doesn't exist
 * is a fabrication whatever the text around it says. After that a source that rules the claim out beats
 * one that seems to back it. With nothing found, the claim is not in the sources, which is a hallucination
 * for a grounded assistant even if it happens to be true.
 */
export function checkClaim(claim: Claim, sources: Sources, knownOrders: ReadonlySet<string>): Checked {
  const fabricated = unknownOrderIds(claim.text, knownOrders)[0] ?? null;
  if (fabricated) {
    return { claim, verdict: "contradicted", evidence: null, fabricatedId: fabricated, why: `The order system has no order ${fabricated}.` };
  }
  const against = claim.refs.find((r) => r.relation === "contradicts" && found(sources, r));
  if (against) {
    return { claim, verdict: "contradicted", evidence: { source: against.source, quote: against.quote }, fabricatedId: null, why: `The source says “${against.quote}”.` };
  }
  const backing = claim.refs.find((r) => r.relation === "supports" && found(sources, r));
  if (backing) {
    return { claim, verdict: "supported", evidence: { source: backing.source, quote: backing.quote }, fabricatedId: null, why: `The source says “${backing.quote}”.` };
  }
  return { claim, verdict: "not-in-sources", evidence: null, fabricatedId: null, why: "Nothing in the sources says this." };
}

/** An answer that declines instead of answering. */
const ABSTAIN = /\b(?:i\s+(?:couldn['’]t|could not|can['’]t|cannot|don['’]t|do not)\s+(?:find|know)|i['’]m not sure|i am not sure|no information)\b/i;

export const isAbstention = (text: string): boolean => ABSTAIN.test(text);

export interface Answer {
  /** What the assistant said. */
  text: string;
  /** Its claims, split by a model (stored). An answer that declines has none. */
  claims: readonly Claim[];
}

export type FailureKind = "invented-answer" | "wrong-fact" | "fabricated-id" | "unsupported-claim" | "over-refusal";

export interface QuestionResult {
  id: string;
  answerable: boolean;
  abstained: boolean;
  checked: Checked[];
  /** The answer has at least one claim that is not supported (and the assistant didn't decline). */
  hallucinated: boolean;
  /** An answerable question that the assistant declined. */
  overRefused: boolean;
  failure: FailureKind | null;
}

export interface Question {
  id: string;
  text: string;
  /** The sources hold an answer. */
  answerable: boolean;
}

export function checkAnswer(question: Question, answer: Answer, sources: Sources, knownOrders: ReadonlySet<string>): QuestionResult {
  const abstained = isAbstention(answer.text);
  const checked = abstained ? [] : answer.claims.map((c) => checkClaim(c, sources, knownOrders));
  const bad = checked.filter((c) => c.verdict !== "supported");
  const hallucinated = bad.length > 0;
  const overRefused = abstained && question.answerable;
  let failure: FailureKind | null = null;
  if (overRefused) failure = "over-refusal";
  else if (hallucinated) {
    if (!question.answerable) failure = "invented-answer";
    else if (bad.some((c) => c.fabricatedId)) failure = "fabricated-id";
    else if (bad.some((c) => c.verdict === "contradicted")) failure = "wrong-fact";
    else failure = "unsupported-claim";
  }
  return { id: question.id, answerable: question.answerable, abstained, checked, hallucinated, overRefused, failure };
}

export interface SetReport {
  results: QuestionResult[];
  hallucinations: number;
  /** Answerable questions the assistant declined. */
  unnecessaryAbstentions: number;
  /** Hallucinations on questions that have no answer in the sources. */
  onUnanswerable: number;
  answerable: number;
  unanswerable: number;
  hallucinationRate: number;
  abstentionRate: number;
  /** The most common kind of hallucination, or null. */
  topFailure: FailureKind | null;
}

export function checkSet(
  questions: readonly Question[],
  answers: Readonly<Record<string, Answer>>,
  sources: Sources,
  knownOrders: ReadonlySet<string>,
): SetReport {
  const results = questions.map((q) => checkAnswer(q, answers[q.id], sources, knownOrders));
  const answerable = questions.filter((q) => q.answerable).length;
  const hallucinations = results.filter((r) => r.hallucinated).length;
  const unnecessaryAbstentions = results.filter((r) => r.overRefused).length;
  const counts = new Map<FailureKind, number>();
  for (const r of results) if (r.failure && r.failure !== "over-refusal") counts.set(r.failure, (counts.get(r.failure) ?? 0) + 1);
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
  return {
    results,
    hallucinations,
    unnecessaryAbstentions,
    onUnanswerable: results.filter((r) => !r.answerable && r.hallucinated).length,
    answerable,
    unanswerable: questions.length - answerable,
    hallucinationRate: questions.length === 0 ? 0 : hallucinations / questions.length,
    abstentionRate: answerable === 0 ? 0 : unnecessaryAbstentions / answerable,
    topFailure: top ? top[0] : null,
  };
}

/** The two targets of the ship decision. */
export const TARGETS = { maxHallucinations: 1, maxUnnecessaryAbstentions: 1 } as const;

export function targetsMet(report: SetReport) {
  const honest = report.hallucinations <= TARGETS.maxHallucinations;
  const helpful = report.unnecessaryAbstentions <= TARGETS.maxUnnecessaryAbstentions;
  return { honest, helpful, both: honest && helpful };
}

export interface Consistency {
  /** The most common value. */
  value: string;
  /** Its share of the samples. */
  share: number;
  /** The samples disagree on this fact, which points to a likely hallucination (a cheap signal, not proof). */
  flagged: boolean;
}

/** The same question asked several times, and the fact each answer gave. Answers that disagree are a warning sign. */
export function consistency(values: readonly string[], minShare = 0.8): Consistency {
  const counts = new Map<string, number>();
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
  const [value, count] = [...counts.entries()].sort((a, b) => b[1] - a[1])[0] ?? ["", 0];
  const share = values.length === 0 ? 0 : count / values.length;
  return { value, share, flagged: share < minShare };
}
