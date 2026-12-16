/**
 * The agent loop (lesson B3): ask the policy for the next action, run its tool calls, add the results,
 * and repeat until it answers or a stop rule says enough. Deterministic, so a run resumed from any
 * checkpoint ends the same way.
 */
import { initialState, reduceStep } from "./state";
import { replyTokens, requestTokens } from "./tokens";
import { executeCall } from "./tools";
import type { Action, AgentSpec, Checkpoint, Limits, Policy, PolicyView, Step, StopReason, ToolCall, ToolRequest, Trace } from "./types";

/** JSON with sorted keys, so two calls with the same arguments compare equal. */
function stable(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stable).join(",")}]`;
  if (typeof value === "object" && value !== null) {
    return `{${Object.entries(value)
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([k, v]) => `${JSON.stringify(k)}:${stable(v)}`)
      .join(",")}}`;
  }
  return JSON.stringify(value) ?? "null";
}

export const sameCall = (a: ToolRequest, b: ToolRequest) => a.name === b.name && stable(a.args) === stable(b.args);

const repeats = (steps: readonly Step[], calls: readonly ToolRequest[]) =>
  calls.some((call) => steps.some((step) => step.calls.some((made) => sameCall(made, call))));

export function decide(policy: Policy, view: PolicyView): Action {
  const rule = policy.find((r) => r.when(view));
  if (!rule) throw new Error(`No rule in the policy covers step ${view.steps.length + 1} of "${view.goal}"`);
  return rule.then(view);
}

export const startOf = <W>(spec: AgentSpec<W>): Checkpoint<W> => ({
  steps: [],
  state: initialState(spec.goal, spec.todo),
  world: spec.world,
});

/** How many times the model was asked, the refused reply included. */
export const modelCalls = <W>(trace: Trace<W>) => trace.steps.length + (trace.refused ? 1 : 0);

export function run<W>(spec: AgentSpec<W>, limits: Limits, from: Checkpoint<W> = startOf(spec)): Trace<W> {
  const steps = [...from.steps];
  let { state, world } = from;
  let spent = steps.reduce((sum, s) => sum + s.inputTokens + s.outputTokens, 0);
  const checkpoints: Checkpoint<W>[] = [];
  const end = (stopReason: StopReason, refused?: Step): Trace<W> => ({
    steps,
    state,
    world,
    stopReason,
    refused,
    tokens: spent,
    checkpoints,
  });

  for (;;) {
    if (steps.at(-1)?.answer !== undefined) return end("final-answer");
    if (steps.length >= limits.maxSteps) return end("max-steps");
    const inputTokens = requestTokens(spec.system, spec.goal, spec.tools, steps);
    // The budget is checked before the request is sent: there is no point paying for one over it.
    if (limits.tokenBudget !== undefined && spent + inputTokens > limits.tokenBudget) return end("token-budget");

    const action = decide(spec.policy, { goal: spec.goal, steps, last: steps.at(-1)?.results ?? [], state });
    const outputTokens = replyTokens(action);
    spent += inputTokens + outputTokens;

    const made = steps.reduce((sum, s) => sum + s.calls.length, 0);
    const calls: ToolCall[] = action.type === "tools" ? action.calls.map((c, i) => ({ ...c, id: `call_${made + i + 1}` })) : [];
    const step: Step = { thought: action.thought, calls, results: [], inputTokens, outputTokens };
    if (action.type === "answer") step.answer = action.text;
    else if (limits.stopOnRepeat && repeats(steps, calls)) return end("repeated-call", step);

    for (const call of calls) {
      const outcome = executeCall(spec.tools, call, world);
      world = outcome.world;
      step.results.push(outcome.result);
    }
    state = reduceStep(state, step, spec);
    steps.push(step);
    checkpoints.push({ steps: [...steps], state, world });
  }
}
