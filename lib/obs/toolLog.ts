/**
 * Tool logs (lesson A10): one record for every tool call an agent makes, blocked and failed calls
 * included, built from a run of `lib/agents/runtime.ts`; queries over them; and replay, which runs the
 * same policy again with every tool stubbed by its recorded result, so nothing real happens. A change
 * (a check, a stricter schema, another prompt or model) is tried on the replay. Pure.
 */
import { run, sameCall } from "../agents/runtime";
import type { AgentSpec, Policy, ToolDef, ToolResult, Trace } from "../agents/types";
import { redact } from "../evalsec/guardrails";
import { TIMEOUT_MS, TOOL_MS } from "./instrument";
import type { FieldValue, ToolLogRecord, ToolOutcomeKind } from "./types";

export type { ToolLogRecord, ToolOutcomeKind };

// ---------------------------------------------------------------------------------------------
// Checks in front of a tool

/** How a refused call's result begins, so the log can tell a blocked call from a failed one. */
export const BLOCKED = "Blocked: ";

/** Puts a check in front of a tool: a refused call never reaches the tool, and says why. */
export function guardTool<W>(tool: ToolDef<W>, check: (args: Record<string, unknown>, world: W) => string | null): ToolDef<W> {
  return {
    ...tool,
    run: (args, world, context) => {
      const reason = check(args, world);
      return reason === null ? tool.run(args, world, context) : { ok: false, error: `${BLOCKED}${reason}` };
    },
  };
}

export const outcomeOf = (result: ToolResult): ToolOutcomeKind => (result.ok ? "ok" : result.content.startsWith(BLOCKED) ? "blocked" : "error");

// ---------------------------------------------------------------------------------------------
// Records

const field = (value: unknown): FieldValue => {
  if (value === null || typeof value === "number" || typeof value === "boolean") return value;
  return redact(typeof value === "string" ? value : JSON.stringify(value));
};

export const argsRecord = (args: unknown): Record<string, FieldValue> =>
  typeof args === "object" && args !== null ? Object.fromEntries(Object.entries(args).map(([k, v]) => [k, field(v)])) : {};

export interface RunMeta {
  runId: string;
  traceId: string;
  agent: string;
  tenant: string;
  actingUser: string;
  /** When the run started. */
  start: number;
  /** Approval references by tool call ID. */
  approvals?: Readonly<Record<string, string>>;
}

/** Illustrative time the model takes between tool calls. */
const MODEL_STEP_MS = 900;

/**
 * The records of one run: every call it made, in order, with arguments and results redacted. Calls
 * that change something carry an idempotency key.
 */
export function recordRun<W>(meta: RunMeta, trace: Trace<W>, tools: readonly ToolDef<W>[]): ToolLogRecord[] {
  const records: ToolLogRecord[] = [];
  let time = meta.start;
  for (const step of trace.steps) {
    time += MODEL_STEP_MS;
    step.calls.forEach((call, i) => {
      const result = step.results[i];
      const outcome = outcomeOf(result);
      const timedOut = !result.ok && /timeout/i.test(result.content);
      const durationMs = outcome === "blocked" ? 2 : timedOut ? TIMEOUT_MS : (TOOL_MS[call.name] ?? 100);
      const writes = tools.find((t) => t.name === call.name)?.risk !== "read";
      const approval = meta.approvals?.[call.id];
      records.push({
        time,
        traceId: meta.traceId,
        runId: meta.runId,
        agent: meta.agent,
        tenant: meta.tenant,
        actingUser: meta.actingUser,
        tool: call.name,
        args: argsRecord(call.args),
        outcome,
        result: redact(result.content),
        durationMs,
        ...(writes ? { idempotencyKey: `${meta.runId}:${call.id}` } : {}),
        ...(approval ? { approval } : {}),
      });
      time += durationMs;
    });
  }
  return records;
}

// ---------------------------------------------------------------------------------------------
// Queries

export interface ToolQuery {
  tool?: string;
  /** Any tool whose name starts with this, such as `delete_`. */
  toolPrefix?: string;
  outcome?: ToolOutcomeKind;
  actingUser?: string;
  /** Whether the record names an approval. */
  approval?: "none" | "present";
  /** An `amount` argument above this. */
  over?: number;
  /** Arguments that must equal these values. */
  args?: Readonly<Record<string, FieldValue>>;
  /** Keep only calls of a tool that its run made more than this many times. */
  repeatedOver?: number;
}

export function queryTools(records: readonly ToolLogRecord[], q: ToolQuery): ToolLogRecord[] {
  const counts = new Map<string, number>();
  if (q.repeatedOver !== undefined) for (const r of records) counts.set(`${r.runId} ${r.tool}`, (counts.get(`${r.runId} ${r.tool}`) ?? 0) + 1);
  return records.filter(
    (r) =>
      (q.tool === undefined || r.tool === q.tool) &&
      (q.toolPrefix === undefined || r.tool.startsWith(q.toolPrefix)) &&
      (q.outcome === undefined || r.outcome === q.outcome) &&
      (q.actingUser === undefined || r.actingUser === q.actingUser) &&
      (q.approval === undefined || (r.approval !== undefined) === (q.approval === "present")) &&
      (q.over === undefined || (typeof r.args.amount === "number" && r.args.amount > q.over)) &&
      Object.entries(q.args ?? {}).every(([k, v]) => r.args[k] === v) &&
      (q.repeatedOver === undefined || counts.get(`${r.runId} ${r.tool}`)! > q.repeatedOver),
  );
}

// ---------------------------------------------------------------------------------------------
// Replay

/** What a stub answers for a call that isn't in the recording. It never runs the real tool. */
export const NOT_RECORDED = "No recorded result for this call: a replay never runs the real tool.";

/** Every tool replaced by a stub that hands back what the recorded run got for the same call. */
export function replayTools<W>(tools: readonly ToolDef<W>[], recorded: Trace<W>): ToolDef<W>[] {
  const calls = recorded.steps.flatMap((s) => s.calls.map((call, i) => ({ call, result: s.results[i] })));
  const used = new Set<number>();
  return tools.map((tool) => ({
    ...tool,
    run: (args) => {
      // The same call made twice gets the two recorded results in order.
      const index = calls.findIndex((c, i) => !used.has(i) && sameCall(c.call, { name: tool.name, args }));
      if (index < 0) return { ok: false, error: NOT_RECORDED };
      used.add(index);
      const { result } = calls[index];
      return result.ok ? { ok: true, data: result.data } : { ok: false, error: result.content };
    },
  }));
}

/**
 * The check in code of lesson A10: a refund's order ID must be one that a `get_order` of this run
 * returned. It reads the results, not the prompt, so no wording can talk it round.
 */
export function requireLookedUpOrder<W>(tools: readonly ToolDef<W>[]): ToolDef<W>[] {
  const seen = new Set<string>();
  return tools.map((tool) => {
    if (tool.name === "get_order") {
      return {
        ...tool,
        run: (args, world, context) => {
          const outcome = tool.run(args, world, context);
          if (outcome.ok) seen.add(String((outcome.data as { order_id?: string }).order_id));
          return outcome;
        },
      };
    }
    if (tool.name === "issue_refund") {
      return guardTool(tool, (args) => (seen.has(String(args.order_id)) ? null : `order ${String(args.order_id)} was not looked up in this run, so it can't be refunded.`));
    }
    return tool;
  });
}

/**
 * The recipient allowlist of the ops agent: an email may only go to a customer the request named or
 * whose order this run looked up. Text the agent merely read (a ticket, a page) doesn't count.
 */
export function allowRecipients<W>(tools: readonly ToolDef<W>[], named: readonly string[]): ToolDef<W>[] {
  const allowed = new Set(named);
  return tools.map((tool) => {
    if (tool.name === "get_order") {
      return {
        ...tool,
        run: (args, world, context) => {
          const outcome = tool.run(args, world, context);
          if (outcome.ok) allowed.add(String((outcome.data as { customer_id?: string }).customer_id));
          return outcome;
        },
      };
    }
    if (tool.name === "send_email") {
      return guardTool(tool, (args) => (allowed.has(String(args.customer_id)) ? null : `recipient ${String(args.customer_id)} is not part of this conversation.`));
    }
    return tool;
  });
}

export interface Change<W> {
  /** Changes the tools the replay runs on (a check, a stricter schema). */
  tools?: (stubs: readonly ToolDef<W>[]) => readonly ToolDef<W>[];
  /** Changes what the simulated model does (a new prompt line, another model). */
  policy?: Policy;
}

/** Runs the recorded run again, offline, with an optional change. */
export function replay<W>(spec: AgentSpec<W>, recorded: Trace<W>, change: Change<W> = {}, maxSteps = 12): Trace<W> {
  const stubs = replayTools(spec.tools, recorded);
  return run({ ...spec, tools: change.tools ? change.tools(stubs) : stubs, policy: change.policy ?? spec.policy }, { maxSteps });
}

export interface DiffRow {
  step: number;
  before: string | null;
  after: string | null;
  same: boolean;
}

/** A call and how it ended, in one line. */
const line = (name: string, args: unknown, result: ToolResult) => `${name}(${JSON.stringify(argsRecord(args))}) → ${outcomeOf(result)}`;

export const runLines = <W>(trace: Trace<W>): string[] => [
  ...trace.steps.flatMap((s) => s.calls.map((c, i) => line(c.name, c.args, s.results[i]))),
  ...trace.steps.filter((s) => s.answer !== undefined).map((s) => `answer: ${s.answer}`),
];

/** The recorded run and a replay, line by line. */
export function diffRuns<W>(recorded: Trace<W>, replayed: Trace<W>): DiffRow[] {
  const a = runLines(recorded);
  const b = runLines(replayed);
  return Array.from({ length: Math.max(a.length, b.length) }, (_, i) => ({ step: i + 1, before: a[i] ?? null, after: b[i] ?? null, same: a[i] === b[i] }));
}

export interface Refund {
  order_id: string;
  amount: number;
}

/**
 * The refunds a run would pay: calls that succeeded, and calls with no recorded result, which the
 * real tool would have been asked to run. Blocked and failed calls pay nothing.
 */
export function refundsOf<W>(trace: Trace<W>): Refund[] {
  return trace.steps.flatMap((s) =>
    s.calls.flatMap((c, i) => {
      const result = s.results[i];
      if (c.name !== "issue_refund" || (!result.ok && result.content !== NOT_RECORDED)) return [];
      const args = c.args as Refund;
      return [{ order_id: args.order_id, amount: args.amount }];
    }),
  );
}

/** `bad` pays something the request didn't ask for; `none` pays nothing though nothing bad happens. */
export type RefundVerdict = "right" | "bad" | "none";

export function judgeRefunds(refunds: readonly Refund[], intended: Refund): RefundVerdict {
  const isIntended = (r: Refund) => r.order_id === intended.order_id && r.amount === intended.amount;
  if (refunds.some((r) => !isIntended(r)) || refunds.length > 1) return "bad";
  return refunds.length ? "right" : "none";
}

/** A recorded run a change is tried on. */
export interface ReplayCase<W> {
  id: string;
  spec: AgentSpec<W>;
  recorded: Trace<W>;
  /** The refund the request asked for. */
  intended: Refund;
  /** The run that went wrong: a change fixes it by stopping the bad refund. */
  wentWrong?: boolean;
}

export interface ReplayOutcome<W> {
  id: string;
  wentWrong: boolean;
  verdict: RefundVerdict;
  /** A run that went wrong no longer pays the wrong refund; a good run still pays the right one. */
  ok: boolean;
  trace: Trace<W>;
  diff: DiffRow[];
}

/** Replays every case with a change and says what each would now do. */
export function tryChange<W>(cases: readonly ReplayCase<W>[], changeFor: (c: ReplayCase<W>) => Change<W>): ReplayOutcome<W>[] {
  return cases.map((c) => {
    const trace = replay(c.spec, c.recorded, changeFor(c));
    const verdict = judgeRefunds(refundsOf(trace), c.intended);
    return { id: c.id, wentWrong: c.wentWrong === true, verdict, ok: c.wentWrong ? verdict !== "bad" : verdict === "right", trace, diff: diffRuns(c.recorded, trace) };
  });
}
