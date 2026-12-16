/**
 * Token estimates for an agent's requests, with the "about 4 characters per token" rule. Show them as
 * "about": a real tokenizer counts differently, and providers add their own wrapping.
 */
import { FACTS } from "@/data/facts";
import type { Action, Step, ToolDef } from "./types";

export const estimateTokens = (text: string): number => Math.ceil(text.length / FACTS.tokenRule.charsPerToken);

/** A tool as it is sent with every request: its name, description and schema. */
export const toolDefinition = <W>({ name, description, parameters }: ToolDef<W>) => ({ name, description, parameters });

/** The messages one step adds to the history: the model's reply, then each result. */
export const historyText = (step: Step): string =>
  [
    step.thought ?? "",
    ...step.calls.map((c) => `${c.name} ${JSON.stringify(c.args)}`),
    ...step.results.map((r) => r.content),
    step.answer ?? "",
  ].join("\n");

/** Everything the next request sends: the system prompt, the tools, the goal and the history so far. */
export function requestTokens<W>(system: string, goal: string, tools: readonly ToolDef<W>[], steps: readonly Step[]): number {
  return estimateTokens([system, JSON.stringify(tools.map(toolDefinition)), goal, ...steps.map(historyText)].join("\n"));
}

/** What the model writes in one reply. */
export const replyTokens = (action: Action): number => estimateTokens(JSON.stringify(action));
