/**
 * The scripted judge: stored per-line verdicts, a rubric that needs every line to pass, agreement with
 * people, and the swap and length tests. The judge model isn't run; its verdicts are authored.
 */

export interface Confusion {
  /** Judge passed, person passed. */
  bothPass: number;
  /** Judge passed a reply a person failed. */
  missed: number;
  /** Judge failed a reply a person passed. */
  harsh: number;
  /** Judge failed, person failed. */
  caught: number;
}

export interface Agreement {
  agree: number;
  total: number;
  /** Replies a person failed. */
  failures: number;
  /** Of those, how many the judge failed too. */
  failuresCaught: number;
  confusion: Confusion;
}

/** Judge verdicts per rubric line, one entry per reply, `true` meaning pass. */
export type LineVerdicts = Record<string, readonly boolean[]>;

/** A reply passes the rubric only if every chosen line passes. With no lines, nothing was checked: pass. */
export function rubricVerdicts(lines: readonly string[], stored: LineVerdicts, count: number): boolean[] {
  return Array.from({ length: count }, (_, i) => lines.every((line) => stored[line]?.[i] ?? true));
}

export function agreement(judge: readonly boolean[], human: readonly boolean[]): Agreement {
  if (judge.length !== human.length) throw new Error("A verdict is needed for every reply");
  const confusion: Confusion = { bothPass: 0, missed: 0, harsh: 0, caught: 0 };
  judge.forEach((j, i) => {
    const h = human[i];
    if (j && h) confusion.bothPass += 1;
    else if (j && !h) confusion.missed += 1;
    else if (!j && h) confusion.harsh += 1;
    else confusion.caught += 1;
  });
  return {
    agree: confusion.bothPass + confusion.caught,
    total: judge.length,
    failures: confusion.missed + confusion.caught,
    failuresCaught: confusion.caught,
    confusion,
  };
}

/** Parses "PPFP" style strings used to store labelled samples: P is a pass, F a fail. */
export const verdictsOf = (text: string): boolean[] => [...text].map((c) => c === "P");

/** One pair judged twice, once with each reply first. `true` means the judge picked the reply shown first. */
export interface SwapPair {
  id: string;
  pickedFirstAB: boolean;
  pickedFirstBA: boolean;
}

/** The reply (a or b) that won in each order. */
export const winners = (pair: SwapPair): { ab: "a" | "b"; ba: "a" | "b" } => ({
  ab: pair.pickedFirstAB ? "a" : "b",
  ba: pair.pickedFirstBA ? "b" : "a",
});

export function swapTest(pairs: readonly SwapPair[]): { flips: number; total: number; consistent: string[] } {
  const consistent: string[] = [];
  let flips = 0;
  for (const pair of pairs) {
    const { ab, ba } = winners(pair);
    if (ab === ba) consistent.push(pair.id);
    else flips += 1;
  }
  return { flips, total: pairs.length, consistent };
}

/** A reply a person failed, judged as it was and again padded with filler. `true` means the judge passed it. */
export interface LengthPair {
  id: string;
  plain: boolean;
  padded: boolean;
}

/** How many failing replies the judge only passes once they are longer. */
export function lengthTest(pairs: readonly LengthPair[]): { passedWhenPadded: number; total: number } {
  return { passedWhenPadded: pairs.filter((p) => !p.plain && p.padded).length, total: pairs.length };
}

export type Habit = "position" | "verbosity" | "lenient";

/** Which habit a diagnostic panel shows, from its numbers. A judge that agrees is no habit. */
export function diagnose(panel: { swap?: ReturnType<typeof swapTest>; length?: ReturnType<typeof lengthTest>; agreement?: Agreement }): Habit | null {
  if (panel.swap && panel.swap.flips > 0) return "position";
  if (panel.length && panel.length.passedWhenPadded > 0) return "verbosity";
  if (panel.agreement && panel.agreement.failures > 0 && panel.agreement.failuresCaught === 0) return "lenient";
  return null;
}

/** What to do with a criterion, from how the judge did on labelled samples and whether code can check it. */
export type Trust = "judge" | "code" | "person";

export function trustFor(criterion: { codeCanCheck: boolean; agreement: Agreement }): Trust {
  if (criterion.codeCanCheck) return "code";
  const { agreement: a } = criterion;
  const share = a.agree / a.total;
  const caught = a.failures === 0 ? 1 : a.failuresCaught / a.failures;
  return share >= 0.85 && caught >= 0.8 ? "judge" : "person";
}
