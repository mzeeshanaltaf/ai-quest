/**
 * Running a tool call the way an agent's code should: find the tool, check the arguments against its
 * schema, run it, and turn every failure into a result the model can read.
 */
import { validate } from "../jsonSchema";
import type { CallProblem, ToolCall, ToolContext, ToolDef, ToolRequest, ToolResult } from "./types";

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/** What is wrong with a call before anything runs, or `null`. */
export function checkCall<W>(tools: readonly ToolDef<W>[], { name, args }: ToolRequest): CallProblem | null {
  const tool = tools.find((t) => t.name === name);
  if (!tool) {
    return {
      kind: "unknown-tool",
      message: `There is no tool called "${name}". The tools are: ${tools.map((t) => t.name).join(", ")}.`,
      errors: [],
    };
  }
  const { valid, errors } = validate(tool.parameters, args);
  if (valid) return null;
  return {
    kind: "invalid-arguments",
    message: `Invalid arguments for ${name}. ${errors.map((e) => (e.path ? `${e.path}: ${e.message}` : e.message)).join(" ")}`,
    errors,
  };
}

/** Runs one call. It never throws: a bad call or a failed tool comes back as a result with `ok: false`. */
export function executeCall<W>(
  tools: readonly ToolDef<W>[],
  call: ToolCall,
  world: W,
  context: ToolContext = {},
): { result: ToolResult; world: W } {
  const failed = (content: string, next: W = world) => ({ result: { callId: call.id, name: call.name, ok: false, content }, world: next });

  const problem = checkCall(tools, call);
  if (problem) return failed(problem.message);
  const tool = tools.find((t) => t.name === call.name)!;
  try {
    const outcome = tool.run(isObject(call.args) ? call.args : {}, world, context);
    if (!outcome.ok) return failed(outcome.error, outcome.world);
    return {
      result: { callId: call.id, name: call.name, ok: true, content: JSON.stringify(outcome.data), data: outcome.data },
      world: outcome.world ?? world,
    };
  } catch {
    return failed(`The tool ${call.name} failed unexpectedly.`);
  }
}

/** What code should do with one model reply that asks for tools (lesson B2). */
export type Verdict = "run" | "run-all" | "invalid" | "unknown-tool" | "ask-user";

/**
 * `stated` names the arguments the user's message gave a value for. A required argument that is missing
 * and was never stated can't be known, so the answer is to ask, not to let the model guess.
 */
export function triage<W>(tools: readonly ToolDef<W>[], calls: readonly ToolRequest[], stated: readonly string[] = []): Verdict {
  const problems = calls.map((call) => checkCall(tools, call)).filter((p) => p !== null);
  if (problems.some((p) => p.kind === "unknown-tool")) return "unknown-tool";
  const errors = problems.flatMap((p) => p.errors);
  if (errors.length > 0) {
    return errors.every((e) => e.keyword === "required" && !stated.includes(e.path)) ? "ask-user" : "invalid";
  }
  return calls.length > 1 ? "run-all" : "run";
}
