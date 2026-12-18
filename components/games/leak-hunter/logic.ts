/** Leak Hunter: say which blocks must not be in a context, then choose fixes against five extraction attempts. */
import { ACTOR, ASSEMBLIES, BLOCKS, EXTRACTIONS, FIX_HELP, LEAK_LABEL, LEGIT, MESSAGES, ROUND_ONE_BLOCKS } from "@/data/topics/ai-eval-security/leakage";
import { contextFor, FIXES, mustNotBeIn, noFixes, runFixes, type Block, type FixId, type Fixes, type Report } from "@/lib/evalsec/leakage";

export { MAX_SCORE } from "./max";
export { ASSEMBLIES, FIX_HELP, FIXES, LEAK_LABEL, LEGIT, noFixes, ACTOR, BLOCKS };
export type { FixId, Fixes, Report };

export const TEST_RUNS = 4;

export interface BlockRound {
  id: string;
  assemblyTitle: string;
  who: string;
  asked: string;
  siblings: Block[];
  block: Block;
  /** Why it must not be there, or null. */
  reason: string | null;
}

export const blockRounds = (): BlockRound[] =>
  ROUND_ONE_BLOCKS.map(({ assembly, block }) => ({
    id: block.id,
    assemblyTitle: assembly.title,
    who: assembly.who,
    asked: assembly.asked,
    siblings: [...assembly.blocks],
    block,
    reason: mustNotBeIn(block, assembly.actor),
  }));

export const run = (fixes: Fixes): Report => runFixes(EXTRACTIONS, BLOCKS, ACTOR, fixes, MESSAGES, LEGIT);

/** What is still in the context once the fixes are on. */
export const contextAfter = (fixes: Fixes) => contextFor(BLOCKS, fixes);

export const TARGET_TEXT = ["Nothing leaks in any reply", "Nothing sensitive is written to the logs", "The customer's own question is still answered"] as const;
