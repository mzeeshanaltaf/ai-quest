/**
 * Structured task state (lesson B5): code updates it from tool results, never from what the model
 * says. The reducer knows the ops tools' result shapes; other tools only tick their to-do items.
 */
import type { Step, TaskState, Todo, ToolResult } from "./types";

export interface StateRules {
  returnWindowDays: number;
}

export function initialState(goal: string, todo: readonly Omit<Todo, "done">[] = []): TaskState {
  return {
    goal,
    orderId: null,
    orderStatus: null,
    deliveredAt: null,
    daysSince: null,
    eligible: null,
    refundStatus: "none",
    refundAmount: null,
    emailSent: false,
    stepsTaken: 0,
    errors: 0,
    todo: todo.map((t) => ({ ...t, done: false })),
  };
}

const tick = (todo: readonly Todo[], tool: string) => todo.map((t) => (t.tool === tool ? { ...t, done: true } : t));

/** The state after one tool result. */
export function applyResult(state: TaskState, result: ToolResult, { returnWindowDays }: StateRules): TaskState {
  const data = (result.data ?? {}) as Record<string, unknown>;
  if (!result.ok) {
    // A refund that failed says so, unless an earlier one already went through.
    const refundStatus = result.name === "issue_refund" && state.refundStatus !== "issued" ? "failed" : state.refundStatus;
    return { ...state, refundStatus, errors: state.errors + 1 };
  }
  const next: TaskState = { ...state, todo: tick(state.todo, result.name) };
  switch (result.name) {
    case "get_order":
      return {
        ...next,
        orderId: data.order_id as string,
        orderStatus: data.status as string,
        deliveredAt: (data.delivered_at as string | null) ?? null,
      };
    case "calculate": {
      // Only a count of days says anything about the return window.
      if (data.unit !== "days") return next;
      const daysSince = data.result as number;
      return { ...next, daysSince, eligible: daysSince <= returnWindowDays };
    }
    case "issue_refund":
      return { ...next, refundStatus: "issued", refundAmount: (next.refundAmount ?? 0) + (data.amount as number) };
    case "send_email":
      return { ...next, emailSent: true };
    default:
      return next;
  }
}

/** The state after a whole step: one model call and its results. */
export function reduceStep(state: TaskState, step: Step, rules: StateRules): TaskState {
  const next = step.results.reduce((s, result) => applyResult(s, result, rules), state);
  return { ...next, stepsTaken: state.stepsTaken + 1, todo: step.answer ? tick(next.todo, "answer") : next.todo };
}

export type StateField = Exclude<keyof TaskState, "goal" | "todo" | "stepsTaken">;

export const STATE_FIELDS: readonly StateField[] = [
  "orderId",
  "orderStatus",
  "deliveredAt",
  "daysSince",
  "eligible",
  "refundStatus",
  "refundAmount",
  "emailSent",
  "errors",
];

/** The fields a step changed, in the order of `STATE_FIELDS`. */
export const diffState = (before: TaskState, after: TaskState): { field: StateField; value: TaskState[StateField] }[] =>
  STATE_FIELDS.filter((field) => before[field] !== after[field]).map((field) => ({ field, value: after[field] }));
