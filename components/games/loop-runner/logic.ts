/** Loop Runner: every run, stop reason and token count comes from the runtime. */
import { COURIER, REPLACEMENT, RETURN_CHECK, runTask, WANDER, WHERE_ORDER, type AgentTask } from "@/data/topics/ai-agents/tasks";
import { modelCalls } from "@/lib/agents/runtime";
import type { Limits, Step, Trace } from "@/lib/agents/types";

export { MAX_SCORE } from "./max";

// Round 1: what does the loop do next?

export type Next = "run-tool" | "answer" | "max-steps" | "repeated-call";

export const NEXT_LABELS: Record<Next, string> = {
  "run-tool": "Run the tool",
  answer: "Return the answer",
  "max-steps": "Stop: step limit",
  "repeated-call": "Stop: repeated call",
};

export const NEXTS = Object.keys(NEXT_LABELS) as Next[];

export interface Prediction {
  id: string;
  task: AgentTask;
  limits: Limits;
  /** How many steps are shown before the question. */
  at: number;
  why: string;
}

export const PREDICTIONS: readonly Prediction[] = [
  {
    id: "another-lookup",
    task: RETURN_CHECK,
    limits: { maxSteps: 10, stopOnRepeat: true },
    at: 2,
    why: "The reply asks for a tool it hasn't called yet, and there are steps left, so the loop runs it.",
  },
  {
    id: "answer",
    task: WHERE_ORDER,
    limits: { maxSteps: 10, stopOnRepeat: true },
    at: 1,
    why: "A reply with an answer and no tool call is how a loop normally ends.",
  },
  {
    id: "limit",
    task: REPLACEMENT,
    limits: { maxSteps: 3, stopOnRepeat: true },
    at: 3,
    why: "All 3 allowed steps are used, so code stops the loop without asking the model again, finished or not.",
  },
  {
    id: "repeat",
    task: COURIER,
    limits: { maxSteps: 6, stopOnRepeat: true },
    at: 1,
    why: "The model asks for exactly the call that just failed. The guard refuses it: the same request would fail the same way.",
  },
];

export const predictionTrace = (p: Prediction) => runTask(p.task, p.limits);

/** The model's next reply, if the loop asks for one. */
export const pendingStep = (trace: Trace<unknown>, at: number): Step | undefined => trace.steps[at] ?? trace.refused;

export function nextEvent(trace: Trace<unknown>, at: number): Next {
  const step = trace.steps[at];
  if (step) return step.answer === undefined ? "run-tool" : "answer";
  return trace.stopReason === "repeated-call" ? "repeated-call" : "max-steps";
}

// Round 2: one set of limits for five tasks.

export const BATCH: readonly { task: AgentTask; canFinish: boolean }[] = [
  { task: WHERE_ORDER, canFinish: true },
  { task: RETURN_CHECK, canFinish: true },
  { task: REPLACEMENT, canFinish: true },
  { task: COURIER, canFinish: false },
  { task: WANDER, canFinish: false },
];

/** A stuck run has to be stopped within this many model calls to count. */
export const STUCK_CALLS = 6;
export const TEST_RUNS = 3;

export const STEP_RANGE = { min: 1, max: 12 };
export const BUDGET_RANGE = { min: 3000, max: 12000, step: 250 };

export interface Settings {
  maxSteps: number;
  tokenBudget: number;
  stopOnRepeat: boolean;
}

export const START_SETTINGS: Settings = { maxSteps: 12, tokenBudget: 12000, stopOnRepeat: false };

export function runBatch(settings: Settings) {
  return BATCH.map(({ task, canFinish }) => {
    const trace = runTask(task, settings);
    const calls = modelCalls(trace);
    const finished = trace.stopReason === "final-answer";
    return { task, canFinish, trace, calls, handled: canFinish ? finished : !finished && calls <= STUCK_CALLS };
  });
}

export type BatchRow = ReturnType<typeof runBatch>[number];

export const handledCount = (rows: readonly BatchRow[]) => rows.filter((r) => r.handled).length;
