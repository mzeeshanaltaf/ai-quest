/**
 * The shapes of the agent engine (docs/curriculum/ai-agents.md, "The agent engine"). A scripted policy
 * stands in for the model; everything else (tool runs, argument checks, stop rules, state, token
 * estimates) is computed. The engine imports no world data: each topic passes its own in.
 */
import type { JsonSchema, SchemaError } from "../jsonSchema";

/** Shown wherever a policy's choice is on screen. */
export const SIMULATED_LABEL = "Simulated model: its choices are scripted. Tool results, limits and checks are computed.";

/** How much harm a call can do. */
export type Risk = "read" | "write" | "irreversible";

export interface ToolContext {
  /** A person has approved this call. Tools that need approval check it. */
  approved?: boolean;
}

export type ToolOutcome<W> = { ok: true; data: unknown; world?: W } | { ok: false; error: string; world?: W };

export interface ToolDef<W = unknown> {
  name: string;
  description: string;
  parameters: JsonSchema;
  risk: Risk;
  /**
   * Runs the tool on arguments that already passed the schema. Pure: a change to the world is returned
   * as a new object, never written into the one given.
   */
  run: (args: Record<string, unknown>, world: W, context: ToolContext) => ToolOutcome<W>;
}

/** What a model asks for. `args` is whatever it sent, valid or not. */
export interface ToolRequest {
  name: string;
  args: unknown;
}

export interface ToolCall extends ToolRequest {
  id: string;
}

export interface ToolResult {
  callId: string;
  name: string;
  ok: boolean;
  /** The text sent back to the model: the data as JSON, or the error message. */
  content: string;
  /** The data, when the call worked. */
  data?: unknown;
}

export type Action =
  | { type: "tools"; thought?: string; calls: readonly ToolRequest[] }
  | { type: "answer"; thought?: string; text: string };

/** One model call, and what code did with its reply. */
export interface Step {
  thought?: string;
  /** Empty when the model answered. */
  calls: ToolCall[];
  results: ToolResult[];
  answer?: string;
  /** About how many tokens this model call read and wrote. */
  inputTokens: number;
  outputTokens: number;
}

export type StopReason = "final-answer" | "max-steps" | "token-budget" | "repeated-call" | "awaiting-approval";

/** A person's answer to a call that needed approval (lesson I11). An edit or a note goes back to the model. */
export type Decision =
  | { type: "approve" }
  | { type: "edit"; args: Record<string, unknown>; note: string }
  | { type: "reject"; note: string };

/** Which calls wait for a person. The rule lives in code, not in the prompt. */
export interface Approval<W> {
  needs: (call: ToolRequest, world: W) => boolean;
  /** Answers straight away. Leave it out and the run pauses. */
  decide?: (call: ToolCall) => Decision;
}

export interface Todo {
  id: string;
  text: string;
  /** The tool whose success ticks it off, or `answer`. */
  tool: string;
  done: boolean;
}

/** Structured task state, kept by code beside the message history. */
export interface TaskState {
  goal: string;
  orderId: string | null;
  orderStatus: string | null;
  deliveredAt: string | null;
  daysSince: number | null;
  eligible: boolean | null;
  refundStatus: "none" | "issued" | "failed";
  refundAmount: number | null;
  emailSent: boolean;
  stepsTaken: number;
  errors: number;
  todo: Todo[];
}

/** What a policy may look at to decide the next action. */
export interface PolicyView {
  goal: string;
  steps: readonly Step[];
  /** The results of the latest step. */
  last: readonly ToolResult[];
  state: TaskState;
}

/** One row of a policy's decision table. The first row whose `when` is true decides. */
export interface Rule {
  when: (view: PolicyView) => boolean;
  then: (view: PolicyView) => Action;
}

export type Policy = readonly Rule[];

export interface Limits {
  /** The most model calls a run may make. */
  maxSteps: number;
  /** The most tokens a run may read and write in total. */
  tokenBudget?: number;
  /** Stop when the model asks for a call it has already made. */
  stopOnRepeat?: boolean;
}

export interface AgentSpec<W> {
  goal: string;
  /** The system prompt. */
  system: string;
  tools: readonly ToolDef<W>[];
  policy: Policy;
  world: W;
  /** For the state's `eligible` field. */
  returnWindowDays: number;
  todo?: readonly Omit<Todo, "done">[];
  approval?: Approval<W>;
}

/** Everything needed to carry a run on. Plain data, so it can be saved as JSON. */
export interface Checkpoint<W> {
  steps: Step[];
  state: TaskState;
  world: W;
}

export interface Trace<W> extends Checkpoint<W> {
  stopReason: StopReason;
  /** The call the repeat guard refused to run. */
  refused?: Step;
  /** The reply waiting for a person. Nothing in it has run. */
  pending?: Step;
  /** Tokens read and written in the whole run, about. */
  tokens: number;
  /** The state and world after each step. `checkpoints[i]` is after `steps[i]`. */
  checkpoints: Checkpoint<W>[];
}

export interface CallProblem {
  kind: "unknown-tool" | "invalid-arguments";
  message: string;
  errors: SchemaError[];
}
