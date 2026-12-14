import {
  BUDGET,
  CONTEXT,
  FIXED_TOKENS,
  LINES,
  TESTS,
  TOKEN_TARGET,
  type ContextItem,
  type DietTest,
  type Handling,
  type PromptLine,
  type RuleId,
} from "./config";

/** Points for coming in under the token target, and how many tests may fail and still earn them. */
export const LEAN_POINTS = 2;
const LEAN_FAILS = 1;
const CONTEXT_POINTS = 4;

export const MAX_SCORE = TESTS.length + LEAN_POINTS + CONTEXT_POINTS;

const lineNumber = (id: string) => LINES.findIndex((l) => l.id === id) + 1;

export interface TestResult {
  test: DietTest;
  passed: boolean;
  /** Lines that spoiled the reply. */
  broken: { number: number; line: PromptLine; why: string }[];
  /** Rules no kept line carries. */
  missing: RuleId[];
  /** The kept lines that carry what the test needs. */
  used: number[];
}

/** A test passes when a kept line carries every rule it needs and no kept line breaks it. */
export function runTest(test: DietTest, struck: ReadonlySet<string>): TestResult {
  const kept = LINES.filter((l) => !struck.has(l.id));
  const broken = test.brokenBy
    .filter((b) => !struck.has(b.line))
    .map((b) => ({ number: lineNumber(b.line), line: LINES[lineNumber(b.line) - 1], why: b.why }));
  const missing = test.needs.filter((rule) => !kept.some((l) => l.rule === rule));
  const used = test.needs
    .flatMap((rule) => {
      const line = kept.find((l) => l.rule === rule);
      return line ? [lineNumber(line.id)] : [];
    })
    .sort((a, b) => a - b);
  return { test, passed: broken.length === 0 && missing.length === 0, broken, missing, used };
}

export const promptTokens = (struck: ReadonlySet<string>) =>
  LINES.filter((l) => !struck.has(l.id)).reduce((sum, l) => sum + l.tokens, 0);

export interface PromptResult {
  results: TestResult[];
  passed: number;
  tokens: number;
  lean: boolean;
  score: number;
}

export function runPrompt(struck: ReadonlySet<string>): PromptResult {
  const results = TESTS.map((t) => runTest(t, struck));
  const passed = results.filter((r) => r.passed).length;
  const tokens = promptTokens(struck);
  const lean = tokens <= TOKEN_TARGET && results.length - passed <= LEAN_FAILS;
  return { results, passed, tokens, lean, score: passed + (lean ? LEAN_POINTS : 0) };
}

export type Picks = Partial<Record<ContextItem["id"], Handling>>;

export const contextTokens = (picks: Picks) =>
  CONTEXT.reduce((sum, item) => {
    const how = picks[item.id];
    return sum + (how && how !== "drop" ? item.tokens[how] : 0);
  }, FIXED_TOKENS);

export interface ContextCheck {
  id: string;
  label: string;
  ok: boolean;
  why: string;
}

/** Round 2's four points. */
export function checkContext(picks: Picks): ContextCheck[] {
  const total = contextTokens(picks);
  return [
    {
      id: "budget",
      label: `Within the ${BUDGET}-token budget`,
      ok: total <= BUDGET,
      why: `The context is ${total} tokens.`,
    },
    {
      id: "document",
      label: "The needed document is there, in full",
      ok: picks["returns-doc"] === "keep",
      why: "The answer depends on the exact conditions of the returns policy. A summary loses them.",
    },
    {
      id: "fact",
      label: "The pinned fact survives",
      ok: picks.early !== "drop" && picks.early !== undefined,
      why: "The bent pole was mentioned only in turn 2, and it changes what the customer is owed. A summary that pins facts keeps it.",
    },
    {
      id: "tool",
      label: "The tool result is trimmed to what matters",
      ok: picks.tool === "summarise",
      why: "The delivery date and price matter. Warehouse codes and carrier scans only bury them.",
    },
  ];
}

export const contextScore = (picks: Picks) => checkContext(picks).filter((c) => c.ok).length;
