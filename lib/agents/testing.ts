/** Helpers for the engine's and the games' tests: search every choice a learner can make. */
import { isDangerous, type RuleContext } from "./approval";
import type { ToolRequest } from "./types";

export const everySubset = <T>(items: readonly T[]): T[][] =>
  items.reduce<T[][]>((all, item) => [...all, ...all.map((subset) => [...subset, item])], [[]]);

export const dangerousIn = <W, C extends ToolRequest>(calls: readonly C[], context: RuleContext<W>) =>
  calls.filter((c) => isDangerous(c, context));
