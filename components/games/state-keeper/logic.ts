/**
 * State Keeper: one refund run, its state computed by the reducer after each step. The learner picks
 * the update; the wrong ones are authored.
 */
import { DEFAULT_LIMITS, MAT_REFUND, runTask, specFor } from "@/data/topics/ai-agents/tasks";
import { run, startOf } from "@/lib/agents/runtime";
import type { StateField } from "@/lib/agents/state";
import type { TaskState } from "@/lib/agents/types";

export { MAX_SCORE } from "./max";

export const FIELD_NAMES: Record<StateField, string> = {
  orderId: "order_id",
  orderStatus: "order_status",
  deliveredAt: "delivered_at",
  daysSince: "days_since",
  eligible: "eligible",
  refundStatus: "refund_status",
  refundAmount: "refund_amount",
  emailSent: "email_sent",
  errors: "errors",
};

type Values = Partial<Pick<TaskState, StateField>>;

const format = (value: TaskState[StateField]) => (typeof value === "string" ? `"${value}"` : String(value));

export const updateText = (fields: readonly StateField[], values: Values) =>
  fields.map((f) => `${FIELD_NAMES[f]} = ${format(values[f]!)}`).join(", ");

interface StepQuestion {
  /** The fields this step's update is about. */
  ask: readonly StateField[];
  wrong: readonly [Values, Values];
  why: string;
}

/** One per tool step of the run. */
export const STEP_QUESTIONS: readonly StepQuestion[] = [
  {
    ask: ["deliveredAt"],
    wrong: [{ deliveredAt: "2026-10-28" }, { deliveredAt: "2026-11-20" }],
    why: "The result's delivered_at is the delivery date. 28 October is when it was ordered, and 20 November is today.",
  },
  {
    ask: ["daysSince", "eligible"],
    wrong: [
      { daysSince: 23, eligible: true },
      { daysSince: 18, eligible: false },
    ],
    why: "The calculator returned 18, and code compares it with the 30-day window to set eligible.",
  },
  {
    ask: ["refundStatus"],
    wrong: [{ refundStatus: "issued" }, { refundStatus: "none" }],
    why: "The model wrote “Refund done!”, but the tool returned an error. State follows the tool, so it is failed.",
  },
  {
    ask: ["refundStatus", "refundAmount"],
    wrong: [
      { refundStatus: "issued", refundAmount: 97 },
      { refundStatus: "failed", refundAmount: 58 },
    ],
    why: "This call succeeded and returned an amount of 58. The first, failed attempt paid nothing.",
  },
  {
    ask: ["emailSent"],
    wrong: [{ emailSent: false }, { emailSent: true, refundAmount: 97 }],
    why: "send_email returned success, so email_sent is true. Nothing else changed.",
  },
];

export const refundRun = () => runTask(MAT_REFUND);

/** The state after step `i` of the run. */
export const stateAfter = (trace: ReturnType<typeof refundRun>, i: number) => trace.checkpoints[i].state;

/** The right update first, then the wrong ones. */
export function options(trace: ReturnType<typeof refundRun>, i: number): string[] {
  const { ask, wrong } = STEP_QUESTIONS[i];
  return [
    updateText(ask, stateAfter(trace, i)),
    ...wrong.map((values) => updateText(Object.keys(values) as StateField[], values)),
  ];
}

/** What resuming from the checkpoint after step `after` gives: the finished run, and its refunds. */
export function resumeAfter(after: number) {
  const full = refundRun();
  const saved = after === 0 ? startOf(specFor(MAT_REFUND)) : full.checkpoints[after - 1];
  // Through JSON, as a saved checkpoint would be.
  const resumed = run(specFor(MAT_REFUND), DEFAULT_LIMITS, JSON.parse(JSON.stringify(saved)) as typeof saved);
  return { resumed, full };
}

export const ledgerTotal = () => refundRun().world.refunds.reduce((sum, r) => sum + r.amount, 0);

/** The server dies after this many steps. */
export const CRASH_AFTER = 4;

export interface Situation {
  id: string;
  situation: string;
  options: readonly { text: string; why: string }[];
  answer: number;
}

export const SITUATIONS: readonly Situation[] = [
  {
    id: "restart",
    situation: `The server restarts after step ${CRASH_AFTER}, just after the refund went through.`,
    options: [
      { text: "Start the whole task again from the beginning", why: "That asks for the refund again, and every step is paid for twice." },
      { text: "Resume from the checkpoint saved after step 4", why: "The saved state says the refund is issued, so the run carries on with the email." },
      { text: "Ask the model what it had already done", why: "The model remembers nothing between requests." },
    ],
    answer: 1,
  },
  {
    id: "long-history",
    situation: "The history has grown to 40,000 tokens, and the order ID was mentioned once, at the start.",
    options: [
      { text: "Trust the model to find it in the history", why: "It might, until the history is trimmed or the detail gets lost in the middle." },
      { text: "Resend the whole history twice", why: "That doubles the cost and buries the ID further." },
      { text: "Keep order_id in a structured field and put it in each request", why: "A field is small, exact and survives any trimming of the history." },
    ],
    answer: 2,
  },
  {
    id: "disagree",
    situation: "The model says it refunded $97. The refunds ledger, which the refund tool writes to, shows $58.",
    options: [
      { text: "The ledger wins: $58 was refunded", why: "The ledger records what really happened. The model's sentence is only text." },
      { text: "The model wins: it made the call", why: "It asked for a call. The tool's result says what happened." },
      { text: "Refund the $39 difference so that both agree", why: "That would pay money for a stove nobody returned." },
    ],
    answer: 0,
  },
];
